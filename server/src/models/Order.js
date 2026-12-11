import mongoose from 'mongoose';

const orderItemSchema = new mongoose.Schema(
  {
    dish: { type: mongoose.Schema.Types.ObjectId, ref: 'Dish' },
    name: String,
    price: Number,
    quantity: { type: Number, min: 1, max: 50 },
  },
  { _id: false }
);

const orderSchema = new mongoose.Schema(
  {
    number: { type: Number, unique: true },
    items: { type: [orderItemSchema], validate: (v) => v.length > 0 },
    mode: { type: String, enum: ['pickup', 'delivery'], required: true },
    customer: {
      name: { type: String, required: true, trim: true, maxlength: 120 },
      phone: { type: String, required: true, trim: true, maxlength: 40 },
      email: { type: String, trim: true, lowercase: true, maxlength: 160 },
      address: { type: String, trim: true, maxlength: 300 },
    },
    time: { type: String, default: 'asap' },
    notes: { type: String, trim: true, maxlength: 500 },
    // Language of the site when ordering, for emails to the guest
    language: { type: String, default: 'de' },
    payment: { type: String, enum: ['cash', 'online', 'paypal', 'card', 'applepay'], default: 'cash' },
    // Online payment: 'pending' until Stripe confirms it, then 'paid' (or 'expired' / 'refunded'). 'none' = pay at pickup.
    paymentStatus: { type: String, enum: ['none', 'pending', 'paid', 'expired', 'refunded'], default: 'none' },
    paidAt: Date,
    stripeSessionId: String,
    stripePaymentIntent: String,
    subtotal: Number,
    deliveryFee: Number,
    total: Number,
    status: {
      type: String,
      enum: ['awaiting_payment', 'new', 'preparing', 'ready', 'completed', 'cancelled'],
      default: 'new',
    },
  },
  { timestamps: true }
);

orderSchema.pre('validate', async function () {
  if (this.isNew && !this.number) {
    const last = await this.constructor.findOne().sort({ number: -1 }).select('number');
    this.number = (last?.number || 1000) + 1;
  }
});

export default mongoose.model('Order', orderSchema);
