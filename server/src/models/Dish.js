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
    // Optional smaller "Seniorenportion"; when set, guests choose between senior and normal portion
    seniorPrice: { type: Number, min: 0, default: null },
    // Optional size notes for the two portions, e.g. "125 g" / "250 g" or "2 Stück" / "3 Stück"
    seniorNote: { type: String, default: '', trim: true },
    normalNote: { type: String, default: '', trim: true },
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
