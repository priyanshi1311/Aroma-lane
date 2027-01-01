import test, { before, after, describe } from 'node:test';
import assert from 'node:assert/strict';
import crypto from 'node:crypto';
import http from 'node:http';

// Force isolated in-memory MongoDB & sandbox Razorpay test keys before importing app/env
process.env.MONGO_URI = '';
process.env.RAZORPAY_KEY_ID = 'rzp_test_sandbox123';
process.env.RAZORPAY_KEY_SECRET = 'rzp_test_secret_sandbox123';
process.env.RAZORPAY_WEBHOOK_SECRET = 'rzp_webhook_secret_sandbox123';
process.env.RAZORPAY_MOCK = 'true';

const { default: app } = await import('../src/app.js');
const { connectDb, disconnectDb } = await import('../src/config/db.js');
const { calculatePricing } = await import('../src/services/pricingService.js');
const { Brand } = await import('../src/models/Brand.js');
const { Collection } = await import('../src/models/Collection.js');
const { Product } = await import('../src/models/Product.js');
const { Coupon } = await import('../src/models/Coupon.js');
const { Settings, getSettings } = await import('../src/models/Settings.js');
const { User } = await import('../src/models/User.js');
const { Order } = await import('../src/models/Order.js');
const bcrypt = (await import('bcryptjs')).default;

let server;
let baseUrl;
let fixtures = {};

async function api(path, { method = 'GET', body, token, cartToken, headers = {} } = {}) {
  const h = { 'Content-Type': 'application/json', ...headers };
  if (token) h.Authorization = `Bearer ${token}`;
  if (cartToken) h['x-cart-token'] = cartToken;
  const res = await fetch(`${baseUrl}/api${path}`, {
    method,
    headers: h,
    body: body !== undefined ? (typeof body === 'string' ? body : JSON.stringify(body)) : undefined,
  });
  const text = await res.text();
  let data;
  try {
    data = JSON.parse(text);
  } catch {
    data = text;
  }
  return { status: res.status, data, cartToken: res.headers.get('x-cart-token') };
}

before(async () => {
  await connectDb();
  server = http.createServer(app);
  await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
  const { port } = server.address();
  baseUrl = `http://127.0.0.1:${port}`;

  await getSettings();

  const brand = await Brand.create({ name: 'Oud & Ember', slug: 'oud-ember' });
  const col = await Collection.create({ name: 'Bestsellers', slug: 'bestsellers', featured: true });

  const noir = await Product.create({
    name: 'Noir Circuit Extrait',
    slug: 'noir-circuit-extrait',
    brand: brand._id,
    collections: [col._id],
    variants: [{ sku: 'NCE-10ML', sizeLabel: '10ml Decant', mrp: 899, price: 699, stock: 5 }],
    status: 'active',
  });

  const cacao = await Product.create({
    name: 'Cacao Ember',
    slug: 'cacao-ember',
    brand: brand._id,
    collections: [col._id],
    variants: [{ sku: 'CE-10ML', sizeLabel: '10ml Decant', mrp: 450, price: 349, stock: 10 }],
    status: 'active',
  });

  const petal = await Product.create({
    name: 'White Petal Sonata',
    slug: 'white-petal-sonata',
    brand: brand._id,
    variants: [{ sku: 'WPS-10ML', sizeLabel: '10ml Decant', mrp: 399, price: 299, stock: 10 }],
    status: 'active',
  });

  const cheap = await Product.create({
    name: 'Mini Atomizer',
    slug: 'mini-atomizer',
    brand: brand._id,
    variants: [{ sku: 'MA-1', sizeLabel: '5ml', mrp: 199, price: 150, stock: 10 }],
    status: 'active',
  });

  const sample = await Product.create({
    name: 'Discovery Vial',
    slug: 'discovery-vial',
    brand: brand._id,
    productType: 'sample',
    variants: [{ sku: 'SMP-1', sizeLabel: '2ml', mrp: 0, price: 0, stock: 50 }],
    status: 'active',
  });

  await Coupon.create([
    {
      code: 'SAVE10',
      type: 'percent',
      value: 10,
      minOrder: 500,
      maxDiscount: 100,
      active: true,
    },
    {
      code: 'COLONLY',
      type: 'fixed',
      value: 100,
      collectionIds: [col._id],
      active: true,
    },
    {
      code: 'EXPIRED10',
      type: 'percent',
      value: 10,
      endsAt: new Date(Date.now() - 86400000),
      active: true,
    },
    {
      code: 'LIMIT1',
      type: 'fixed',
      value: 50,
      usageLimit: 1,
      usedCount: 1,
      active: true,
    },
  ]);

  const adminPass = await bcrypt.hash('AdminPass1!', 10);
  await User.create({
    name: 'Super Admin',
    email: 'super@aromalane.test',
    passwordHash: adminPass,
    role: 'super_admin',
  });
  await User.create({
    name: 'Order Mgr',
    email: 'orders@aromalane.test',
    passwordHash: adminPass,
    role: 'order_manager',
  });

  fixtures = { brand, col, noir, cacao, petal, cheap, sample };
});

after(async () => {
  await new Promise((resolve) => server?.close(resolve));
  await disconnectDb();
});

describe('1. Centralized Pricing & Tax-Inclusive Calculation', () => {
  test('Noir Circuit Extrait ₹699 qty 1 (inclusive of 18% GST) does NOT add extra tax', () => {
    const res = calculatePricing({
      lines: [{ productId: '1', sku: 'NCE-10ML', price: 699, qty: 1 }],
      settings: { taxInclusive: true, taxRate: 0.18, shippingFlat: 99, freeShippingThreshold: 999 },
    });
    assert.equal(res.summary.subtotal, 699);
    assert.equal(res.summary.shipping, 99);
    assert.equal(res.summary.tax, 106.63);
    assert.equal(res.summary.total, 798);
    assert.equal(res.summary.taxInclusive, true);
  });

  test('Noir Circuit Extrait ₹699 qty 2 gets Free Shipping and total ₹1,398 (no extra tax)', () => {
    const res = calculatePricing({
      lines: [{ productId: '1', sku: 'NCE-10ML', price: 699, qty: 2 }],
      settings: { taxInclusive: true, taxRate: 0.18, shippingFlat: 99, freeShippingThreshold: 999 },
    });
    assert.equal(res.summary.subtotal, 1398);
    assert.equal(res.summary.shipping, 0);
    assert.equal(res.summary.tax, 213.25);
    assert.equal(res.summary.total, 1398);
  });

  test('Tax-exclusive mode adds tax on top when taxInclusive is false', () => {
    const res = calculatePricing({
      lines: [{ productId: '1', sku: 'NCE-10ML', price: 699, qty: 1 }],
      settings: { taxInclusive: false, taxRate: 0.18, shippingFlat: 99, freeShippingThreshold: 999 },
    });
    assert.equal(res.summary.tax, 125.82);
    assert.equal(res.summary.total, 923.82);
  });

  test('Pairing discount: Cacao Ember (₹349) + White Petal Sonata (₹299) = ₹648 -> ₹583 (10% off)', () => {
    const res = calculatePricing({
      lines: [
        { productId: '1', sku: 'CE-10ML', price: 349, qty: 1 },
        { productId: '2', sku: 'WPS-10ML', price: 299, qty: 1 },
      ],
      pairingSkus: ['CE-10ML', 'WPS-10ML'],
      settings: { taxInclusive: true, taxRate: 0.18, shippingFlat: 99, freeShippingThreshold: 999, pairingDiscountPercent: 10 },
    });
    assert.equal(res.summary.subtotal, 648);
    assert.equal(res.summary.bundleDiscount, 65);
    assert.equal(res.summary.afterDiscount, 583);
    assert.equal(res.summary.shipping, 99);
    assert.equal(res.summary.total, 682);
  });
});

describe('2. Cart, Variant Stock & Coupon Eligibility', () => {
  test('Guest cart add/update/merge + stock limit + collection coupon eligibility', async () => {
    // Add White Petal Sonata (NOT in Bestsellers collection) as guest
    const add1 = await api('/cart/items', {
      method: 'POST',
      body: { productId: fixtures.petal._id, sku: 'WPS-10ML', qty: 1 },
    });
    assert.equal(add1.status, 201);
    const guestToken = add1.cartToken;

    // Collection-scoped coupon should NOT apply to White Petal Sonata
    const badCol = await api('/cart/coupon', {
      method: 'POST',
      cartToken: guestToken,
      body: { code: 'COLONLY' },
    });
    assert.equal(badCol.data.summary.couponDiscount, 0);
    assert.equal(badCol.data.couponMessage, 'Coupon does not apply to items in your bag');

    // Clear coupon before testing pure pairing discount
    await api('/cart/coupon', {
      method: 'POST',
      cartToken: guestToken,
      body: { code: '' },
    });

    // Add Cacao Ember (in Bestsellers) and verify normal cart subtotal
    await api('/cart/items', {
      method: 'POST',
      cartToken: guestToken,
      body: { productId: fixtures.cacao._id, sku: 'CE-10ML', qty: 1 },
    });
    const cartWithTwo = await api('/cart', { cartToken: guestToken });
    assert.equal(cartWithTwo.data.summary.subtotal, 648);
    assert.equal(cartWithTwo.data.summary.afterDiscount, 648);

    // Reject qty exceeding stock (Noir has stock 5)
    const addNoir = await api('/cart/items', {
      method: 'POST',
      cartToken: guestToken,
      body: { productId: fixtures.noir._id, sku: 'NCE-10ML', qty: 1 },
    });
    assert.equal(addNoir.status, 201);
    const overStock = await api('/cart/items/NCE-10ML', {
      method: 'PATCH',
      cartToken: guestToken,
      body: { qty: 99 },
    });
    assert.equal(overStock.status, 409);

    // Expired & usage-limited coupons rejected
    const expired = await api('/cart/coupon', {
      method: 'POST',
      cartToken: guestToken,
      body: { code: 'EXPIRED10' },
    });
    assert.equal(expired.data.summary.couponDiscount, 0);

    const limited = await api('/cart/coupon', {
      method: 'POST',
      cartToken: guestToken,
      body: { code: 'LIMIT1' },
    });
    assert.equal(limited.data.summary.couponDiscount, 0);

    // Register customer & merge guest cart
    const reg = await api('/auth/register', {
      method: 'POST',
      body: { name: 'Tester', email: 'buyer@aromalane.test', password: 'Password123!' },
    });
    assert.equal(reg.status, 201);
    const userToken = reg.data.accessToken;

    const merged = await api('/cart/merge', {
      method: 'POST',
      token: userToken,
      cartToken: guestToken,
    });
    assert.equal(merged.status, 200);
    assert.equal(merged.data.items.length, 3);
  });
});

describe('3. Razorpay Sandbox, Partial COD, Webhooks & Order Lifecycle', () => {
  const contact = { name: 'Aarav', email: 'aarav@aromalane.test', phone: '9876543210' };
  const address = { line1: '10 Marine Drive', city: 'Mumbai', state: 'MH', pincode: '400001' };

  test('Failed Razorpay payment restores stock and retains cart; verified payment clears cart', async () => {
    const add = await api('/cart/items', {
      method: 'POST',
      body: { productId: fixtures.noir._id, sku: 'NCE-10ML', qty: 1 },
    });
    const cartToken = add.cartToken;

    const checkout = await api('/checkout', {
      method: 'POST',
      cartToken,
      body: { contact, address, paymentMethod: 'razorpay' },
    });
    assert.equal(checkout.status, 201);
    assert.equal(checkout.data.order.status, 'payment_pending');
    assert.equal(checkout.data.order.summary.total, 798);
    assert.ok(checkout.data.razorpay?.orderId);

    // Cart is retained while payment is pending
    const cartDuringPending = await api('/cart', { cartToken });
    assert.equal(cartDuringPending.data.items.length, 1);

    // Guest order IDOR protection: without phone or cartToken -> 403
    const idor = await api(`/orders/${checkout.data.order.orderNumber}`);
    assert.equal(idor.status, 403);

    // With cartToken -> 200
    const allowed = await api(`/orders/${checkout.data.order.orderNumber}`, { cartToken });
    assert.equal(allowed.status, 200);

    // Simulate payment failure -> stock restored, cart still retained
    const fail = await api('/payments/razorpay/fail', {
      method: 'POST',
      body: { orderId: checkout.data.order.orderNumber, reason: 'User closed modal' },
    });
    assert.equal(fail.status, 200);
    assert.equal(fail.data.status, 'cancelled');

    const noirAfterFail = await Product.findById(fixtures.noir._id);
    assert.equal(noirAfterFail.variants[0].stock, 5);

    // Place new order & verify HMAC signature
    const checkout2 = await api('/checkout', {
      method: 'POST',
      cartToken,
      body: { contact, address, paymentMethod: 'razorpay' },
    });
    assert.equal(checkout2.status, 201);

    const rzOrderId = checkout2.data.razorpay.orderId;
    const rzPaymentId = 'pay_sandbox_001';
    const sig = crypto
      .createHmac('sha256', process.env.RAZORPAY_KEY_SECRET)
      .update(`${rzOrderId}|${rzPaymentId}`)
      .digest('hex');

    const verify = await api('/payments/razorpay/verify', {
      method: 'POST',
      body: {
        orderId: checkout2.data.order.orderNumber,
        razorpayOrderId: rzOrderId,
        razorpayPaymentId: rzPaymentId,
        signature: sig,
      },
    });
    assert.equal(verify.status, 200);
    assert.equal(verify.data.status, 'confirmed');
    assert.equal(verify.data.paymentStatus, 'paid');

    // Cart is now cleared after confirmed payment
    const cartAfterPaid = await api('/cart', { cartToken });
    assert.equal(cartAfterPaid.data.items.length, 0);

    // Customer cancellation restores stock & requests refund
    const cancel = await api(`/orders/${checkout2.data.order.orderNumber}/cancel`, {
      method: 'POST',
      cartToken,
      body: { reason: 'Changed mind' },
    });
    assert.equal(cancel.status, 200);
    assert.equal(cancel.data.order.status, 'cancelled');
    assert.equal(cancel.data.order.refund.status, 'requested');
    assert.equal(cancel.data.order.refund.amount, 798);

    const noirAfterCancel = await Product.findById(fixtures.noir._id);
    assert.equal(noirAfterCancel.variants[0].stock, 5);
  });

  test('Partial COD caps advance, verifies ₹250 advance before confirming, and computes balance', async () => {
    const add = await api('/cart/items', {
      method: 'POST',
      body: { productId: fixtures.cacao._id, sku: 'CE-10ML', qty: 1 },
    });
    const cartToken = add.cartToken;

    const checkout = await api('/checkout', {
      method: 'POST',
      cartToken,
      body: { contact, address, paymentMethod: 'cod' },
    });
    assert.equal(checkout.status, 201);
    assert.equal(checkout.data.order.status, 'payment_pending');
    assert.equal(checkout.data.order.summary.total, 448); // 349 + 99 shipping, tax inclusive
    assert.equal(checkout.data.order.summary.codAdvance, 250);
    assert.equal(checkout.data.order.summary.codBalance, 198);
    assert.equal(checkout.data.razorpay.amount, 25000); // ₹250 in paise

    // Webhook payment.captured confirms Partial COD
    const webhookBody = JSON.stringify({
      event: 'payment.captured',
      payload: {
        payment: {
          entity: {
            id: 'pay_cod_adv_1',
            order_id: checkout.data.razorpay.orderId,
          },
        },
      },
    });
    const whSig = crypto
      .createHmac('sha256', process.env.RAZORPAY_WEBHOOK_SECRET)
      .update(webhookBody)
      .digest('hex');

    const whRes = await api('/payments/razorpay/webhook', {
      method: 'POST',
      body: webhookBody,
      headers: {
        'x-razorpay-signature': whSig,
        'x-razorpay-event-id': 'evt_cod_1',
      },
    });
    assert.equal(whRes.status, 200);
    assert.equal(whRes.data.ok, true);

    // Duplicate webhook is ignored cleanly
    const whDup = await api('/payments/razorpay/webhook', {
      method: 'POST',
      body: webhookBody,
      headers: {
        'x-razorpay-signature': whSig,
        'x-razorpay-event-id': 'evt_cod_1',
      },
    });
    assert.equal(whDup.status, 200);
    assert.equal(whDup.data.duplicate, true);

    const saved = await Order.findOne({ orderNumber: checkout.data.order.orderNumber });
    assert.equal(saved.status, 'confirmed');
    assert.equal(saved.payment.status, 'partial');
    assert.equal(saved.codAdvancePaid, true);
    assert.equal(saved.codBalance, 198);
  });
});

describe('4. Role-Based Access Control', () => {
  test('Customer blocked from admin; order_manager cannot manage coupons', async () => {
    const custReg = await api('/auth/register', {
      method: 'POST',
      body: { name: 'RBAC Buyer', email: 'rbacbuyer@aromalane.test', password: 'Password123!' },
    });
    assert.equal(custReg.status, 201);
    const custRes = await api('/admin/stats', { token: custReg.data.accessToken });
    assert.equal(custRes.status, 403);

    const mgrLogin = await api('/auth/login', {
      method: 'POST',
      body: { email: 'orders@aromalane.test', password: 'AdminPass1!' },
    });
    const ordersOk = await api('/admin/orders', { token: mgrLogin.data.accessToken });
    assert.equal(ordersOk.status, 200);

    const couponsBlocked = await api('/admin/coupons', { token: mgrLogin.data.accessToken });
    assert.equal(couponsBlocked.status, 403);
  });
});
