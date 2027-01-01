import mongoose from 'mongoose';

const orderSchema = new mongoose.Schema(
  {
    orderNumber: { type: String, required: true, unique: true },
    idempotencyKey: { type: String, default: undefined },
    cartToken: { type: String, default: '' },
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null },
    contact: {
      name: String,
      email: String,
      phone: String,
    },
    address: {
      name: String,
      phone: String,
      line1: String,
      line2: String,
      city: String,
      state: String,
      pincode: String,
    },
    items: [
      {
        product: { type: mongoose.Schema.Types.ObjectId, ref: 'Product' },
        name: String,
        image: String,
        sku: String,
        sizeLabel: String,
        qty: Number,
        mrp: Number,
        price: Number,
        isSample: { type: Boolean, default: false },
      },
    ],
    subtotal: Number,
    bundleDiscount: { type: Number, default: 0 },
    couponDiscount: { type: Number, default: 0 },
    discount: Number,
    shipping: Number,
    tax: Number,
    taxableValue: Number,
    taxInclusive: { type: Boolean, default: true },
    total: Number,
    codAdvance: { type: Number, default: 0 },
    codBalance: { type: Number, default: 0 },
    codAdvancePaid: { type: Boolean, default: false },
    couponCode: { type: String, default: '' },
    payment: {
      method: { type: String, enum: ['razorpay', 'cod', 'test'], default: 'test' },
      status: {
        type: String,
        enum: ['pending', 'partial', 'paid', 'failed', 'refunded'],
        default: 'pending',
      },
      razorpayOrderId: String,
      razorpayPaymentId: String,
      processedWebhookIds: { type: [String], default: [] },
      mode: { type: String, default: 'live' },
    },
    status: {
      type: String,
      enum: [
        'pending',
        'payment_pending',
        'confirmed',
        'processing',
        'shipped',
        'delivered',
        'cancelled',
        'refunded',
      ],
      default: 'pending',
    },
    timeline: [
      {
        status: String,
        note: String,
        at: { type: Date, default: Date.now },
      },
    ],
    trackingNumber: { type: String, default: '' },
    carrier: { type: String, default: '' },
    refund: {
      status: { type: String, enum: ['none', 'requested', 'recorded'], default: 'none' },
      amount: { type: Number, default: 0 },
      note: String,
    },
    notes: { type: String, default: '' },
  },
  { timestamps: true }
);

orderSchema.index({ 'contact.phone': 1 });
orderSchema.index({ createdAt: -1 });
orderSchema.index({ idempotencyKey: 1 }, { unique: true, sparse: true });

export const Order = mongoose.model('Order', orderSchema);
