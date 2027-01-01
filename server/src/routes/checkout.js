import { Router } from 'express';
import { optionalAuth, requireAuth } from '../middleware/auth.js';
import { Order } from '../models/Order.js';
import { getOrCreateCart, priceCart } from '../services/cartService.js';
import {
  cancelOrder,
  createOrderFromCart,
  failOrderPayment,
  handleRazorpayWebhook,
  markOrderPaid,
  verifyRazorpaySignature,
  verifyRazorpayWebhookSignature,
} from '../services/orderService.js';
import { asyncHandler, AppError } from '../utils/asyncHandler.js';

const router = Router();

router.post('/checkout', optionalAuth, asyncHandler(async (req, res) => {
  const cart = await getOrCreateCart(req);
  let address = req.body.address;
  if (req.body.addressId && req.user) {
    const found = req.user.addresses.id(req.body.addressId);
    if (!found) throw new AppError('Address not found', 404);
    address = found.toObject();
  }
  const { order, razorpay } = await createOrderFromCart(cart, {
    contact: req.body.contact,
    address,
    paymentMethod: req.body.paymentMethod,
    simulateFailure: req.body.simulateFailure,
    user: req.user,
    idempotencyKey: req.headers['x-idempotency-key'] || req.body.idempotencyKey,
  });
  res.status(201).json({
    order: {
      orderNumber: order.orderNumber,
      status: order.status,
      total: order.total,
      payment: order.payment,
      items: order.items,
      summary: {
        subtotal: order.subtotal,
        bundleDiscount: order.bundleDiscount,
        couponDiscount: order.couponDiscount,
        discount: order.discount,
        shipping: order.shipping,
        tax: order.tax,
        taxableValue: order.taxableValue,
        taxInclusive: order.taxInclusive,
        total: order.total,
        codAdvance: order.codAdvance,
        codBalance: order.codBalance,
        codAdvancePaid: order.codAdvancePaid,
      },
    },
    razorpay,
  });
}));

router.post('/payments/razorpay/verify', asyncHandler(async (req, res) => {
  verifyRazorpaySignature(req.body);
  const order = await markOrderPaid(req.body.orderId, {
    razorpayOrderId: req.body.razorpayOrderId,
    razorpayPaymentId: req.body.razorpayPaymentId,
  });
  res.json({
    orderNumber: order.orderNumber,
    status: order.status,
    paymentStatus: order.payment.status,
    codAdvancePaid: order.codAdvancePaid,
  });
}));

router.post('/payments/razorpay/fail', asyncHandler(async (req, res) => {
  const { orderId, reason } = req.body || {};
  if (!orderId) throw new AppError('orderId required');
  const order = await failOrderPayment(orderId, reason || 'Payment cancelled or failed');
  res.json({ orderNumber: order.orderNumber, status: order.status, paymentStatus: order.payment.status });
}));

router.post('/payments/razorpay/webhook', asyncHandler(async (req, res) => {
  const signature = req.headers['x-razorpay-signature'];
  const rawBody = req.rawBody ?? JSON.stringify(req.body || {});
  verifyRazorpayWebhookSignature(rawBody, signature);
  const eventId = String(req.headers['x-razorpay-event-id'] || '');
  const result = await handleRazorpayWebhook(req.body, eventId);
  res.json(result);
}));

router.get('/orders', requireAuth, asyncHandler(async (req, res) => {
  const orders = await Order.find({ user: req.user._id }).sort('-createdAt');
  res.json({ orders });
}));

router.get('/orders/:orderNumber', optionalAuth, asyncHandler(async (req, res) => {
  const order = await Order.findOne({ orderNumber: req.params.orderNumber.toUpperCase() });
  if (!order) throw new AppError('Order not found', 404);
  if (req.user) {
    if (order.user && order.user.toString() !== req.user._id.toString() && req.user.role === 'customer') {
      throw new AppError('Forbidden', 403);
    }
    if (!order.user && req.user.role === 'customer') {
      const cartToken = req.headers['x-cart-token'];
      if (cartToken !== order.cartToken && req.query.phone !== order.contact?.phone) {
        throw new AppError('Forbidden', 403);
      }
    }
  } else {
    const cartToken = req.headers['x-cart-token'];
    const phone = req.query.phone;
    const tokenOk = Boolean(cartToken && order.cartToken && cartToken === order.cartToken);
    const phoneOk = Boolean(phone && order.contact?.phone && phone === order.contact.phone);
    if (!tokenOk && !phoneOk) {
      throw new AppError('Forbidden', 403);
    }
  }
  res.json({ order });
}));

router.post('/orders/:orderNumber/cancel', optionalAuth, asyncHandler(async (req, res) => {
  const order = await Order.findOne({ orderNumber: req.params.orderNumber.toUpperCase() });
  if (!order) throw new AppError('Order not found', 404);
  if (req.user) {
    if (order.user && order.user.toString() !== req.user._id.toString() && req.user.role === 'customer') {
      throw new AppError('Forbidden', 403);
    }
  } else {
    const cartToken = req.headers['x-cart-token'];
    const phone = req.body?.phone;
    const tokenOk = Boolean(cartToken && order.cartToken && cartToken === order.cartToken);
    const phoneOk = Boolean(phone && order.contact?.phone && phone === order.contact.phone);
    if (!tokenOk && !phoneOk) throw new AppError('Forbidden', 403);
  }
  const updated = await cancelOrder(order.orderNumber, {
    note: req.body?.reason || 'Cancelled by customer',
    isCustomer: !req.user || req.user.role === 'customer',
  });
  res.json({ order: updated });
}));

router.get('/checkout/preview', optionalAuth, asyncHandler(async (req, res) => {
  const cart = await getOrCreateCart(req);
  res.json(await priceCart(cart, req.user));
}));

export default router;
