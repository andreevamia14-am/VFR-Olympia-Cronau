import mongoose from 'mongoose';
import { SITE_LANGUAGES } from './i18n.js';

// A review written by a guest on the website. It appears only after the owners publish it.
const reviewSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true, maxlength: 60 },
    rating: { type: Number, required: true, min: 1, max: 5 },
    text: { type: String, required: true, trim: true, maxlength: 1000 },
    language: { type: String, enum: SITE_LANGUAGES, default: 'de' },
    status: { type: String, enum: ['pending', 'published', 'hidden'], default: 'pending', index: true },
    // Optional public answer from the restaurant
    reply: { type: String, trim: true, maxlength: 600, default: '' },
  },
  { timestamps: true }
);

export default mongoose.model('Review', reviewSchema);
