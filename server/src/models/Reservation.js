import mongoose from 'mongoose';
import { SITE_LANGUAGES } from './i18n.js';

const reservationSchema = new mongoose.Schema(
  {
    date: { type: String, required: true, match: /^\d{4}-\d{2}-\d{2}$/, index: true },
    time: { type: String, required: true, match: /^\d{2}:\d{2}$/ },
    guests: { type: Number, required: true, min: 1, max: 500 },
    name: { type: String, required: true, trim: true, maxlength: 120 },
    phone: { type: String, trim: true, maxlength: 40 },
    email: { type: String, trim: true, lowercase: true, maxlength: 160 },
    occasion: { type: String, trim: true, maxlength: 80 },
    notes: { type: String, trim: true, maxlength: 1000 },
    language: { type: String, enum: SITE_LANGUAGES, default: 'de' },
    source: { type: String, enum: ['website', 'phone'], default: 'website' },
    // 'table' = normal table booking; 'event' = request for a celebration in a function room; 'catering' = food for an event elsewhere
    kind: { type: String, enum: ['table', 'event', 'catering'], default: 'table' },
    status: { type: String, enum: ['new', 'confirmed', 'declined', 'cancelled'], default: 'new' },
  },
  { timestamps: true }
);

export default mongoose.model('Reservation', reservationSchema);
