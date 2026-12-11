import Stripe from 'stripe';
import { config } from '../config.js';
import Order from '../models/Order.js';
import Settings from '../models/Settings.js';
import { orderMails } from './mailer.js';

// Online payment for pickup orders through Stripe Checkout (cards, Apple Pay, Google Pay and whatever else
// is switched on in the Stripe dashboard). Without STRIPE_SECRET_KEY the site keeps taking orders without payment.
export const stripe = config.stripe.secretKey ? new Stripe(config.stripe.secretKey) : null;
export const paymentsEnabled = () => Boolean(stripe);

// Stripe Checkout knows German and English; other site languages get the browser's language.
const LOCALES = { de: 'de', en: 'en', hr: 'hr' };

const notifyTo = (settings) => settings.booking.notifyEmail || settings.contact.email;

// Creates the Stripe payment page for an order that is waiting for payment and returns its URL.
export async function createCheckout(order, origin) {
  const session = await stripe.checkout.sessions.create({
    mode: 'payment',
    line_items: order.items.map((i) => ({
      quantity: i.quantity,
      price_data: { currency: 'eur', unit_amount: Math.round(i.price * 100), product_data: { name: i.name } },
    })),
    customer_email: order.customer.email || undefined,
    client_reference_id: String(order._id),
    metadata: { orderId: String(order._id), orderNumber: String(order.number) },
    payment_intent_data: {
      description: `Bestellung Nr. ${order.number} – VfR Clubhaus Olympia`,
      metadata: { orderId: String(order._id), orderNumber: String(order.number) },
    },
    locale: LOCALES[order.language] || 'auto',
    // A pickup order should not wait for long: unpaid sessions expire after 30 minutes (Stripe's minimum).
    expires_at: Math.floor(Date.now() / 1000) + 30 * 60,
    success_url: `${origin}/bestellen?bezahlt={CHECKOUT_SESSION_ID}`,
    cancel_url: `${origin}/bestellen?abgebrochen=1`,
  });
  order.stripeSessionId = session.id;
  await order.save();
  return session.url;
}

// Marks the order as paid once (webhook and return page may both report it) and only then informs
// the restaurant and the guest, so the kitchen never sees an unpaid order.
export async function markPaid(session) {
  if (session.payment_status !== 'paid') return null;
  const order = await Order.findOneAndUpdate(
    { _id: session.metadata?.orderId, paymentStatus: 'pending' },
    {
      paymentStatus: 'paid',
      status: 'new',
      paidAt: new Date(),
      stripePaymentIntent: typeof session.payment_intent === 'string' ? session.payment_intent : session.payment_intent?.id,
    },
    { new: true }
  );
  if (order) orderMails(order, notifyTo(await Settings.get()));
  return order;
}

// An unpaid payment page expired or was abandoned: the order is dropped.
export async function markExpired(session) {
  await Order.updateOne(
    { _id: session.metadata?.orderId, paymentStatus: 'pending' },
    { paymentStatus: 'expired', status: 'cancelled' }
  );
}

// Money back when the restaurant cancels an order that was paid online.
export async function refund(order) {
  if (!stripe || order.paymentStatus !== 'paid' || !order.stripePaymentIntent) return false;
  await stripe.refunds.create({ payment_intent: order.stripePaymentIntent });
  return true;
}

// Stripe calls this endpoint (Dashboard → Developers → Webhooks) for payment events. It needs the raw body
// for the signature check, so it is mounted before express.json().
export async function webhook(req, res) {
  if (!stripe || !config.stripe.webhookSecret) return res.status(404).end();
  let event;
  try {
    event = stripe.webhooks.constructEvent(req.body, req.headers['stripe-signature'], config.stripe.webhookSecret);
  } catch (err) {
    return res.status(400).send(`Webhook error: ${err.message}`);
  }
  try {
    const session = event.data.object;
    if (event.type === 'checkout.session.completed' || event.type === 'checkout.session.async_payment_succeeded') {
      await markPaid(session);
    } else if (event.type === 'checkout.session.expired' || event.type === 'checkout.session.async_payment_failed') {
      await markExpired(session);
    }
    res.json({ received: true });
  } catch (err) {
    console.error('Stripe webhook failed:', err);
    res.status(500).end();
  }
}
