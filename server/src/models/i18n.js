import mongoose from 'mongoose';

export const LANGUAGES = ['de', 'en', 'mk', 'sr', 'hr', 'bs'];
// Website languages; an empty Croatian or Bosnian text falls back to Serbian.
export const SITE_LANGUAGES = ['de', 'en', 'mk', 'sr', 'hr', 'bs'];

// A text stored in every website language. German is the original.
export const I18nText = new mongoose.Schema(
  {
    de: { type: String, default: '' },
    en: { type: String, default: '' },
    mk: { type: String, default: '' },
    // Serbian (Latin script), Croatian and Bosnian. Not machine-translated.
    sr: { type: String, default: '' },
    hr: { type: String, default: '' },
    bs: { type: String, default: '' },
    // Languages that were machine-translated and not yet checked by a person
    unchecked: { type: [String], default: [] },
  },
  { _id: false }
);
