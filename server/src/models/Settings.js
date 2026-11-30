import mongoose from 'mongoose';
import { I18nText } from './i18n.js';

const t = { type: I18nText, default: () => ({}) };

const hoursSchema = new mongoose.Schema(
  {
    day: { type: Number, min: 0, max: 6 }, // 0 = Sunday
    closed: { type: Boolean, default: false },
    open: { type: String, default: '11:30' },
    close: { type: String, default: '22:00' },
    // Optional break in the middle of the day (e.g. Sunday 14:30 – 16:30); empty = no break
    breakFrom: { type: String, default: '' },
    breakTo: { type: String, default: '' },
  },
  { _id: false }
);

const specialDaySchema = new mongoose.Schema({
  from: String, // YYYY-MM-DD
  to: String,
  closed: { type: Boolean, default: true },
  note: t,
});

const lunchItemSchema = new mongoose.Schema(
  { day: { type: Number, min: 1, max: 5 }, dish: t, price: Number },
  { _id: false }
);

const reviewSchema = new mongoose.Schema(
  { author: String, rating: Number, text: t, when: t },
  { _id: false }
);

// Singleton document with all editable website content and settings.
const settingsSchema = new mongoose.Schema(
  {
    key: { type: String, default: 'site', unique: true },
    foundedYear: Number,
    contact: {
      street: String,
      zip: String,
      city: { type: String, default: 'Kronau' },
      phone: String,
      whatsapp: String,
      email: String,
      transit: t,
      mapsUrl: String,
    },
    social: { instagram: String, facebook: String },
    google: { rating: Number, reviewCount: Number, url: String, writeReviewUrl: String },
    reviews: [reviewSchema],
    hours: [hoursSchema],
    specialDays: [specialDaySchema],
    notice: { enabled: { type: Boolean, default: false }, text: t },
    lunch: {
      week: Number,
      from: { type: String, default: '11:30' },
      to: { type: String, default: '14:30' },
      items: [lunchItemSchema],
    },
    content: {
      hero: { eyebrow: t, title: t, text: t, image: String, visible: { type: Boolean, default: true } },
      welcome: { eyebrow: t, title: t, text: t, cardImages: [String], visible: { type: Boolean, default: true } },
      seasonal: { eyebrow: t, title: t, text: t, image: String, visible: { type: Boolean, default: true } },
      events: { eyebrow: t, title: t, text: t, image: String, visible: { type: Boolean, default: true } },
      // Photo on the table reservation page
      reserve: { image: String },
    },
    booking: {
      enabled: { type: Boolean, default: true },
      slots: {
        type: [String],
        default: ['12:00', '12:30', '13:00', '17:30', '18:00', '18:30', '19:00', '19:30', '20:00', '20:30'],
      },
      maxGuestsPerSlot: { type: Number, default: 24 },
      // Capacity per time slot counted in tables (= table bookings); celebration and catering requests do not count
      maxTablesPerSlot: { type: Number, default: 40 },
      groupThreshold: { type: Number, default: 12 },
      notifyEmail: String,
    },
    ordering: {
      enabled: { type: Boolean, default: true },
      // The restaurant only offers pickup for now; delivery can be switched on in the admin.
      delivery: { type: Boolean, default: false },
      pickupMinutes: { type: Number, default: 20 },
      deliveryMinutes: { type: Number, default: 45 },
      minDeliveryOrder: { type: Number, default: 20 },
      deliveryFee: { type: Number, default: 2.5 },
      lastOrderBeforeClose: { type: Number, default: 30 },
    },
    menuPdf: { type: String, default: '' },
    // Pages of the printed menu as images ("Digitale Speisekarte" on the menu page)
    menuPages: { type: [String], default: [] },
  },
  { timestamps: true }
);

settingsSchema.statics.get = async function () {
  return (await this.findOne({ key: 'site' })) || this.create({ key: 'site' });
};

export default mongoose.model('Settings', settingsSchema);
