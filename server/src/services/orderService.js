import crypto from 'crypto';
import mongoose from 'mongoose';
import { nanoid } from 'nanoid';
import { env } from '../config/env.js';
import { Cart } from '../models/Cart.js';
import { Coupon } from '../models/Coupon.js';
import { InventoryLog } from '../models/InventoryLog.js';
import { Order } from '../models/Order.js';
import { Product } from '../models/Product.js';
import { AppError } from '../utils/asyncHandler.js';
import { money } from '../utils/slugify.js';
import { priceCart } from './cartService.js';

function orderNumber() {
  const d = new Date();
  const stamp = `${d.getFullYear()}${String(d.getMonth() + 1).padStart(2, '0')}${String(d.getDate()).padStart(2, '0')}`;
  return `AL-${stamp}-${nanoid(6).toUpperCase()}`;
}

function safeEqualHex(a, b) {
  if (!a || !b || a.length !== b.length) return false;
  return crypto.timingSafeEqual(Buffer.from(a, 'utf8'), Buffer.from(b, 'utf8'));
}

async function createRazorpayOrder({ amountPaise, receipt }) {
  if (!env.razorpayKeyId || !env.razorpayKeySecret || process.env.RAZORPAY_MOCK === 'true') {
    return `order_${nanoid(12)}`;
  }
  const auth = Buffer.from(`${env.razorpayKeyId}:${env.razorpayKeySecret}`).toString('base64');
  const res = await fetch('https://api.razorpay.com/v1/orders', {
    method: 'POST',
    headers: {
      Authorization: `Basic ${auth}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      amount: amountPaise,
      currency: 'INR',
      receipt,
    }),
  });
  if (!res.ok) {
    throw new AppError('Payment gateway order creation failed', 502);
  }
  const data = await res.json();
  return data.id;
}

export async function createOrderFromCart(
  cart,
  { contact, address, paymentMethod, simulateFailure, user, idempotencyKey }
) {
  if (idempotencyKey) {
    const existing = await Order.findOne({ idempotencyKey });
    if (existing) {
      return { order: existing, razorpay: null };
    }
  }

  const priced = await priceCart(cart, user);
  if (!priced.items.length) throw new AppError('Cart is empty');
  if (!contact?.name || !contact?.email || !contact?.phone) {
    throw new AppError('Contact details required');
  }
  if (!address?.line1 || !address?.city || !address?.state || !/^\d{6}$/.test(String(address.pincode || ''))) {
    throw new AppError('Valid address with 6-digit pincode required');
  }

  const razorpayConfigured = Boolean(env.razorpayKeyId && env.razorpayKeySecret);
  const method = paymentMethod === 'cod' ? 'cod' : razorpayConfigured ? 'razorpay' : 'test';

  if (method === 'cod' && !priced.summary.codEnabled) {
    throw new AppError('COD is disabled');
  }

  // Retain cart & stock intact if simulated failure occurs
  if (simulateFailure && method === 'test') {
    throw new AppError('Payment failed', 400);
  }

  const num = orderNumber();
  const chargeAmount =
    method === 'razorpay'
      ? priced.summary.total
      : method === 'cod' && razorpayConfigured
        ? priced.summary.codAdvance
        : 0;

  let razorpayOrderId = '';
  if (chargeAmount > 0 && (method === 'razorpay' || (method === 'cod' && razorpayConfigured))) {
    razorpayOrderId = await createRazorpayOrder({
      amountPaise: Math.round(chargeAmount * 100),
      receipt: num,
    });
  }

  const session = await mongoose.startSession();
  session.startTransaction();
  try {
    for (const line of priced.items) {
      const updated = await Product.findOneAndUpdate(
        {
          _id: line.productId,
          status: 'active',
          variants: { $elemMatch: { sku: line.sku, stock: { $gte: line.qty } } },
        },
        { $inc: { 'variants.$.stock': -line.qty } },
        { session, new: true }
      );
      if (!updated) {
        throw new AppError(`Insufficient stock for ${line.name}`, 409);
      }
      await InventoryLog.create(
        [
          {
            product: line.productId,
            sku: line.sku,
            delta: -line.qty,
            reason: 'order',
          },
        ],
        { session }
      );
    }

    if (priced.couponCode) {
      const coupon = await Coupon.findOneAndUpdate(
        {
          code: priced.couponCode,
          active: true,
          $or: [{ usageLimit: 0 }, { $expr: { $lt: ['$usedCount', '$usageLimit'] } }],
        },
        { $inc: { usedCount: 1 } },
        { session, new: true }
      );
      if (!coupon) {
        throw new AppError('Coupon usage limit reached', 409);
      }
    }

    let paymentStatus = 'pending';
    let status = 'payment_pending';
    let codAdvancePaid = false;

    if (method === 'test') {
      paymentStatus = 'paid';
      status = 'confirmed';
    } else if (method === 'cod' && !razorpayConfigured) {
      paymentStatus = priced.summary.codAdvance > 0 ? 'partial' : 'pending';
      codAdvancePaid = priced.summary.codAdvance > 0;
      status = 'confirmed';
    }

    const [order] = await Order.create(
      [
        {
          orderNumber: num,
          ...(idempotencyKey ? { idempotencyKey } : {}),
          cartToken: cart.token,
          user: user?._id || null,
          contact,
          address,
          items: [...priced.items, ...priced.samples].map((l) => ({
            product: l.productId,
            name: l.name,
            image: l.image || '',
            sku: l.sku,
            sizeLabel: l.sizeLabel,
            qty: l.qty,
            mrp: l.mrp,
            price: l.price,
            isSample: l.isSample,
          })),
          subtotal: priced.summary.subtotal,
          bundleDiscount: priced.summary.bundleDiscount,
          couponDiscount: priced.summary.couponDiscount,
          discount: priced.summary.discount,
          shipping: priced.summary.shipping,
          tax: priced.summary.tax,
          taxableValue: priced.summary.taxableValue,
          taxInclusive: priced.summary.taxInclusive,
          total: priced.summary.total,
          codAdvance: method === 'cod' ? priced.summary.codAdvance : 0,
          codBalance: method === 'cod' ? priced.summary.codBalance : 0,
          codAdvancePaid,
          couponCode: priced.couponCode,
          payment: {
            method,
            status: paymentStatus,
            mode: method === 'test' ? 'test' : 'live',
            razorpayOrderId,
          },
          status,
          timeline: [
            {
              status,
              note: status === 'payment_pending' ? 'Awaiting payment confirmation' : 'Order placed',
              at: new Date(),
            },
          ],
        },
      ],
      { session }
    );

    // Clear cart immediately only for confirmed orders; retain cart during pending gateway payment
    if (status === 'confirmed') {
      cart.items = [];
      cart.couponCode = '';
      cart.sampleIds = [];
      await cart.save({ session });
    }

    await session.commitTransaction();

    return {
      order,
      razorpay: razorpayOrderId
        ? {
            key: env.razorpayKeyId,
            amount: Math.round(chargeAmount * 100),
            currency: 'INR',
            orderId: razorpayOrderId,
          }
        : null,
    };
  } catch (err) {
    await session.abortTransaction();
    throw err;
  } finally {
    session.endSession();
  }
}

export function verifyRazorpaySignature({ razorpayOrderId, razorpayPaymentId, signature }) {
  if (!env.razorpayKeySecret) throw new AppError('Razorpay is not configured', 503);
  if (!razorpayOrderId || !razorpayPaymentId || !signature) {
    throw new AppError('Missing payment verification fields', 400);
  }
  const body = `${razorpayOrderId}|${razorpayPaymentId}`;
  const expected = crypto.createHmac('sha256', env.razorpayKeySecret).update(body).digest('hex');
  if (!safeEqualHex(expected, signature)) {
    throw new AppError('Invalid payment signature', 400);
  }
  return true;
}

export function verifyRazorpayWebhookSignature(rawBody, signature) {
  if (!env.razorpayWebhookSecret) throw new AppError('Razorpay webhook secret not configured', 503);
  if (!signature) throw new AppError('Missing webhook signature', 400);
  const expected = crypto
    .createHmac('sha256', env.razorpayWebhookSecret)
    .update(rawBody)
    .digest('hex');
  if (!safeEqualHex(expected, signature)) {
    throw new AppError('Invalid webhook signature', 400);
  }
  return true;
}

export async function markOrderPaid(orderNumberVal, payment) {
  const order = await Order.findOne({ orderNumber: orderNumberVal });
  if (!order) throw new AppError('Order not found', 404);
  if (
    order.payment.razorpayOrderId &&
    payment.razorpayOrderId &&
    order.payment.razorpayOrderId !== payment.razorpayOrderId
  ) {
    throw new AppError('Razorpay order ID mismatch', 400);
  }

  if (order.payment.status === 'paid' || (order.payment.method === 'cod' && order.codAdvancePaid)) {
    return order;
  }

  order.payment.razorpayPaymentId = payment.razorpayPaymentId;
  if (payment.razorpayOrderId) order.payment.razorpayOrderId = payment.razorpayOrderId;

  if (order.payment.method === 'cod') {
    order.codAdvancePaid = true;
    order.payment.status = 'partial';
    order.status = 'confirmed';
    order.timeline.push({ status: 'confirmed', note: 'COD advance verified', at: new Date() });
  } else {
    order.payment.status = 'paid';
    order.status = 'confirmed';
    order.timeline.push({ status: 'confirmed', note: 'Payment verified', at: new Date() });
  }
  await order.save();

  if (order.cartToken) {
    await Cart.updateOne(
      { token: order.cartToken },
      { $set: { items: [], couponCode: '', sampleIds: [] } }
    );
  }

  return order;
}

export async function restoreOrderStock(order, { reason = 'cancellation', adminId = null, session = null } = {}) {
  for (const item of order.items) {
    if (item.isSample || !item.product || !item.sku || !item.qty) continue;
    await Product.updateOne(
      { _id: item.product, 'variants.sku': item.sku },
      { $inc: { 'variants.$.stock': item.qty } },
      { session }
    );
    await InventoryLog.create(
      [
        {
          product: item.product,
          sku: item.sku,
          delta: item.qty,
          reason,
          ...(adminId ? { admin: adminId } : {}),
        },
      ],
      { session }
    );
  }
}

export async function failOrderPayment(orderNumberVal, reason = 'Payment failed') {
  const order = await Order.findOne({ orderNumber: orderNumberVal });
  if (!order) throw new AppError('Order not found', 404);
  if (order.status !== 'payment_pending') return order;

  const session = await mongoose.startSession();
  session.startTransaction();
  try {
    order.payment.status = 'failed';
    order.status = 'cancelled';
    order.timeline.push({ status: 'cancelled', note: reason, at: new Date() });
    await order.save({ session });
    await restoreOrderStock(order, { reason: 'payment_failed', session });
    await session.commitTransaction();
    return order;
  } catch (err) {
    await session.abortTransaction();
    throw err;
  } finally {
    session.endSession();
  }
}

export async function cancelOrder(orderIdOrNumber, { note = 'Cancelled', adminId = null, isCustomer = false } = {}) {
  const query = mongoose.isValidObjectId(orderIdOrNumber)
    ? { _id: orderIdOrNumber }
    : { orderNumber: String(orderIdOrNumber).toUpperCase() };
  const order = await Order.findOne(query);
  if (!order) throw new AppError('Order not found', 404);
  if (order.status === 'cancelled' || order.status === 'refunded') {
    return order;
  }
  if (isCustomer && !['pending', 'payment_pending', 'confirmed'].includes(order.status)) {
    throw new AppError('Order can no longer be cancelled', 409);
  }
  if (order.status === 'delivered') {
    throw new AppError('Delivered orders cannot be cancelled', 409);
  }

  const session = await mongoose.startSession();
  session.startTransaction();
  try {
    await restoreOrderStock(order, { reason: 'cancellation', adminId, session });
    order.status = 'cancelled';
    order.timeline.push({ status: 'cancelled', note, at: new Date() });

    if (order.payment.status === 'paid') {
      order.refund = {
        status: 'requested',
        amount: money(order.total),
        note: note || 'Refund requested on cancellation',
      };
    } else if (order.payment.method === 'cod' && order.codAdvancePaid) {
      order.refund = {
        status: 'requested',
        amount: money(order.codAdvance),
        note: note || 'COD advance refund requested on cancellation',
      };
    }

    await order.save({ session });
    await session.commitTransaction();
    return order;
  } catch (err) {
    await session.abortTransaction();
    throw err;
  } finally {
    session.endSession();
  }
}

export async function handleRazorpayWebhook(payload, eventId = '') {
  const event = payload?.event;
  const paymentEntity = payload?.payload?.payment?.entity;
  const refundEntity = payload?.payload?.refund?.entity;
  const razorpayOrderId = paymentEntity?.order_id || refundEntity?.order_id;
  if (!razorpayOrderId) return { ignored: true };

  const order = await Order.findOne({ 'payment.razorpayOrderId': razorpayOrderId });
  if (!order) return { ignored: true };

  if (eventId && order.payment.processedWebhookIds?.includes(eventId)) {
    return { duplicate: true, orderNumber: order.orderNumber };
  }

  if (event === 'payment.captured') {
    await markOrderPaid(order.orderNumber, {
      razorpayOrderId,
      razorpayPaymentId: paymentEntity.id,
    });
  } else if (event === 'payment.failed') {
    await failOrderPayment(order.orderNumber, paymentEntity?.error_description || 'Payment failed');
  } else if (event === 'refund.processed') {
    const fresh = await Order.findById(order._id);
    if (fresh) {
      fresh.payment.status = 'refunded';
      fresh.status = 'refunded';
      fresh.refund = {
        status: 'recorded',
        amount: money((refundEntity?.amount || 0) / 100) || fresh.refund?.amount || fresh.total,
        note: 'Refund processed via Razorpay',
      };
      fresh.timeline.push({ status: 'refunded', note: 'Refund processed', at: new Date() });
      await fresh.save();
    }
  }

  if (eventId) {
    await Order.updateOne(
      { _id: order._id },
      { $addToSet: { 'payment.processedWebhookIds': eventId } }
    );
  }

  return { ok: true, orderNumber: order.orderNumber, event };
}
