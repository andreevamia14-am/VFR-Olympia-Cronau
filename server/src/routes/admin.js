import { Router } from 'express';
import Settings from '../models/Settings.js';
import Category from '../models/Category.js';
import Dish from '../models/Dish.js';
import Reservation from '../models/Reservation.js';
import Order from '../models/Order.js';
import Photo from '../models/Photo.js';
import Review from '../models/Review.js';
import User from '../models/User.js';
import { ah, httpError } from '../middleware/errors.js';
import { requireAuth, requireRole } from '../middleware/auth.js';
import { autoTranslate, translateDeep } from '../lib/translate.js';
import { berlinNow } from '../lib/hours.js';
import { imageUpload, pdfUpload, fileUrl, removeUpload } from '../lib/upload.js';
import { orderStatusMail, reservationMail } from '../lib/mailer.js';
import { refund } from '../lib/payments.js';

// Orders still at the payment page, or whose payment was abandoned, never reach the kitchen.
const PLACED = { paymentStatus: { $nin: ['pending', 'expired'] } };

const router = Router();
router.use(requireAuth);

const managers = requireRole('owner', 'admin');

function pick(obj, keys) {
  return Object.fromEntries(keys.filter((k) => obj?.[k] !== undefined).map((k) => [k, obj[k]]));
}

// ---------- Dashboard ----------
router.get(
  '/stats',
  ah(async (req, res) => {
    const today = berlinNow().date;
    const [reservations, pendingPhotos, ordersToday, newReservations, settings, pendingReviews] = await Promise.all([
      Reservation.find({ date: today, status: { $in: ['new', 'confirmed'] } }).sort('time').lean(),
      Photo.find({ status: 'pending' }).sort('-createdAt').lean(),
      Order.countDocuments({ ...PLACED, createdAt: { $gte: new Date(`${today}T00:00:00`) } }),
      Reservation.countDocuments({ status: 'new', date: { $gte: today } }),
      Settings.get(),
      Review.countDocuments({ status: 'pending' }),
    ]);
    res.json({
      today,
      reservations,
      guestsToday: reservations.reduce((s, r) => s + r.guests, 0),
      waitingToday: reservations.filter((r) => r.status === 'new').length,
      newReservations,
      pendingPhotos,
      pendingReviews,
      ordersToday,
      google: settings.google,
      lastChange: settings.updatedAt,
    });
  })
);

// ---------- Settings & page content ----------
const SETTINGS_KEYS = [
  'foundedYear', 'contact', 'social', 'google', 'reviews', 'hours', 'specialDays',
  'notice', 'lunch', 'content', 'booking', 'ordering', 'menuPages',
];

router.get('/settings', managers, ah(async (req, res) => res.json(await Settings.get())));

router.put(
  '/settings',
  managers,
  ah(async (req, res) => {
    const settings = await Settings.get();
    const update = await translateDeep(pick(req.body, SETTINGS_KEYS));
    settings.set(update);
    await settings.save();
    res.json(settings);
  })
);

router.post(
  '/settings/menu-pdf',
  managers,
  pdfUpload.single('file'),
  ah(async (req, res) => {
    if (!req.file) throw httpError(400, 'No file');
    const settings = await Settings.get();
    await removeUpload(settings.menuPdf);
    settings.menuPdf = fileUrl(req.file);
    await settings.save();
    res.json({ menuPdf: settings.menuPdf });
  })
);

// ---------- Menu ----------
router.get(
  '/menu',
  managers,
  ah(async (req, res) => {
    const [categories, dishes] = await Promise.all([
      Category.find().sort('position').lean(),
      Dish.find().sort('position').lean(),
    ]);
    res.json(categories.map((c) => ({ ...c, dishes: dishes.filter((d) => d.category.equals(c._id)) })));
  })
);

router.post(
  '/categories',
  managers,
  ah(async (req, res) => {
    const b = req.body || {};
    const count = await Category.countDocuments();
    const name = await autoTranslate(b.name);
    const slug = (b.slug || name?.de || '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || `cat-${count + 1}`;
    res.status(201).json(
      await Category.create({ slug, name, description: await autoTranslate(b.description), position: count, orderable: b.orderable ?? true })
    );
  })
);

router.put(
  '/categories/:id',
  managers,
  ah(async (req, res) => {
    const b = pick(req.body, ['name', 'description', 'orderable', 'position']);
    if (b.name) b.name = await autoTranslate(b.name);
    if (b.description) b.description = await autoTranslate(b.description);
    const cat = await Category.findByIdAndUpdate(req.params.id, b, { new: true, runValidators: true });
    if (!cat) throw httpError(404, 'Not found');
    res.json(cat);
  })
);

router.delete(
  '/categories/:id',
  managers,
  ah(async (req, res) => {
    if (await Dish.exists({ category: req.params.id })) throw httpError(409, 'Category still has dishes');
    await Category.findByIdAndDelete(req.params.id);
    res.json({ ok: true });
  })
);

router.post(
  '/categories/reorder',
  managers,
  ah(async (req, res) => {
    const ids = Array.isArray(req.body.ids) ? req.body.ids : [];
    await Promise.all(ids.map((id, i) => Category.updateOne({ _id: id }, { position: i })));
    res.json({ ok: true });
  })
);

const DISH_KEYS = ['category', 'name', 'description', 'lockName', 'price', 'seniorPrice', 'seniorNote', 'normalNote', 'number', 'allergens', 'vegetarian', 'image', 'visible', 'available', 'position'];

async function prepareDish(body) {
  const b = pick(body, DISH_KEYS);
  if (b.name) b.name = await autoTranslate(b.name, { lock: body.lockName });
  if (b.description) b.description = await autoTranslate(b.description);
  return b;
}

router.post(
  '/dishes',
  managers,
  ah(async (req, res) => {
    const b = await prepareDish(req.body);
    b.position = await Dish.countDocuments({ category: b.category });
    res.status(201).json(await Dish.create(b));
  })
);

router.put(
  '/dishes/:id',
  managers,
  ah(async (req, res) => {
    const dish = await Dish.findByIdAndUpdate(req.params.id, await prepareDish(req.body), { new: true, runValidators: true });
    if (!dish) throw httpError(404, 'Not found');
    res.json(dish);
  })
);

router.delete(
  '/dishes/:id',
  managers,
  ah(async (req, res) => {
    const dish = await Dish.findByIdAndDelete(req.params.id);
    if (dish) await removeUpload(dish.image);
    res.json({ ok: true });
  })
);

router.post(
  '/dishes/reorder',
  managers,
  ah(async (req, res) => {
    const ids = Array.isArray(req.body.ids) ? req.body.ids : [];
    await Promise.all(ids.map((id, i) => Dish.updateOne({ _id: id }, { position: i })));
    res.json({ ok: true });
  })
);

router.post(
  '/upload',
  managers,
  imageUpload.single('file'),
  ah(async (req, res) => {
    if (!req.file) throw httpError(400, 'No file');
    res.status(201).json({ url: fileUrl(req.file) });
  })
);

// ---------- Guest reviews ----------
router.get(
  '/reviews',
  managers,
  ah(async (req, res) => res.json(await Review.find().sort('-createdAt').limit(500).lean()))
);

router.patch(
  '/reviews/:id',
  managers,
  ah(async (req, res) => {
    const review = await Review.findByIdAndUpdate(req.params.id, pick(req.body, ['status', 'reply']), { new: true, runValidators: true });
    if (!review) throw httpError(404, 'Not found');
    res.json(review);
  })
);

router.delete(
  '/reviews/:id',
  managers,
  ah(async (req, res) => {
    await Review.findByIdAndDelete(req.params.id);
    res.json({ ok: true });
  })
);

// ---------- Reservations (staff allowed) ----------
router.get(
  '/reservations',
  ah(async (req, res) => {
    const from = req.query.from || berlinNow().date;
    const to = req.query.to || from;
    res.json(await Reservation.find({ date: { $gte: from, $lte: to } }).sort({ date: 1, time: 1 }).lean());
  })
);

router.get(
  '/reservations/summary',
  ah(async (req, res) => {
    const from = req.query.from;
    const to = req.query.to;
    const rows = await Reservation.aggregate([
      { $match: { date: { $gte: from, $lte: to }, status: { $in: ['new', 'confirmed'] } } },
      { $group: { _id: '$date', bookings: { $sum: 1 }, guests: { $sum: '$guests' } } },
    ]);
    res.json(rows);
  })
);

router.post(
  '/reservations',
  ah(async (req, res) => {
    const b = pick(req.body, ['date', 'time', 'guests', 'name', 'phone', 'email', 'occasion', 'notes', 'language']);
    res.status(201).json(await Reservation.create({ ...b, source: 'phone', status: 'confirmed' }));
  })
);

router.patch(
  '/reservations/:id',
  ah(async (req, res) => {
    const b = pick(req.body, ['status', 'date', 'time', 'guests', 'notes', 'occasion']);
    const before = await Reservation.findById(req.params.id);
    if (!before) throw httpError(404, 'Not found');
    const old = { status: before.status, date: before.date, time: before.time, guests: before.guests };
    before.set(b);
    await before.save();
    // The guest is emailed about every change that matters to them (no email address: nothing is sent).
    const statusChanged = before.status !== old.status && ['confirmed', 'declined', 'cancelled'].includes(before.status);
    const detailsChanged = ['date', 'time', 'guests'].some((k) => String(before[k]) !== String(old[k]));
    if (statusChanged) reservationMail(before, before.status);
    else if (detailsChanged && ['new', 'confirmed'].includes(before.status)) reservationMail(before, 'changed');
    res.json(before);
  })
);

router.delete(
  '/reservations/:id',
  managers,
  ah(async (req, res) => {
    await Reservation.findByIdAndDelete(req.params.id);
    res.json({ ok: true });
  })
);

// ---------- Orders (staff allowed) ----------
router.get(
  '/orders',
  ah(async (req, res) => {
    const filter = req.query.status ? { ...PLACED, status: req.query.status } : PLACED;
    res.json(await Order.find(filter).sort('-createdAt').limit(200).lean());
  })
);

router.patch(
  '/orders/:id',
  ah(async (req, res) => {
    const before = await Order.findById(req.params.id);
    if (!before) throw httpError(404, 'Not found');
    const update = pick(req.body, ['status']);
    // Cancelling an order that was paid online gives the guest their money back.
    if (update.status === 'cancelled' && before.status !== 'cancelled' && before.paymentStatus === 'paid') {
      try {
        if (await refund(before)) update.paymentStatus = 'refunded';
      } catch (err) {
        console.error('Stripe refund failed:', err.message);
        throw httpError(502, 'The refund through Stripe failed. Please refund the payment in the Stripe dashboard.');
      }
    }
    const order = await Order.findByIdAndUpdate(req.params.id, update, { new: true, runValidators: true });
    // The guest hears when the order is ready or cancelled.
    if (order.status !== before.status && ['ready', 'cancelled'].includes(order.status)) orderStatusMail(order);
    res.json(order);
  })
);

// ---------- Gallery ----------
router.get(
  '/gallery',
  managers,
  ah(async (req, res) => {
    const filter = req.query.status ? { status: req.query.status } : { status: { $ne: 'rejected' } };
    res.json(await Photo.find(filter).sort({ position: 1, createdAt: -1 }).lean());
  })
);

router.post(
  '/gallery',
  managers,
  imageUpload.array('photos', 10),
  ah(async (req, res) => {
    if (!req.files?.length) throw httpError(400, 'No photos uploaded');
    const category = ['food', 'rooms', 'parties', 'guests'].includes(req.body.category) ? req.body.category : 'food';
    const photos = await Photo.insertMany(
      req.files.map((f) => ({
        url: fileUrl(f),
        caption: req.body.caption || '',
        category,
        source: 'admin',
        rightsConfirmed: true,
        status: 'published',
      }))
    );
    res.status(201).json(photos);
  })
);

router.patch(
  '/gallery/:id',
  managers,
  ah(async (req, res) => {
    const photo = await Photo.findByIdAndUpdate(req.params.id, pick(req.body, ['status', 'caption', 'category', 'position']), {
      new: true,
      runValidators: true,
    });
    if (!photo) throw httpError(404, 'Not found');
    res.json(photo);
  })
);

router.delete(
  '/gallery/:id',
  managers,
  ah(async (req, res) => {
    const photo = await Photo.findByIdAndDelete(req.params.id);
    if (photo) await removeUpload(photo.url);
    res.json({ ok: true });
  })
);

// ---------- Team ----------
router.get('/users', managers, ah(async (req, res) => res.json(await User.find().sort('createdAt'))));

router.post(
  '/users',
  managers,
  ah(async (req, res) => {
    const { name, email, password, role } = req.body || {};
    if (String(password || '').length < 10) throw httpError(400, 'Password must have at least 10 characters');
    if (role === 'admin' && req.user.role !== 'admin') throw httpError(403, 'Only an administrator can add administrators');
    const user = await User.create({
      name,
      email,
      role: ['owner', 'admin', 'staff'].includes(role) ? role : 'staff',
      passwordHash: await User.hashPassword(password),
    });
    res.status(201).json(user);
  })
);

router.delete(
  '/users/:id',
  managers,
  ah(async (req, res) => {
    if (req.params.id === req.user.id) throw httpError(400, 'You cannot remove yourself');
    await User.findByIdAndDelete(req.params.id);
    res.json({ ok: true });
  })
);

export default router;
