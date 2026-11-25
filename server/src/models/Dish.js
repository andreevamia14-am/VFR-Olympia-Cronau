import mongoose from 'mongoose';
import { I18nText } from './i18n.js';

const dishSchema = new mongoose.Schema(
  {
    category: { type: mongoose.Schema.Types.ObjectId, ref: 'Category', required: true },
    name: { type: I18nText, required: true },
    description: { type: I18nText, default: () => ({}) },
    // Names like "Currywurst" can be locked so they are never translated
    lockName: { type: Boolean, default: false },
    price: { type: Number, required: true, min: 0 },
    // Number on the printed menu (e.g. "43") and allergen / additive codes (e.g. "A,C,4")
    number: { type: String, default: '', trim: true },
    allergens: { type: String, default: '', trim: true },
    vegetarian: { type: Boolean, default: false },
    image: { type: String, default: '' },
    // visible = on the menu at all; available = false means "sold out today"
    visible: { type: Boolean, default: true },
    available: { type: Boolean, default: true },
    position: { type: Number, default: 0 },
  },
  { timestamps: true }
);

export default mongoose.model('Dish', dishSchema);
