import { useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { useI18n } from '../i18n/I18nProvider.jsx';
import { useSite, telHref, todayIso } from '../lib/SiteProvider.jsx';
import { api } from '../lib/api.js';
import { strings } from '../i18n/strings.js';

const DE = strings.de.events;

// "Feiern & Catering": function rooms, occasions, offers and a request form.
// Requests are stored like reservations (kind 'event' or 'catering') and appear in the admin under Reservations.

const EMPTY = { occasion: 0, date: '', time: '18:00', guests: 30, room: 0, place: '', food: 0, name: '', phone: '', email: '', notes: '', privacy: false };

function RequestForm({ initialKind }) {
  const { s, lang } = useI18n();
  const e = s.events;
  const [kind, setKind] = useState(initialKind);
  const [form, setForm] = useState(EMPTY);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [done, setDone] = useState(false);
  const set = (key) => (ev) => setForm((f) => ({ ...f, [key]: ev.target.type === 'checkbox' ? ev.target.checked : ev.target.value }));

  async function submit(ev) {
    ev.preventDefault();
    setError('');
    setBusy(true);
    try {
      await api.post('/events', {
        kind,
        occasion: DE.occasionList[form.occasion],
        date: form.date,
        time: form.time,
        guests: Number(form.guests),
        // The team reads requests in German, whatever language the guest used.
        room: kind === 'event' ? DE.rooms[form.room] : '',
        place: kind === 'catering' ? form.place : '',
        food: DE.foods[form.food],
        name: form.name,
        phone: form.phone,
        email: form.email,
        notes: form.notes,
        privacy: form.privacy,
        language: lang,
      });
      setDone(true);
    } catch (err) {
      setError(err.status === 400 ? err.message : s.errors.generic);
    } finally {
      setBusy(false);
    }
  }

  if (done) {
    return (
      <div className="card event-form success-box">
        <div className="check-icon">✓</div>
        <h2>{e.successTitle}</h2>
        <p className="muted">{e.success}</p>
        <button
          type="button"
          className="btn btn-outline"
          onClick={() => {
            setDone(false);
            setForm(EMPTY);
          }}
        >
          {e.another}
        </button>
      </div>
    );
  }

  return (
    <form className="card event-form" onSubmit={submit}>
      <div className="kind-toggle" role="radiogroup" aria-label={e.formTitle}>
        {['event', 'catering'].map((k) => (
          <button key={k} type="button" role="radio" aria-checked={kind === k} className={kind === k ? 'on' : ''} onClick={() => setKind(k)}>
            {e.kinds[k]}
          </button>
        ))}
      </div>
      <div className="row-2">
        <label className="field">
          <span>{e.occasion}</span>
          <select value={form.occasion} onChange={(ev) => setForm((f) => ({ ...f, occasion: Number(ev.target.value) }))}>
            {e.occasionList.map((o, i) => (
              <option key={o} value={i}>
                {o}
              </option>
            ))}
          </select>
        </label>
        <label className="field">
          <span>{e.guests}</span>
          <input type="number" required min={1} max={500} inputMode="numeric" value={form.guests} onChange={set('guests')} />
        </label>
      </div>
      <div className="row-2">
        <label className="field">
          <span>{e.date}</span>
          <input type="date" required min={todayIso()} value={form.date} onChange={set('date')} />
        </label>
        <label className="field">
          <span>{e.time}</span>
          <input type="time" required value={form.time} onChange={set('time')} />
        </label>
      </div>
      <div className="row-2">
        {kind === 'event' ? (
          <label className="field">
            <span>{e.room}</span>
            <select value={form.room} onChange={(ev) => setForm((f) => ({ ...f, room: Number(ev.target.value) }))}>
              {e.rooms.map((o, i) => (
                <option key={o} value={i}>
                  {o}
                </option>
              ))}
            </select>
          </label>
        ) : (
          <label className="field">
            <span>{e.place}</span>
            <input maxLength={200} value={form.place} onChange={set('place')} />
          </label>
        )}
        <label className="field">
          <span>{e.food}</span>
          <select value={form.food} onChange={(ev) => setForm((f) => ({ ...f, food: Number(ev.target.value) }))}>
            {e.foods.map((o, i) => (
              <option key={o} value={i}>
                {o}
              </option>
            ))}
          </select>
        </label>
      </div>
      <div className="row-2">
        <label className="field">
          <span>{e.name}</span>
          <input required autoComplete="name" maxLength={120} value={form.name} onChange={set('name')} />
        </label>
        <label className="field">
          <span>{e.phone}</span>
          <input type="tel" required autoComplete="tel" maxLength={40} value={form.phone} onChange={set('phone')} />
        </label>
      </div>
      <label className="field">
        <span>{e.email}</span>
        <input type="email" required autoComplete="email" maxLength={160} value={form.email} onChange={set('email')} />
      </label>
      <label className="field">
        <span>{e.notes}</span>
        <textarea rows={4} maxLength={800} value={form.notes} onChange={set('notes')} />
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
        {e.submit}
      </button>
    </form>
  );
}

export default function Events() {
  const { s } = useI18n();
  const { site } = useSite();
  const [params] = useSearchParams();
  const e = s.events;
  const image = site?.content?.events?.image || site?.content?.hero?.image;
  const phone = site?.contact?.phone;

  return (
    <>
      <section className="events-hero dark">
        {image && <img className="events-bg" src={image} alt="" />}
        <div className="container events-hero-inner">
          <span className="eyebrow">{e.eyebrow}</span>
          <h1>{e.title}</h1>
          <p className="lead">{e.intro}</p>
          <div className="hero-actions">
            <a href="#anfrage" className="btn btn-gold btn-lg">
              {e.cta}
            </a>
            {phone && (
              <a href={telHref(phone)} className="btn btn-outline btn-lg">
                ☎ {phone}
              </a>
            )}
          </div>
          <dl className="event-facts">
            {e.facts.map(([n, label]) => (
              <div key={label}>
                <dt>{n}</dt>
                <dd>{label}</dd>
              </div>
            ))}
          </dl>
        </div>
      </section>

      <section className="section">
        <div className="container">
          <div className="section-head">
            <div>
              <span className="eyebrow">{e.occasionsEyebrow}</span>
              <h2>{e.occasionsTitle}</h2>
            </div>
          </div>
          <ul className="occasion-grid">
            {e.occasions.map((o) => (
              <li key={o}>{o}</li>
            ))}
          </ul>
        </div>
      </section>

      <section className="section tint">
        <div className="container">
          <div className="section-head">
            <div>
              <span className="eyebrow">{e.offersEyebrow}</span>
              <h2>{e.offersTitle}</h2>
            </div>
          </div>
          <div className="offer-grid">
            {e.offers.map((o, i) => (
              <article className="offer-card" key={o.title}>
                <span className="feature-num">0{i + 1}</span>
                <h3>{o.title}</h3>
                <p className="muted">{o.text}</p>
                <ul>
                  {o.points.map((p) => (
                    <li key={p}>{p}</li>
                  ))}
                </ul>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="section">
        <div className="container">
          <div className="section-head">
            <div>
              <span className="eyebrow">{e.stepsEyebrow}</span>
            </div>
          </div>
          <ol className="steps">
            {e.steps.map(([title, text]) => (
              <li key={title}>
                <h3>{title}</h3>
                <p className="muted">{text}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section className="section tint" id="anfrage">
        <div className="container event-request">
          <div>
            <span className="eyebrow">{e.formEyebrow}</span>
            <h2>{e.formTitle}</h2>
            <p className="muted">{e.formIntro}</p>
            {site && (
              <div className="event-contact">
                <p>
                  <strong>{e.call}</strong>
                  <br />
                  <a href={telHref(site.contact.phone)}>{site.contact.phone}</a>
                  {site.contact.whatsapp && (
                    <>
                      {' · '}
                      <a href={telHref(site.contact.whatsapp)}>{site.contact.whatsapp}</a>
                    </>
                  )}
                  {site.contact.email && (
                    <>
                      <br />
                      <a href={`mailto:${site.contact.email}`}>{site.contact.email}</a>
                    </>
                  )}
                </p>
              </div>
            )}
          </div>
          <RequestForm initialKind={params.get('art') === 'catering' ? 'catering' : 'event'} />
        </div>
      </section>
    </>
  );
}
