import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { strings } from './strings.js';
import { storage } from '../lib/storage.js';

// Serbian, Croatian and Bosnian texts still exist in strings.js and can be switched on here again.
export const LANGS = ['de', 'en', 'mk'];
export const LANG_NAMES = { de: 'Deutsch', en: 'English', mk: 'Македонски', sr: 'Srpski', hr: 'Hrvatski', bs: 'Bosanski' };
const LOCALES = { de: 'de-DE', en: 'en-GB', mk: 'mk-MK', sr: 'sr-Latn-RS', hr: 'hr-HR', bs: 'bs-Latn-BA' };
// An empty Croatian or Bosnian database text falls back to the Serbian one.
const CONTENT_LANG = { hr: 'sr', bs: 'sr' };

const I18nContext = createContext(null);

function initialLang() {
  const fromUrl = new URLSearchParams(window.location.search).get('lang');
  if (LANGS.includes(fromUrl)) return fromUrl;
  const saved = storage.get('lang');
  if (LANGS.includes(saved)) return saved;
  // German unless the visitor picks another language (the owners want the site to open in German).
  return 'de';
}

export function I18nProvider({ children }) {
  const [lang, setLangState] = useState(initialLang);

  useEffect(() => {
    document.documentElement.lang = lang;
  }, [lang]);

  const setLang = useCallback((l) => {
    storage.set('lang', l);
    setLangState(l);
  }, []);

  const value = useMemo(() => {
    const locale = LOCALES[lang];
    // Browsers often lack Macedonian and Bosnian number formats; all four Balkan languages write prices like German (4,60 €).
    const numberLocale = ['mk', 'sr', 'hr', 'bs'].includes(lang) ? 'de-DE' : locale;
    const money = new Intl.NumberFormat(numberLocale, { style: 'currency', currency: 'EUR' });
    const months = strings[lang].months;
    const monthFormat = new Intl.DateTimeFormat(locale, { month: 'long', year: 'numeric' });
    return {
      lang,
      setLang,
      s: strings[lang],
      // Picks the current language from a database text { de, en, mk, sr, hr, bs }, falling back to Serbian (hr, bs), then German.
      tx: (v) => (v && typeof v === 'object' ? v[lang] || v[CONTENT_LANG[lang]] || v.de || '' : v || ''),
      price: (n) => (typeof n === 'number' ? money.format(n) : ''),
      num: (n) => (typeof n === 'number' ? n.toLocaleString(numberLocale) : ''),
      // "November 2026"; own month names where the browser may not know the language.
      monthYear: (d) => (months ? `${months[d.getMonth()]} ${d.getFullYear()}${lang === 'mk' ? '' : '.'}` : monthFormat.format(d)),
      // Time display: English uses 12-hour clock as in the design.
      time: (hhmm) => {
        if (lang !== 'en' || !hhmm) return hhmm;
        const [h, m] = hhmm.split(':').map(Number);
        const hh = h % 12 || 12;
        return `${hh}${m ? `:${String(m).padStart(2, '0')}` : ''} ${h < 12 || h === 24 ? 'am' : 'pm'}`;
      },
      locale,
    };
  }, [lang, setLang]);

  return <I18nContext.Provider value={value}>{children}</I18nContext.Provider>;
}

export const useI18n = () => useContext(I18nContext);
