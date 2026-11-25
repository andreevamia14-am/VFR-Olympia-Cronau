import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { api } from './api.js';

const SiteContext = createContext(null);

// Loads the editable website content once and shares it with all pages.
export function SiteProvider({ children }) {
  const [site, setSite] = useState(null);
  const [error, setError] = useState(null);

  const reload = useCallback(() => {
    api.get('/site').then(setSite).catch(setError);
  }, []);

  useEffect(reload, [reload]);

  return <SiteContext.Provider value={{ site, error, reload }}>{children}</SiteContext.Provider>;
}

export const useSite = () => useContext(SiteContext);

export function useMenu() {
  const [menu, setMenu] = useState(null);
  useEffect(() => {
    api.get('/menu').then(setMenu).catch(() => setMenu([]));
  }, []);
  return menu;
}

export const telHref = (phone) => `tel:${String(phone || '').replace(/[^\d+]/g, '')}`;

// wa.me wants the number in international form without "+" or leading zeros; German numbers like 0151… become 49151….
export function whatsappHref(number, text = '') {
  let digits = String(number || '').replace(/[^\d+]/g, '');
  if (digits.startsWith('+')) digits = digits.slice(1);
  else if (digits.startsWith('00')) digits = digits.slice(2);
  else if (digits.startsWith('0')) digits = `49${digits.slice(1)}`;
  if (!digits) return '';
  return `https://wa.me/${digits.replace(/\D/g, '')}${text ? `?text=${encodeURIComponent(text)}` : ''}`;
}

export function todayIso(d = new Date()) {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}
