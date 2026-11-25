import { config } from '../config.js';

const DEEPL_TARGET = { en: 'EN-GB', mk: 'MK' };

async function deepl(text, target) {
  const host = config.deeplKey.endsWith(':fx') ? 'api-free.deepl.com' : 'api.deepl.com';
  const res = await fetch(`https://${host}/v2/translate`, {
    method: 'POST',
    headers: {
      Authorization: `DeepL-Auth-Key ${config.deeplKey}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ text: [text], source_lang: 'DE', target_lang: DEEPL_TARGET[target] }),
  });
  if (!res.ok) throw new Error(`DeepL ${res.status}`);
  const data = await res.json();
  return data.translations[0].text;
}

/**
 * Fills empty EN/MK fields of an i18n text from the German original.
 * Serbian, Croatian and Bosnian are left as written by the owners; empty ones fall back to Serbian, then German.
 * Machine translations are marked as "unchecked" so the admin can review them.
 * Without a DeepL key the German text is copied and also marked unchecked.
 */
export async function autoTranslate(value, { lock = false } = {}) {
  if (!value || !value.de) return value;
  const out = { de: value.de, en: value.en || '', mk: value.mk || '', sr: value.sr || '', hr: value.hr || '', bs: value.bs || '', unchecked: [...(value.unchecked || [])] };
  for (const lang of ['en', 'mk']) {
    if (out[lang]) continue;
    if (lock) {
      out[lang] = value.de;
      continue;
    }
    try {
      out[lang] = config.deeplKey ? await deepl(value.de, lang) : value.de;
    } catch (err) {
      console.warn('Translation failed:', err.message);
      out[lang] = value.de;
    }
    if (!out.unchecked.includes(lang)) out.unchecked.push(lang);
  }
  return out;
}

// Translates every i18n field (objects with a "de" key) found in a plain object, recursively.
export async function translateDeep(obj) {
  if (Array.isArray(obj)) return Promise.all(obj.map(translateDeep));
  if (!obj || typeof obj !== 'object') return obj;
  if (typeof obj.de === 'string') return autoTranslate(obj);
  const out = {};
  for (const [k, v] of Object.entries(obj)) out[k] = await translateDeep(v);
  return out;
}
