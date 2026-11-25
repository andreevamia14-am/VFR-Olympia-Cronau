import { useEffect, useState } from 'react';
import { useI18n } from '../i18n/I18nProvider.jsx';
import { storage } from '../lib/storage.js';

export const getConsent = () => storage.get('consent');

export function setConsent(value) {
  storage.set('consent', value);
  window.dispatchEvent(new Event('consent-changed'));
}

export function useConsent() {
  const [consent, setState] = useState(getConsent);
  useEffect(() => {
    const update = () => setState(getConsent());
    window.addEventListener('consent-changed', update);
    return () => window.removeEventListener('consent-changed', update);
  }, []);
  return consent;
}

// Only external content (Google Maps) needs consent; the site itself sets no tracking cookies.
export default function CookieBar() {
  const { s } = useI18n();
  const consent = useConsent();
  const [open, setOpen] = useState(!consent);

  useEffect(() => {
    const show = () => setOpen(true);
    window.addEventListener('open-cookie-settings', show);
    return () => window.removeEventListener('open-cookie-settings', show);
  }, []);

  if (!open) return null;
  const choose = (v) => {
    setConsent(v);
    setOpen(false);
  };
  return (
    <div className="cookie-bar" role="dialog" aria-live="polite">
      {s.cookie.text}
      <div className="actions">
        <button type="button" className="btn btn-outline btn-sm" onClick={() => choose('necessary')}>
          {s.cookie.decline}
        </button>
        <button type="button" className="btn btn-green btn-sm" onClick={() => choose('maps')}>
          {s.cookie.accept}
        </button>
      </div>
    </div>
  );
}
