import mongoose from 'mongoose';
import { I18nText } from './i18n.js';

const categorySchema = new mongoose.Schema(
  {
    slug: { type: String, required: true, unique: true, trim: true },
    name: { type: I18nText, required: true },
    description: { type: I18nText, default: () => ({}) },
    position: { type: Number, default: 0 },
    // Shown on the online ordering page (drinks usually are not)
    orderable: { type: Boolean, default: true },
  },
  { timestamps: true }
);

export default mongoose.model('Category', categorySchema);
