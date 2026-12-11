import { Router } from 'express';
import { config } from '../config.js';
import rateLimit from 'express-rate-limit';
import Settings from '../models/Settings.js';
import Category from '../models/Category.js';
import Dish from '../models/Dish.js';
import Reservation from '../models/Reservation.js';
import Order from '../models/Order.js';
import Photo from '../models/Photo.js';
import Review from '../models/Review.js';
import { SITE_LANGUAGES } from '../models/i18n.js';
import { ah, httpError } from '../middleware/errors.js';
import { berlinNow, hoursFor, inBreak, openStatus, toMinutes } from '../lib/hours.js';
import { imageUpload, fileUrl } from '../lib/upload.js';
import { orderMails, reservationMail, sendMail } from '../lib/mailer.js';
import { createCheckout, markPaid, paymentsEnabled, stripe } from '../lib/payments.js';

const router = Router();

const formLimiter = rateLimit({ windowMs: 15 * 60 * 1000, limit: 20, standardHeaders: true, legacyHeaders: false });
const uploadLimiter = rateLimit({ windowMs: 60 * 60 * 1000, limit: 10, standardHeaders: true, legacyHeaders: false });

const str = (v, max = 200) => (typeof v === 'string' ? v.trim().slice(0, max) : '');
// Restaurant notifications go to the address set in the admin, otherwise to the contact email.
const notifyTo = (settings) => settings.booking.notifyEmail || settings.contact.email;

// ---------- Site content ----------
router.get(
  '/site',
  ah(async (req, res) => {
    const settings = await Settings.get();
    const s = settings.toObject();
    delete s.booking.notifyEmail;
    res.json({ ...s, status: openStatus(settings), onlinePayment: paymentsEnabled() });
  })
);

// ---------- Menu ----------
router.get(
  '/menu',
  ah(async (req, res) => {
    const [categories, dishes] = await Promise.all([
      Category.find().sort('position').lean(),
      Dish.find({ visible: true }).sort('position').lean(),
    ]);
    res.json(
      categories.map((c) => ({
        ...c,
        dishes: dishes.filter((d) => d.category.equals(c._id)),
      }))
    );
  })
);

// ---------- Reservations ----------
async function slotUsage(date) {
  const rows = await Reservation.aggregate([
    // Each table booking takes one table; celebration and catering requests are planned separately.
    { $match: { date, status: { $in: ['new', 'confirmed'] }, kind: { $nin: ['event', 'catering'] } } },
    { $group: { _id: '$time', tables: { $sum: 1 } } },
  ]);
  return Object.fromEntries(rows.map((r) => [r._id, r.tables]));
}

function bookableSlots(settings, date, usage) {
  const hours = hoursFor(settings, date);
  const now = berlinNow();
  // Only times within the opening hours of that day are offered.
  const inHours = (time) =>
    !hours.closed && toMinutes(time) >= toMinutes(hours.open) && toMinutes(time) < toMinutes(hours.close) && !inBreak(hours, toMinutes(time));
  return settings.booking.slots.filter(inHours).map((time) => {
    const past = date < now.date || (date === now.date && toMinutes(time) <= now.minutes + 30);
    const free = (settings.booking.maxTablesPerSlot || 40) - (usage[time] || 0);
    return { time, free: Math.max(0, free), available: !past && free > 0 };
  });
}

router.get(
  '/reservations/availability',
  ah(async (req, res) => {
    const date = str(req.query.date, 10);
    if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) throw httpError(400, 'Invalid date');
    const settings = await Settings.get();
    const hours = hoursFor(settings, date);
    res.json({ date, closed: hours.closed, slots: bookableSlots(settings, date, await slotUsage(date)) });
  })
);

router.post(
  '/reservations',
  formLimiter,
  ah(async (req, res) => {
    const b = req.body || {};
    if (!b.privacy) throw httpError(400, 'Privacy consent required');
    const settings = await Settings.get();
    if (!settings.booking.enabled) throw httpError(403, 'Online booking is disabled');

    const date = str(b.date, 10);
    const time = str(b.time, 5);
    const guests = Number(b.guests);
    if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) throw httpError(400, 'Invalid date');
    if (!Number.isInteger(guests) || guests < 1 || guests > 200) throw httpError(400, 'Invalid number of guests');
    if (!str(b.name)) throw httpError(400, 'Name required');
    if (!str(b.email) && !str(b.phone)) throw httpError(400, 'Email or phone required');

    const slot = bookableSlots(settings, date, await slotUsage(date)).find((s) => s.time === time);
    if (!slot?.available) throw httpError(409, 'This time is not available');
    // Large groups always go through personal confirmation, even if seats are short.

    const reservation = await Reservation.create({
      date,
      time,
      guests,
      name: str(b.name, 120),
      phone: str(b.phone, 40),
      email: str(b.email, 160),
      occasion: str(b.occasion, 80),
      notes: str(b.notes, 1000),
      language: SITE_LANGUAGES.includes(b.language) ? b.language : 'de',
      source: 'website',
    });
    reservationMail(reservation, 'received');
    sendMail({
      to: notifyTo(settings),
      replyTo: reservation.email,
      subject: `Neue Reservierung: ${reservation.name}, ${guests} Pers., ${date} ${time}`,
      text: `${reservation.name}\n${reservation.phone}\n${reservation.email}\n${reservation.occasion}\n${reservation.notes}`,
    });
    res.status(201).json({ id: reservation._id, status: reservation.status, group: guests >= settings.booking.groupThreshold });
  })
);

// ---------- Celebrations & catering requests ----------
// Saved like a reservation (kind 'event' or 'catering') so the team sees them in the admin; always confirmed personally.
router.post(
  '/events',
  formLimiter,
  ah(async (req, res) => {
    const b = req.body || {};
    if (!b.privacy) throw httpError(400, 'Privacy consent required');
    const kind = b.kind === 'catering' ? 'catering' : 'event';
    const date = str(b.date, 10);
    const time = str(b.time, 5) || '12:00';
    const guests = Number(b.guests);
    if (!/^\d{4}-\d{2}-\d{2}$/.test(date) || date < berlinNow().date) throw httpError(400, 'Invalid date');
    if (!/^\d{2}:\d{2}$/.test(time)) throw httpError(400, 'Invalid time');
    if (!Number.isInteger(guests) || guests < 1 || guests > 500) throw httpError(400, 'Invalid number of guests');
    if (!str(b.name)) throw httpError(400, 'Name required');
    if (!str(b.email) && !str(b.phone)) throw httpError(400, 'Email or phone required');

    const details = [
      kind === 'catering' ? `Catering${str(b.place, 200) ? ` · Ort: ${str(b.place, 200)}` : ''}` : `Raum: ${str(b.room, 80) || 'egal'}`,
      str(b.food, 80) && `Essen: ${str(b.food, 80)}`,
      str(b.notes, 800),
    ].filter(Boolean);
    const reservation = await Reservation.create({
      date,
      time,
      guests,
      name: str(b.name, 120),
      phone: str(b.phone, 40),
      email: str(b.email, 160),
      occasion: str(b.occasion, 80) || (kind === 'catering' ? 'Catering' : 'Feier'),
      notes: details.join('\n').slice(0, 1000),
      language: SITE_LANGUAGES.includes(b.language) ? b.language : 'de',
      source: 'website',
      kind,
    });
    const settings = await Settings.get();
    reservationMail(reservation, 'received');
    sendMail({
      to: notifyTo(settings),
      replyTo: reservation.email,
      subject: `Neue ${kind === 'catering' ? 'Catering' : 'Feier'}-Anfrage: ${reservation.name}, ${guests} Pers., ${date}`,
      text: `${reservation.occasion}\n${reservation.name}\n${reservation.phone}\n${reservation.email}\n${date} ${time} · ${guests} Personen\n\n${reservation.notes}`,
    });
    res.status(201).json({ id: reservation._id });
  })
);

// ---------- Contact form ----------
// Messages are not stored; they go by email to the restaurant (reply goes straight to the guest).
router.post(
  '/contact',
  formLimiter,
  ah(async (req, res) => {
    const b = req.body || {};
    // Hidden field that only bots fill in
    if (str(b.website)) return res.status(201).json({ ok: true });
    if (!b.privacy) throw httpError(400, 'Privacy consent required');
    const name = str(b.name, 120);
    const email = str(b.email, 160);
    const message = str(b.message, 2000);
    if (!name) throw httpError(400, 'Name required');
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) throw httpError(400, 'Valid email required');
    if (message.length < 5) throw httpError(400, 'Please write a message');
    const settings = await Settings.get();
    await sendMail({
      to: notifyTo(settings),
      replyTo: email,
      subject: `Kontaktformular: ${str(b.subject, 80) || 'Nachricht'} – ${name}`,
      text: `${name} <${email}>\n\n${message}`,
    });
    res.status(201).json({ ok: true });
  })
);

// ---------- Orders ----------
router.post(
  '/orders',
  formLimiter,
  ah(async (req, res) => {
    const b = req.body || {};
    const settings = await Settings.get();
    if (!settings.ordering.enabled) throw httpError(403, 'Online ordering is disabled');
    const status = openStatus(settings);
    if (!status.openNow || status.nowMinutes > status.orderUntilMinutes) throw httpError(409, 'Ordering is closed right now');

    const mode = b.mode === 'delivery' && settings.ordering.delivery ? 'delivery' : 'pickup';
    const lines = Array.isArray(b.items) ? b.items.slice(0, 50) : [];
    const dishes = await Dish.find({ _id: { $in: lines.map((l) => l.dish) }, visible: true, available: true });
    const items = lines
      .map((l) => {
        const dish = dishes.find((d) => d._id.equals(l.dish));
        const quantity = Math.min(50, Math.max(1, Number(l.quantity) || 0));
        // portion 'senior' uses the smaller Seniorenportion when the dish has one
        const senior = l.portion === 'senior' && typeof dish?.seniorPrice === 'number';
        return (
          dish && {
            dish: dish._id,
            name: senior ? `${dish.name.de} (Seniorenportion${dish.seniorNote ? `, ${dish.seniorNote}` : ''})` : dish.name.de,
            price: senior ? dish.seniorPrice : dish.price,
            quantity,
          }
        );
      })
      .filter(Boolean);
    if (!items.length) throw httpError(400, 'Your order is empty');

    const subtotal = Math.round(items.reduce((s, i) => s + i.price * i.quantity, 0) * 100) / 100;
    if (mode === 'delivery' && subtotal < settings.ordering.minDeliveryOrder) {
      throw httpError(400, `Minimum order for delivery is ${settings.ordering.minDeliveryOrder} €`);
    }
    const deliveryFee = mode === 'delivery' ? settings.ordering.deliveryFee : 0;
    const c = b.customer || {};
    if (!str(c.name) || !str(c.phone)) throw httpError(400, 'Name and phone required');
    if (mode === 'delivery' && !str(c.address)) throw httpError(400, 'Address required for delivery');

    // With Stripe connected every online order is paid in advance; the restaurant only hears about it once it is paid.
    const online = paymentsEnabled();
    const order = await Order.create({
      items,
      mode,
      customer: { name: str(c.name, 120), phone: str(c.phone, 40), email: str(c.email, 160), address: str(c.address, 300) },
      time: str(b.time, 10) || 'asap',
      notes: str(b.notes, 500),
      language: SITE_LANGUAGES.includes(b.language) ? b.language : 'de',
      payment: online ? 'online' : 'cash',
      paymentStatus: online ? 'pending' : 'none',
      status: online ? 'awaiting_payment' : 'new',
      subtotal,
      deliveryFee,
      total: Math.round((subtotal + deliveryFee) * 100) / 100,
    });
    if (online) {
      const origin = /^https?:\/\/[^/]+$/.test(req.get('origin') || '') ? req.get('origin') : config.clientUrl;
      try {
        const checkoutUrl = await createCheckout(order, origin);
        return res.status(201).json({ checkoutUrl });
      } catch (err) {
        await Order.deleteOne({ _id: order._id });
        console.error('Stripe checkout failed:', err.message);
        throw httpError(502, 'Online payment is not available right now. Please call us.');
      }
    }
    orderMails(order, notifyTo(settings));
    res.status(201).json({ number: order.number, total: order.total, mode: order.mode });
  })
);

// The guest comes back from the payment page: confirm the payment with Stripe (the webhook may not have arrived yet).
router.get(
  '/orders/checkout/:sessionId',
  ah(async (req, res) => {
    if (!stripe) throw httpError(404, 'Not found');
    const session = await stripe.checkout.sessions.retrieve(String(req.params.sessionId).slice(0, 200)).catch(() => null);
    if (!session?.metadata?.orderId) throw httpError(404, 'Order not found');
    await markPaid(session);
    const order = await Order.findById(session.metadata.orderId).lean();
    if (!order) throw httpError(404, 'Order not found');
    res.json({ number: order.number, total: order.total, mode: order.mode, paid: order.paymentStatus === 'paid' });
  })
);

// ---------- Gallery ----------
router.get(
  '/gallery',
  ah(async (req, res) => {
    const photos = await Photo.find({ status: 'published' }).sort({ position: 1, createdAt: -1 }).limit(200).lean();
    res.json(photos);
  })
);

router.post(
  '/gallery',
  uploadLimiter,
  imageUpload.array('photos', 10),
  ah(async (req, res) => {
    if (!req.files?.length) throw httpError(400, 'No photos uploaded');
    if (req.body.rights !== 'true') throw httpError(400, 'Please confirm the photo rights');
    const photos = await Photo.insertMany(
      req.files.map((f) => ({
        url: fileUrl(f),
        author: str(req.body.author, 80),
        caption: str(req.body.caption, 200),
        category: 'guests',
        source: 'guest',
        rightsConfirmed: true,
        status: 'pending',
      }))
    );
    res.status(201).json({ count: photos.length });
  })
);

// ---------- Guest reviews ----------
router.get(
  '/reviews',
  ah(async (req, res) => {
    const [reviews, [stats]] = await Promise.all([
      Review.find({ status: 'published' }).sort('-createdAt').limit(30).select('name rating text reply createdAt').lean(),
      Review.aggregate([{ $match: { status: 'published' } }, { $group: { _id: null, average: { $avg: '$rating' }, count: { $sum: 1 } } }]),
    ]);
    res.json({ average: stats ? Math.round(stats.average * 10) / 10 : null, count: stats?.count || 0, reviews });
  })
);

router.post(
  '/reviews',
  formLimiter,
  ah(async (req, res) => {
    const b = req.body || {};
    // Hidden field that only bots fill in
    if (str(b.website)) return res.status(201).json({ ok: true });
    const rating = Number(b.rating);
    if (!Number.isInteger(rating) || rating < 1 || rating > 5) throw httpError(400, 'Please choose 1 to 5 stars');
    const name = str(b.name, 60);
    const text = str(b.text, 1000);
    if (!name) throw httpError(400, 'Name required');
    if (text.length < 10) throw httpError(400, 'Please write a few words');
    const review = await Review.create({
      name,
      rating,
      text,
      language: SITE_LANGUAGES.includes(b.language) ? b.language : 'de',
    });
    const settings = await Settings.get();
    sendMail({
      to: notifyTo(settings),
      subject: `Neue Bewertung: ${'★'.repeat(rating)} von ${name}`,
      text: `${text}\n\nFreigeben im Admin unter „Reviews“.`,
    });
    res.status(201).json({ id: review._id });
  })
);

export default router;
