import { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { useI18n } from '../i18n/I18nProvider.jsx';
import { useT, seedPhoto } from '../i18n/olympia.js';
import { useSite, telHref, todayIso } from '../lib/SiteProvider.jsx';
import { api } from '../lib/api.js';
import { Crumb } from '../components/Layout.jsx';
import { hoursText } from '../components/Contact.jsx';
import { Pic } from './Home.jsx';

// Table reservation in three steps (design "Book a table").
// URL ?datum=…&zeit=…&personen=… comes from the booking bar on the home page.

const GUESTS = [1, 2, 3, 4, 5, 6, 7, 8];

export default function Reserve() {
  const { s, lang, time } = useI18n();
  const t = useT();
  const { site } = useSite();
  const [params] = useSearchParams();
  const [form, setForm] = useState(() => ({
    guests: Math.min(80, Math.max(1, Number(params.get('personen')) || 2)),
    date: /^\d{4}-\d{2}-\d{2}$/.test(params.get('datum') || '') ? params.get('datum') : todayIso(),
    time: params.get('zeit') || '',
    area: 0,
    name: '',
    phone: '',
    email: '',
    notes: '',
    privacy: false,
  }));
  const [moreGuests, setMoreGuests] = useState(() => (Number(params.get('personen')) || 0) > 8);
  const [availability, setAvailability] = useState(null);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState(null);

  const set = (key) => (e) => setForm((f) => ({ ...f, [key]: e.target.type === 'checkbox' ? e.target.checked : e.target.value }));

  // When today is a rest day, start with the next day we are open (unless a date came from the URL).
  useEffect(() => {
    if (!site?.hours?.length || params.get('datum')) return;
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
  }, [site, params]);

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
        date: form.date,
        time: form.time,
        guests: Number(form.guests),
        name: form.name,
        phone: form.phone,
        email: form.email,
        // The area goes into the occasion field the team sees in the admin.
        occasion: form.area ? 'Biergarten' : '',
        notes: form.notes,
        privacy: form.privacy,
        language: lang,
      });
      setDone(res);
    } catch (err) {
      setError(err.status === 409 || err.status === 400 ? err.message : s.errors.generic);
    } finally {
      setBusy(false);
    }
  }

  const slots = availability?.slots || [];
  const byDay = Object.fromEntries((site?.hours || []).map((h) => [h.day, h]));

  return (
    <>
      <section className="page-top">
        <div className="container">
          <Crumb label={t.reserve.crumb} />
          <h1>
            {t.reserve.title[0]}
            <em>{t.reserve.title[1]}</em>
          </h1>
          <p className="muted narrow">{t.reserve.intro}</p>
        </div>
      </section>

      <section className="section-tight">
        <div className="container reserve-layout">
          <div className="o-card reserve-form">
            {done ? (
              <div className="success-box">
                <div className="check-icon">✓</div>
                <h2>{s.reserve.successTitle}</h2>
                <p className="muted">{done.group ? s.reserve.successGroup : s.reserve.success}</p>
                <button
                  type="button"
                  className="btn btn-outline-dark"
                  onClick={() => {
                    setDone(null);
                    setForm((f) => ({ ...f, time: '', notes: '' }));
                  }}
                >
                  {s.reserve.another}
                </button>
              </div>
            ) : (
              <form onSubmit={submit}>
                <h3 className="step">
                  <i>1</i> {t.reserve.step1}
                </h3>
                <div className="row-2">
                  <label className="field">
                    <span>{s.reserve.date}</span>
                    <input type="date" required min={todayIso()} value={form.date} onChange={set('date')} />
                  </label>
                  <label className="field">
                    <span>{t.reserve.area}</span>
                    <select value={form.area} onChange={(e) => setForm((f) => ({ ...f, area: Number(e.target.value) }))}>
                      {t.reserve.areas.map((a, i) => (
                        <option key={a} value={i}>
                          {a}
                        </option>
                      ))}
                    </select>
                  </label>
                </div>
                <div className="field">
                  <span>{s.reserve.guests}</span>
                  <div className="choice-row">
                    {GUESTS.map((n) => (
                      <button
                        key={n}
                        type="button"
                        className="choice"
                        aria-pressed={!moreGuests && Number(form.guests) === n}
                        onClick={() => {
                          setMoreGuests(false);
                          setForm((f) => ({ ...f, guests: n }));
                        }}
                      >
                        {n}
                      </button>
                    ))}
                    <button
                      type="button"
                      className="choice"
                      aria-pressed={moreGuests}
                      onClick={() => {
                        setMoreGuests(true);
                        setForm((f) => ({ ...f, guests: Math.max(9, Number(f.guests)) }));
                      }}
                    >
                      9+
                    </button>
                    {moreGuests && (
                      <input
                        type="number"
                        className="choice-input"
                        min={9}
                        max={80}
                        value={form.guests}
                        onChange={set('guests')}
                        aria-label={s.reserve.guests}
                      />
                    )}
                  </div>
                </div>

                <h3 className="step">
                  <i>2</i> {t.reserve.step2}
                </h3>
                {availability?.closed ? (
                  <p className="muted">{s.reserve.closedDay}</p>
                ) : availability && !slots.some((x) => x.available) ? (
                  <p className="muted">{s.reserve.noSlots}</p>
                ) : (
                  <div className="slot-grid">
                    {slots.map((slot) => (
                      <button
                        key={slot.time}
                        type="button"
                        className="choice"
                        disabled={!slot.available}
                        aria-pressed={form.time === slot.time}
                        onClick={() => setForm((f) => ({ ...f, time: slot.time }))}
                      >
                        {time(slot.time)}
                      </button>
                    ))}
                  </div>
                )}
                <p className="hint">{t.reserve.lunchNote}</p>

                <h3 className="step">
                  <i>3</i> {t.reserve.step3}
                </h3>
                <div className="row-2">
                  <label className="field">
                    <span>{s.reserve.name}</span>
                    <input required autoComplete="name" placeholder={t.menu.namePh} value={form.name} onChange={set('name')} />
                  </label>
                  <label className="field">
                    <span>{s.reserve.phone}</span>
                    <input type="tel" required autoComplete="tel" placeholder="0157 …" value={form.phone} onChange={set('phone')} />
                  </label>
                </div>
                <label className="field">
                  <span>{s.reserve.email}</span>
                  <input type="email" required autoComplete="email" placeholder="name@example.com" value={form.email} onChange={set('email')} />
                </label>
                <label className="field">
                  <span>{s.reserve.notes}</span>
                  <textarea rows={3} maxLength={1000} placeholder={t.reserve.requestsPh} value={form.notes} onChange={set('notes')} />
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
                <div className="reserve-submit">
                  <span>
                    {t.reserve.selection}:{' '}
                    <strong>
                      {t.quick.people(Number(form.guests))}
                      {form.time && ` · ${time(form.time)}`}
                    </strong>
                  </span>
                  <button type="submit" className="btn btn-green" disabled={busy}>
                    {t.reserve.submit}
                  </button>
                </div>
              </form>
            )}
          </div>

          <aside className="reserve-side-col">
            <Pic className="tall" src={site?.content?.reserve?.image || seedPhoto('gastraum-bar')} label="Biergarten" />
            <div className="pic-pair">
              <Pic src={seedPhoto('fitness-salat')} label="Gedeckter Tisch" />
              <Pic src={seedPhoto('schweinelende-spaetzle')} label="Gastraum" />
            </div>
            {site && (
              <div className="o-card dark-card hours-card">
                <h3>{t.footer.hours}</h3>
                <dl>
                  <dt>
                    {s.daysShort[1]} – {s.daysShort[2]}
                  </dt>
                  <dd>{byDay[1]?.closed ? s.closed : hoursText(byDay[1], time)}</dd>
                  <dt>
                    {s.daysShort[3]} – {s.daysShort[6]}
                  </dt>
                  <dd>{hoursText(byDay[3], time) || s.closed}</dd>
                  <dt>{s.daysShort[0]}</dt>
                  <dd>
                    {byDay[0]?.breakFrom ? (
                      <>
                        {time(byDay[0].open)} – {time(byDay[0].breakFrom)}
                        <br />
                        {time(byDay[0].breakTo)} – {time(byDay[0].close)}
                      </>
                    ) : (
                      hoursText(byDay[0], time) || s.closed
                    )}
                  </dd>
                </dl>
              </div>
            )}
            <div className="o-card">
              <h3>{t.reserve.good}</h3>
              <p>
                {t.reserve.goodItems[0][0]}
                <Link to="/feiern#anfrage">{t.reserve.goodItems[0][1]}</Link>
                {t.reserve.goodItems[0][2]}
              </p>
              <p>{t.reserve.goodItems[1]}</p>
              {site && (
                <p>
                  {t.reserve.preferCall} <a href={telHref(site.contact.phone)}>{site.contact.phone}</a>
                </p>
              )}
            </div>
          </aside>
        </div>
      </section>
    </>
  );
}
