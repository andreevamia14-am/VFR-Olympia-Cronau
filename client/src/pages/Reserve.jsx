import { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { useI18n } from '../i18n/I18nProvider.jsx';
import { useSite, telHref, todayIso } from '../lib/SiteProvider.jsx';
import { api } from '../lib/api.js';
import { FULL_NAME } from '../components/Layout.jsx';
import { hoursText } from '../components/Contact.jsx';

// URL ?anlass=… preselects an occasion (links from the home page).
const OCCASION_FROM_URL = { taufe: 4, feier: 5 };

export default function Reserve() {
  const { s, lang, time } = useI18n();
  const { site } = useSite();
  const [params] = useSearchParams();
  const [form, setForm] = useState(() => ({
    guests: 4,
    date: todayIso(),
    time: '',
    occasion: OCCASION_FROM_URL[params.get('anlass')] ?? 0,
    name: '',
    phone: '',
    email: '',
    notes: '',
    privacy: false,
  }));
  const [availability, setAvailability] = useState(null);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState(null);

  const set = (key) => (e) => setForm((f) => ({ ...f, [key]: e.target.type === 'checkbox' ? e.target.checked : e.target.value }));

  // When today is a rest day, start with the next day we are open.
  useEffect(() => {
    if (!site?.hours?.length) return;
    setForm((f) => {
      if (f.date !== todayIso()) return f;
      const d = new Date();
      for (let i = 0; i < 7; i++) {
        const h = site.hours.find((x) => x.day === d.getDay());
        if (h && !h.closed && !(i === 0 && site.status?.today?.closed)) break;
        d.setDate(d.getDate() + 1);
      }
      const iso = todayIso(d);
      return iso === f.date ? f : { ...f, date: iso };
    });
  }, [site]);

  useEffect(() => {
    if (!form.date) return;
    setAvailability(null);
    api
      .get(`/reservations/availability?date=${form.date}`)
      .then((a) => {
        setAvailability(a);
        setForm((f) => (a.slots.some((x) => x.time === f.time && x.available) ? f : { ...f, time: '' }));
      })
      .catch(() => setAvailability({ closed: false, slots: [] }));
  }, [form.date]);

  async function submit(e) {
    e.preventDefault();
    setError('');
    if (!form.time) return setError(s.reserve.pickTime);
    setBusy(true);
    try {
      const res = await api.post('/reservations', {
        ...form,
        occasion: form.occasion > 0 ? s.reserve.occasions[form.occasion] : '',
        language: lang,
      });
      setDone(res);
    } catch (err) {
      setError(err.status === 409 || err.status === 400 ? err.message : s.errors.generic);
    } finally {
      setBusy(false);
    }
  }

  const threshold = site?.booking?.groupThreshold || 12;
  const slots = availability?.slots || [];

  const image = site?.content?.reserve?.image || site?.content?.events?.image;
  const today = site?.status?.today;

  return (
    <section className="reserve-page">
      <div className="container reserve-grid">
      <div className="reserve-side">
        <span className="eyebrow">{s.reserve.eyebrow}</span>
        <h1>{s.reserve.title}</h1>
        <p className="lead">{s.reserve.intro(threshold)}</p>
        <div className="reserve-photo">
          {image && <img src={image} alt={s.reserve.photo} />}
          {site && (
            <ul className="reserve-facts">
              <li>
                <span aria-hidden="true">☎</span>
                <div>
                  <small>{s.reserve.preferPhone}</small>
                  <a href={telHref(site.contact.phone)}>{site.contact.phone}</a>
                </div>
              </li>
              <li>
                <span aria-hidden="true">◷</span>
                <div>
                  <small>{today?.closed ? s.home.closedToday : s.home.openToday}</small>
                  {today && !today.closed ? hoursText(today, time) : s.reserve.duringHours}
                </div>
              </li>
              <li>
                <span aria-hidden="true">⌖</span>
                <div>
                  <small>{FULL_NAME}</small>
                  {site.contact.street}, {site.contact.city}
                </div>
              </li>
            </ul>
          )}
        </div>
      </div>

        <div className="card reserve-card">
          {done ? (
            <div className="success-box">
              <div className="check-icon">✓</div>
              <h2>{s.reserve.successTitle}</h2>
              <p className="muted">{done.group ? s.reserve.successGroup : s.reserve.success}</p>
              <button
                type="button"
                className="btn btn-outline"
                onClick={() => {
                  setDone(null);
                  setForm((f) => ({ ...f, time: '', notes: '' }));
                }}
              >
                {s.reserve.another}
              </button>
            </div>
          ) : (
            <form onSubmit={submit} noValidate={false}>
              <div className="field">
                <span>{s.reserve.guests}</span>
                <div className="stepper">
                  <button type="button" aria-label="−" onClick={() => setForm((f) => ({ ...f, guests: Math.max(1, f.guests - 1) }))}>
                    −
                  </button>
                  <span className="value" aria-live="polite">
                    {form.guests}
                  </span>
                  <button type="button" aria-label="+" onClick={() => setForm((f) => ({ ...f, guests: Math.min(80, f.guests + 1) }))}>
                    +
                  </button>
                </div>
              </div>
              <div className="row-2">
                <label className="field">
                  <span>{s.reserve.date}</span>
                  <input type="date" required min={todayIso()} value={form.date} onChange={set('date')} />
                </label>
                <label className="field">
                  <span>{s.reserve.occasion}</span>
                  <select value={form.occasion} onChange={(e) => setForm((f) => ({ ...f, occasion: Number(e.target.value) }))}>
                    {s.reserve.occasions.map((o, i) => (
                      <option key={o} value={i}>
                        {o}
                      </option>
                    ))}
                  </select>
                </label>
              </div>
              <div className="field">
                <span>{s.reserve.time}</span>
                {availability?.closed ? (
                  <p className="muted" style={{ margin: 0 }}>
                    {s.reserve.closedDay}
                  </p>
                ) : availability && !slots.some((x) => x.available) ? (
                  <p className="muted" style={{ margin: 0 }}>
                    {s.reserve.noSlots}
                  </p>
                ) : (
                  <div className="slots">
                    {slots.map((slot) => (
                      <button
                        key={slot.time}
                        type="button"
                        className="slot"
                        disabled={!slot.available}
                        aria-pressed={form.time === slot.time}
                        onClick={() => setForm((f) => ({ ...f, time: slot.time }))}
                      >
                        {time(slot.time)}
                      </button>
                    ))}
                  </div>
                )}
              </div>
              <div className="row-2">
                <label className="field">
                  <span>{s.reserve.name}</span>
                  <input required autoComplete="name" value={form.name} onChange={set('name')} />
                </label>
                <label className="field">
                  <span>{s.reserve.phone}</span>
                  <input type="tel" required autoComplete="tel" value={form.phone} onChange={set('phone')} />
                </label>
              </div>
              <label className="field">
                <span>{s.reserve.email}</span>
                <input type="email" required autoComplete="email" value={form.email} onChange={set('email')} />
              </label>
              <label className="field">
                <span>{s.reserve.notes}</span>
                <textarea value={form.notes} onChange={set('notes')} maxLength={1000} />
              </label>
              <label className="check">
                <input type="checkbox" required checked={form.privacy} onChange={set('privacy')} />
                <span>
                  {s.reserve.privacy[0]}
                  <Link to="/datenschutz" target="_blank">
                    {s.reserve.privacy[1]}
                  </Link>
                  {s.reserve.privacy[2]}
                </span>
              </label>
              {error && <p className="form-error">{error}</p>}
              <button type="submit" className="btn btn-green btn-block" disabled={busy} style={{ padding: 16 }}>
                {s.reserve.submit(form.guests, form.time && time(form.time))}
              </button>
            </form>
          )}
        </div>
      </div>
    </section>
  );
}
