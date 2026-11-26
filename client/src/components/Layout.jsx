import { useEffect, useRef, useState } from 'react';
import { Link, NavLink, Outlet, useLocation } from 'react-router-dom';
import { useI18n, LANGS, LANG_NAMES } from '../i18n/I18nProvider.jsx';
import { useT } from '../i18n/olympia.js';
import { useSite, whatsappHref, telHref } from '../lib/SiteProvider.jsx';
import CookieBar from './CookieBar.jsx';
import { hoursText } from './Contact.jsx';

export const FULL_NAME = 'VfR Clubhaus Olympia';

export function Brand({ light = false }) {
  const t = useT();
  return (
    <Link to="/" className={`brand ${light ? 'light' : ''}`} aria-label={`${FULL_NAME} – Start`}>
      <span className="brand-text">
        <span className="brand-big">Clubhaus Olympia</span>
        <span className="brand-small">{t.brandSub}</span>
      </span>
    </Link>
  );
}

// Language button with a small list (DE / EN / MK).
export function LangSwitch() {
  const { lang, setLang } = useI18n();
  const [open, setOpen] = useState(false);
  const ref = useRef(null);

  // Closes the list on a click outside or Escape.
  useEffect(() => {
    if (!open) return undefined;
    const onClick = (e) => !ref.current?.contains(e.target) && setOpen(false);
    const onKey = (e) => e.key === 'Escape' && setOpen(false);
    document.addEventListener('mousedown', onClick);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('mousedown', onClick);
      document.removeEventListener('keydown', onKey);
    };
  }, [open]);

  return (
    <div className="lang-switch" ref={ref}>
      <button type="button" className="lang-current" aria-haspopup="true" aria-expanded={open} aria-label="Language / Sprache" onClick={() => setOpen((o) => !o)}>
        <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
          <circle cx="12" cy="12" r="9" />
          <path d="M3 12h18M12 3c2.5 2.7 3.7 5.7 3.7 9s-1.2 6.3-3.7 9c-2.5-2.7-3.7-5.7-3.7-9S9.5 5.7 12 3z" />
        </svg>
        {lang.toUpperCase()}
        <svg width="10" height="10" viewBox="0 0 10 10" aria-hidden="true">
          <path d="M1 3l4 4 4-4" fill="none" stroke="currentColor" strokeWidth="1.6" />
        </svg>
      </button>
      {open && (
        <ul className="lang-menu">
          {LANGS.map((l) => (
            <li key={l}>
              <button
                type="button"
                lang={l}
                aria-current={lang === l}
                onClick={() => {
                  setLang(l);
                  setOpen(false);
                }}
              >
                <span className="lang-code">{l.toUpperCase()}</span>
                {LANG_NAMES[l]}
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

function TopBar() {
  const { site } = useSite();
  const t = useT();
  const c = site?.contact;
  return (
    <div className="topbar">
      <div className="container">
        <span>{c ? `${c.street} · ${c.zip} ${c.city}` : ''}</span>
        <span className="topbar-right">
          {c?.phone && <a href={telHref(c.phone)}>{c.phone}</a>}
          <span className="topbar-hours">{t.topHours}</span>
        </span>
      </div>
    </div>
  );
}

function Header() {
  const t = useT();
  const [open, setOpen] = useState(false);
  const location = useLocation();

  useEffect(() => setOpen(false), [location.pathname, location.hash]);

  const links = [
    ['/', t.nav.home],
    ['/speisekarte', t.nav.menu],
    ['/reservieren', t.nav.reserve],
    ['/feiern', t.nav.events],
    ['/galerie', t.nav.gallery],
    ['/bewertungen', t.nav.reviews],
    ['/kontakt', t.nav.contact],
  ];

  return (
    <header className="site-header">
      <TopBar />
      <div className="container header-main">
        <Brand />
        <nav className={`main-nav ${open ? 'open' : ''}`} aria-label="Main">
          <div className="nav-links">
            {links.map(([to, label]) => (
              <NavLink key={to} to={to} end={to === '/'} className="nav-link">
                {label}
              </NavLink>
            ))}
          </div>
          <div className="nav-actions">
            <LangSwitch />
            <Link to="/bestellen" className="btn btn-outline-dark btn-sm">
              {t.nav.order}
            </Link>
            <Link to="/reservieren" className="btn btn-green btn-sm">
              {t.nav.book}
            </Link>
          </div>
        </nav>
        <div className="header-mobile">
          <LangSwitch />
          <button type="button" className="menu-toggle" aria-expanded={open} aria-label="Menu" onClick={() => setOpen((o) => !o)}>
          <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            {open ? <path d="M6 6l12 12M18 6L6 18" /> : <path d="M4 7h16M4 12h16M4 17h16" />}
            </svg>
          </button>
        </div>
      </div>
    </header>
  );
}

export function Footer({ extended = true }) {
  const { s, time } = useI18n();
  const t = useT();
  const { site } = useSite();
  const c = site?.contact || {};
  const byDay = Object.fromEntries((site?.hours || []).map((h) => [h.day, h]));
  return (
    <footer className="site-footer">
      <div className="container">
        {extended && (
          <div className="footer-cta">
            <h2>
              {t.footer.cta[0]}
              <em>{t.footer.cta[1]}</em>
            </h2>
            <div className="footer-cta-actions">
              <Link to="/reservieren" className="btn btn-gold">
                {t.nav.book}
              </Link>
              <Link to="/feiern#anfrage" className="btn btn-ghost">
                {t.footer.plan}
              </Link>
            </div>
          </div>
        )}
        {extended && site && (
          <div className="footer-grid">
            <div>
              <h3 className="footer-name">Clubhaus Olympia</h3>
              <p>{t.footer.about}</p>
            </div>
            <div>
              <h4>{t.footer.address}</h4>
              <p>
                {c.street}
                <br />
                {c.zip} {c.city}
                <br />
                {c.mapsUrl && (
                  <a className="gold-link" href={c.mapsUrl} target="_blank" rel="noreferrer">
                    {t.footer.directions}
                  </a>
                )}
              </p>
            </div>
            <div>
              <h4>{t.footer.contact}</h4>
              <p>
                <a href={telHref(c.phone)}>{c.phone}</a>
                {c.whatsapp && (
                  <>
                    <br />
                    <a href={telHref(c.whatsapp)}>{c.whatsapp}</a>
                  </>
                )}
                {c.email && (
                  <>
                    <br />
                    <a href={`mailto:${c.email}`}>{c.email}</a>
                  </>
                )}
              </p>
            </div>
            <div>
              <h4>{t.footer.hours}</h4>
              <p>
                {s.daysShort[1]} – {s.daysShort[2]}: {byDay[1]?.closed ? s.closed : hoursText(byDay[1], time)}
                <br />
                {s.daysShort[3]} – {s.daysShort[6]}: {hoursText(byDay[3], time) || s.closed}
                <br />
                {s.daysShort[0]}: {hoursText(byDay[0], time) || s.closed}
              </p>
            </div>
          </div>
        )}
        <div className="footer-credit">
          <span>© {new Date().getFullYear()} {FULL_NAME} Kronau</span>
          <nav aria-label="Footer">
            <Link to="/impressum">{s.footer.imprint}</Link>
            <Link to="/datenschutz">{s.footer.privacy}</Link>
            <button type="button" className="linklike" onClick={() => window.dispatchEvent(new Event('open-cookie-settings'))}>
              {s.footer.cookies}
            </button>
            <span className="made-by">
              {s.footer.madeBy}{' '}
              <a href="https://miora.mk" target="_blank" rel="noreferrer">
                miora.mk
              </a>
            </span>
          </nav>
        </div>
      </div>
    </footer>
  );
}

// "Home / Menu" line above page titles.
export function Crumb({ label }) {
  const t = useT();
  return (
    <nav className="crumb" aria-label="Breadcrumb">
      <Link to="/">{t.home}</Link> / <span>{label}</span>
    </nav>
  );
}

function NoticeBanner() {
  const { site } = useSite();
  const { tx } = useI18n();
  if (!site?.notice?.enabled || !tx(site.notice.text)) return null;
  return (
    <div className="notice-banner" role="status">
      {tx(site.notice.text)}
    </div>
  );
}

// Scrolls to #anchors after navigation and to the top on page change.
function ScrollManager() {
  const { pathname, hash, key } = useLocation();
  useEffect(() => {
    if (!hash) {
      window.scrollTo(0, 0);
      return;
    }
    const id = decodeURIComponent(hash.slice(1));
    const align = () => document.getElementById(id)?.scrollIntoView({ behavior: 'instant' });
    // Photos and reviews above the anchor may still be loading and push it down (mostly on phones),
    // so it is kept in place for a moment – until the visitor scrolls themselves.
    const started = Date.now();
    const timer = setInterval(() => (Date.now() - started > 2500 ? stop() : align()), 100);
    const stop = () => {
      clearInterval(timer);
      window.removeEventListener('wheel', stop);
      window.removeEventListener('touchstart', stop);
    };
    window.addEventListener('wheel', stop, { passive: true });
    window.addEventListener('touchstart', stop, { passive: true });
    align();
    return stop;
  }, [pathname, hash, key]);
  return null;
}

function WhatsAppIcon() {
  return (
    <svg viewBox="0 0 32 32" width="28" height="28" aria-hidden="true" fill="currentColor">
      <path d="M16 3C8.8 3 3 8.7 3 15.8c0 2.5.7 4.9 2.1 7L3 29l6.4-2c2 1.1 4.3 1.6 6.6 1.6 7.2 0 13-5.7 13-12.8S23.2 3 16 3zm0 23.4c-2.1 0-4.1-.6-5.9-1.7l-.4-.3-3.8 1.2 1.2-3.7-.3-.4c-1.2-1.8-1.9-3.9-1.9-6.1C4.9 9.8 9.9 4.9 16 4.9s11.1 4.9 11.1 10.9S22.1 26.4 16 26.4zm6.1-8.1c-.3-.2-2-1-2.3-1.1-.3-.1-.5-.2-.8.2-.2.3-.9 1.1-1.1 1.3-.2.2-.4.2-.7.1-.3-.2-1.4-.5-2.7-1.7-1-.9-1.7-2-1.9-2.3-.2-.3 0-.5.1-.7l.5-.6c.2-.2.2-.3.3-.6.1-.2.1-.4 0-.6-.1-.2-.8-1.8-1-2.5-.3-.7-.5-.6-.8-.6h-.6c-.2 0-.6.1-.9.4-.3.3-1.2 1.1-1.2 2.7s1.2 3.1 1.4 3.4c.2.2 2.3 3.5 5.6 4.9.8.3 1.4.5 1.9.7.8.2 1.5.2 2.1.1.6-.1 2-.8 2.2-1.6.3-.8.3-1.4.2-1.6-.1-.1-.3-.2-.6-.3z" />
    </svg>
  );
}

// Floating chat button; only shown once the owners enter a mobile number in the admin.
function WhatsAppButton() {
  const { site } = useSite();
  const { s } = useI18n();
  const href = whatsappHref(site?.contact?.whatsapp, s.mobile.waText);
  if (!href) return null;
  return (
    <a className="wa-float" href={href} target="_blank" rel="noreferrer" aria-label={s.mobile.waLabel} title={s.mobile.waLabel}>
      <WhatsAppIcon />
    </a>
  );
}

export default function Layout() {
  return (
    <>
      <a href="#main" className="skip-link">
        Skip to content
      </a>
      <ScrollManager />
      <NoticeBanner />
      <Header />
      <main id="main">
        <Outlet />
      </main>
      <Footer />
      <WhatsAppButton />
      <CookieBar />
    </>
  );
}
