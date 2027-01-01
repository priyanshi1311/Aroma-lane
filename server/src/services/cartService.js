import { nanoid } from 'nanoid';
import { Cart } from '../models/Cart.js';
import { Product } from '../models/Product.js';
import { Coupon } from '../models/Coupon.js';
import { Order } from '../models/Order.js';
import { getSettings } from '../models/Settings.js';
import { AppError } from '../utils/asyncHandler.js';
import { discountPercent, money } from '../utils/slugify.js';
import { calculatePricing } from './pricingService.js';

export async function getOrCreateCart(req) {
  let token = req.headers['x-cart-token'];
  let cart = null;

  if (req.user) {
    cart = await Cart.findOne({ user: req.user._id });
    if (!cart && token) {
      cart = await Cart.findOne({ token });
      if (cart) {
        cart.user = req.user._id;
        await cart.save();
      }
    }
  }

  if (!cart && token) cart = await Cart.findOne({ token });

  if (!cart) {
    token = nanoid(24);
    cart = await Cart.create({
      token,
      user: req.user?._id || null,
      items: [],
    });
  }

  return cart;
}

export async function priceCart(cart, user = null) {
  const settings = await getSettings();
  const productIds = cart.items.map((i) => i.product);
  const products = await Product.find({ _id: { $in: productIds }, status: 'active' }).populate(
    'brand',
    'name slug'
  );
  const byId = Object.fromEntries(products.map((p) => [p._id.toString(), p]));

  const lines = [];
  for (const item of cart.items) {
    const product = byId[item.product.toString()];
    if (!product) continue;
    const variant = product.variants.find((v) => v.sku === item.sku);
    if (!variant) continue;
    const qty = Math.min(item.qty, Math.max(variant.stock, 0));
    if (qty <= 0) continue;
    lines.push({
      productId: product._id,
      collectionIds: product.collections || [],
      name: product.name,
      slug: product.slug,
      brand: product.brand?.name || '',
      image: product.images?.[0]?.url || '',
      sku: variant.sku,
      sizeLabel: variant.sizeLabel,
      qty,
      mrp: variant.mrp,
      price: variant.price,
      stock: variant.stock,
      lineTotal: money(variant.price * qty),
      discountPercent: discountPercent(variant.mrp, variant.price),
      isSample: false,
    });
  }

  let coupon = null;
  let couponMessage = '';
  let couponCode = cart.couponCode || '';
  let priorPaidOrdersCount = 0;

  if (couponCode) {
    coupon = await Coupon.findOne({ code: couponCode.toUpperCase(), active: true });
    if (!coupon) {
      couponMessage = 'Coupon is not applicable';
      couponCode = '';
    } else if (coupon.firstOrderOnly && user) {
      priorPaidOrdersCount = await Order.countDocuments({
        user: user._id,
        'payment.status': { $ne: 'failed' },
        status: { $ne: 'cancelled' },
      });
    }
  }

  const pricing = calculatePricing({
    lines,
    settings,
    coupon,
    priorPaidOrdersCount,
  });

  if (couponCode && !pricing.couponCode) {
    couponMessage = pricing.couponMessage || 'Coupon is not applicable';
    couponCode = '';
  } else if (pricing.couponCode) {
    couponCode = pricing.couponCode;
    couponMessage = pricing.couponMessage;
  }

  const sampleProducts = pricing.samplesEligible
    ? await Product.find({
        productType: 'sample',
        status: 'active',
        _id: { $in: cart.sampleIds },
      }).limit(settings.sampleAllowance)
    : [];

  const sampleLines = sampleProducts
    .filter((p) => p.variants?.[0])
    .map((p) => {
      const v = p.variants[0];
      return {
        productId: p._id,
        name: p.name,
        slug: p.slug,
        brand: 'AROMA LANE',
        image: p.images?.[0]?.url || '',
        sku: v.sku,
        sizeLabel: v.sizeLabel,
        qty: 1,
        mrp: 0,
        price: 0,
        stock: v.stock,
        lineTotal: 0,
        discountPercent: 0,
        isSample: true,
      };
    });

  const availableSamples = await Product.find({ productType: 'sample', status: 'active' })
    .select('name slug images variants')
    .limit(20);

  return {
    token: cart.token,
    items: lines.map(({ collectionIds, ...rest }) => rest),
    samples: sampleLines,
    availableSamples: availableSamples.map((p) => ({
      id: p._id,
      name: p.name,
      slug: p.slug,
      image: p.images?.[0]?.url || '',
    })),
    couponCode,
    couponMessage,
    samplesEligible: pricing.samplesEligible,
    sampleAllowance: settings.sampleAllowance,
    sampleThreshold: settings.sampleThreshold,
    freeShippingThreshold: settings.freeShippingThreshold,
    summary: pricing.summary,
  };
}

export async function addItem(cart, { productId, sku, qty = 1 }) {
  const parsedQty = Number(qty);
  if (!Number.isInteger(parsedQty) || parsedQty < 1) {
    throw new AppError('Quantity must be a positive integer');
  }
  const product = await Product.findById(productId);
  if (!product || product.status !== 'active') throw new AppError('Product not found', 404);
  if (product.productType === 'sample') throw new AppError('Samples are selected at checkout');
  const variant = product.variants.find((v) => v.sku === sku);
  if (!variant) throw new AppError('Variant not found', 404);
  if (variant.stock < 1) throw new AppError('Out of stock', 409);
  const existing = cart.items.find((i) => i.sku === sku);
  const nextQty = (existing?.qty || 0) + parsedQty;
  if (nextQty > variant.stock) throw new AppError('Not enough stock', 409);
  if (existing) existing.qty = nextQty;
  else cart.items.push({ product: product._id, sku, qty: parsedQty });
  await cart.save();
  return cart;
}

export async function updateItemQty(cart, sku, qty) {
  const parsedQty = Number(qty);
  if (!Number.isInteger(parsedQty)) {
    throw new AppError('Quantity must be a valid integer');
  }
  const item = cart.items.find((i) => i.sku === sku);
  if (!item) throw new AppError('Item not found', 404);

  if (parsedQty <= 0) {
    cart.items = cart.items.filter((i) => i.sku !== sku);
    await cart.save();
    return cart;
  }

  const product = await Product.findById(item.product);
  const variant = product?.variants.find((v) => v.sku === sku);
  if (!product || product.status !== 'active' || !variant) {
    throw new AppError('Product variant unavailable', 404);
  }
  if (parsedQty > variant.stock) {
    throw new AppError(`Only ${variant.stock} left in stock`, 409);
  }
  item.qty = parsedQty;
  await cart.save();
  return cart;
}

export async function mergeCarts(userCart, guestCart) {
  if (!guestCart || guestCart._id.equals(userCart._id)) return userCart;
  for (const item of guestCart.items) {
    const product = await Product.findById(item.product);
    const variant = product?.variants.find((v) => v.sku === item.sku);
    if (!variant || variant.stock < 1) continue;
    const existing = userCart.items.find((i) => i.sku === item.sku);
    const qty = Math.min((existing?.qty || 0) + item.qty, variant.stock);
    if (existing) existing.qty = qty;
    else userCart.items.push({ product: item.product, sku: item.sku, qty });
  }
  if (guestCart.couponCode && !userCart.couponCode) userCart.couponCode = guestCart.couponCode;
  if (guestCart.sampleIds?.length && !userCart.sampleIds?.length) {
    userCart.sampleIds = guestCart.sampleIds;
  }
  await userCart.save();
  await Cart.deleteOne({ _id: guestCart._id });
  return userCart;
}
