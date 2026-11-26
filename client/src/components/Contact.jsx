import { useI18n } from '../i18n/I18nProvider.jsx';
import { telHref, whatsappHref } from '../lib/SiteProvider.jsx';
import { setConsent, useConsent } from './CookieBar.jsx';
import { FULL_NAME } from './Layout.jsx';

const ORDER = [1, 2, 3, 4, 5, 6, 0];

// Groups consecutive days with identical hours: "Di – Fr 11:30 – 22:00".
function groupHours(hours) {
  const byDay = Object.fromEntries(hours.map((h) => [h.day, h]));
  const key = (h) => (!h || h.closed ? 'closed' : `${h.open}-${h.breakFrom || ''}-${h.breakTo || ''}-${h.close}`);
  const groups = [];
  for (const day of ORDER) {
    const last = groups[groups.length - 1];
    if (last && last.key === key(byDay[day])) last.days.push(day);
    else groups.push({ key: key(byDay[day]), days: [day], h: byDay[day] });
  }
  return groups;
}

// "11:30 – 14:30, 16:30 – 22:00" when the day has a midday break.
export function hoursText(h, time) {
  if (!h || h.closed) return '';
  if (h.breakFrom && h.breakTo) return `${time(h.open)} – ${time(h.breakFrom)}, ${time(h.breakTo)} – ${time(h.close)}`;
  return `${time(h.open)} – ${time(h.close)}`;
}

export function HoursTable({ hours }) {
  const { s, time } = useI18n();
  const today = new Date().getDay();
  return (
    <table className="hours-table">
      <tbody>
        {groupHours(hours || []).map((g) => {
          const label =
            g.days.length === 1 ? s.days[g.days[0]] : `${s.daysShort[g.days[0]]} – ${s.daysShort[g.days[g.days.length - 1]]}`;
          return (
            <tr key={g.days.join()} className={g.days.includes(today) ? 'today' : ''}>
              <td>{label}</td>
              <td>{g.key === 'closed' ? s.closed : hoursText(g.h, time)}</td>
            </tr>
          );
        })}
      </tbody>
    </table>
  );
}

export function MapCard({ site }) {
  const { s, num } = useI18n();
  const consent = useConsent();
  const c = site.contact || {};
  // Name as on the Google Business profile, so the map shows the restaurant with its rating.
  const query = encodeURIComponent(`Gaststätte VFR Clubhaus Olympia 2025, ${c.street || ''}, ${c.zip || ''} ${c.city || ''}`);
  return (
    <div className="map-card">
      {consent === 'maps' ? (
        <iframe
          title="Google Maps"
          src={`https://www.google.com/maps?q=${query}&output=embed`}
          loading="lazy"
          referrerPolicy="no-referrer-when-downgrade"
        />
      ) : (
        <>
          <svg className="map-fake" viewBox="0 0 420 300" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
            <rect width="420" height="300" fill="#e9e2d3" />
            <ellipse cx="110" cy="80" rx="100" ry="50" fill="#d3dcc6" />
            <text x="60" y="84" fontSize="9" letterSpacing="2" fill="#234232">SPORTZENTRUM</text>
            <path d="M0 190 L420 120" stroke="#f4f5f0" strokeWidth="10" />
            <path d="M80 0 L150 300" stroke="#f4f5f0" strokeWidth="6" />
            <path d="M300 0 L250 300" stroke="#f4f5f0" strokeWidth="8" />
            <path d="M0 240 L420 280" stroke="#f4f5f0" strokeWidth="5" />
            <path d="M240 108c0-10 8-18 18-18s18 8 18 18c0 14-18 30-18 30s-18-16-18-30z" fill="#13261c" />
            <circle cx="258" cy="108" r="6" fill="#c9a24a" />
          </svg>
          <button type="button" className="btn btn-sm map-load" style={{ background: '#fff' }} onClick={() => setConsent('maps')}>
            {s.loadMap}
          </button>
        </>
      )}
      <div className="map-overlay">
        <div>
          <strong>{FULL_NAME}</strong>
          <div className="muted" style={{ fontSize: '0.78rem' }}>
            {site.google?.rating && <span className="stars">★ </span>}
            {num(site.google?.rating)} · {c.street}, {c.city}
          </div>
        </div>
        <a className="btn btn-green btn-sm" href={c.mapsUrl || `https://www.google.com/maps/search/?api=1&query=${query}`} target="_blank" rel="noreferrer">
          {s.home.route}
        </a>
      </div>
    </div>
  );
}

export function ContactDetails({ site }) {
  const { s, tx } = useI18n();
  const c = site.contact || {};
  return (
    <>
      <p>
        {FULL_NAME}
        <br />
        {c.street}, {c.zip} {c.city}
        <br />
        {s.phone} <a href={telHref(c.phone)}>{c.phone}</a>
        {/* The mobile number is also the main number on Google, so it is shown here as well. */}
        {c.whatsapp && (
          <>
            {' · '}
            <a href={telHref(c.whatsapp)}>{c.whatsapp.replace(/^\+49\s*/, '0')}</a>
          </>
        )}
        {whatsappHref(c.whatsapp) && (
          <>
            {' · '}
            <a href={whatsappHref(c.whatsapp, s.mobile.waText)} target="_blank" rel="noreferrer">
              WhatsApp
            </a>
          </>
        )}
        {c.email && (
          <>
            {' · '}
            <a href={`mailto:${c.email}`}>{c.email}</a>
          </>
        )}
      </p>
      {tx(c.transit) && (
        <p className="muted" style={{ fontSize: '0.88rem' }}>
          {tx(c.transit)}
        </p>
      )}
    </>
  );
}
