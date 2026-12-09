import { useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { useI18n } from '../i18n/I18nProvider.jsx';
import { useT, seedPhoto } from '../i18n/olympia.js';
import { strings } from '../i18n/strings.js';
import { useSite, telHref, todayIso } from '../lib/SiteProvider.jsx';
import { api } from '../lib/api.js';
import { Crumb } from '../components/Layout.jsx';
import { Pic, Reveal } from './Home.jsx';

// "Catering & Events": function rooms, occasions and a request form.
// Requests are stored like reservations (kind 'event' or 'catering') and appear in the admin under Reservations.

// The team reads requests in German, whatever language the guest used.
const DE = strings.de.events;
const OCCASION_PHOTOS = ['geburtstag-deko', 'hochzeit-deko', 'deko-tisch', 'saal-u-tafel', 'saal-weiss', 'buffet-antipasti'];
// Buffet and catering photos from the restaurant (shown as a photo strip on this page).
const BUFFET_PHOTOS = [
  ['buffet-feier', 'Buffet'],
  ['spiesse-caprese', 'Caprese-Spieße'],
  ['platte-baguette', 'Belegte Baguettes'],
  ['grillgemuese-platte', 'Grillgemüse'],
  ['buffet-warm', 'Warmes Buffet'],
  ['kuchen-buffet', 'Kuchen'],
  ['fingerfood-spiesse', 'Fingerfood'],
  ['vorspeisen-teller', 'Vorspeisen'],
];
const EMPTY = { occasion: 0, date: '', guests: '', food: 1, name: '', phone: '', email: '', place: '', notes: '', privacy: false };

function RequestForm({ initialKind }) {
  const { s, lang } = useI18n();
  const t = useT();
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
        time: '18:00',
        guests: Number(form.guests),
        room: kind === 'event' ? 'Nebenzimmer' : '',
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
      <div className="o-card event-form success-box">
        <div className="check-icon">✓</div>
        <h2>{e.successTitle}</h2>
        <p className="muted">{e.success}</p>
        <button
          type="button"
          className="btn btn-outline-dark"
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
    <form className="o-card event-form" onSubmit={submit}>
      <div className="field">
        <span>{t.events.where}</span>
        <div className="kind-cards" role="radiogroup">
          {['event', 'catering'].map((k) => (
            <button key={k} type="button" role="radio" aria-checked={kind === k} className={kind === k ? 'on' : ''} onClick={() => setKind(k)}>
              <strong>{t.events.kinds[k][0]}</strong>
              <small>{t.events.kinds[k][1]}</small>
            </button>
          ))}
        </div>
      </div>
      <div className="row-3">
        <label className="field">
          <span>{t.events.occasion}</span>
          <select value={form.occasion} onChange={(ev) => setForm((f) => ({ ...f, occasion: Number(ev.target.value) }))}>
            {e.occasionList.map((o, i) => (
              <option key={o} value={i}>
                {o}
              </option>
            ))}
          </select>
        </label>
        <label className="field">
          <span>{t.events.date}</span>
          <input type="date" required min={todayIso()} value={form.date} onChange={set('date')} />
        </label>
        <label className="field">
          <span>{t.events.guests}</span>
          <input type="number" required min={1} max={500} inputMode="numeric" placeholder="z. B. 60" value={form.guests} onChange={set('guests')} />
        </label>
      </div>
      <div className="row-3">
        <label className="field">
          <span>{t.events.food}</span>
          <select value={form.food} onChange={(ev) => setForm((f) => ({ ...f, food: Number(ev.target.value) }))}>
            {e.foods.map((o, i) => (
              <option key={o} value={i}>
                {o}
              </option>
            ))}
          </select>
        </label>
        <label className="field">
          <span>{t.events.name}</span>
          <input required autoComplete="name" maxLength={120} placeholder={t.menu.namePh} value={form.name} onChange={set('name')} />
        </label>
        <label className="field">
          <span>{t.events.phone}</span>
          <input type="tel" required autoComplete="tel" maxLength={40} value={form.phone} onChange={set('phone')} />
        </label>
      </div>
      <div className={kind === 'catering' ? 'row-2' : ''}>
        <label className="field">
          <span>{t.events.email}</span>
          <input type="email" required autoComplete="email" maxLength={160} placeholder="name@example.com" value={form.email} onChange={set('email')} />
        </label>
        {kind === 'catering' && (
          <label className="field">
            <span>{t.events.place}</span>
            <input maxLength={200} value={form.place} onChange={set('place')} />
          </label>
        )}
      </div>
      <label className="field">
        <span>{t.events.wishes}</span>
        <textarea rows={4} maxLength={800} placeholder={t.events.wishesPh} value={form.notes} onChange={set('notes')} />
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
      <button type="submit" className="btn btn-green" disabled={busy}>
        {t.events.send}
      </button>
    </form>
  );
}

export default function Events() {
  const t = useT();
  const { site } = useSite();
  const [params] = useSearchParams();
  const mobile = site?.contact?.whatsapp || site?.contact?.phone;

  return (
    <>
      <section className="ev-hero">
        <div className="container ev-hero-inner">
          <div>
            <Crumb label={t.events.crumb} />
            <h1>
              {t.events.title[0]}
              <br />
              <em>{t.events.title[1]}</em>
            </h1>
            <p className="lead">{t.events.intro}</p>
            <a href="#anfrage" className="btn btn-gold btn-lg">
              {t.events.cta}
            </a>
          </div>
          <Pic src={site?.content?.events?.image || seedPhoto('saal-gruen')} label="Nebenzimmer" className="ev-hero-pic" />
        </div>
        <div className="ev-stats">
          <div className="container">
            {t.events.stats.map(([n, label]) => (
              <div key={label}>
                <strong>{n}</strong>
                <span>{label}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="section">
        <div className="container">
          <span className="eyebrow">{t.events.occEyebrow}</span>
          <h2 className="narrow-title">{t.events.occTitle}</h2>
          <div className="occ-grid">
            {t.events.occasions.map(([title, text], i) => (
              <Reveal key={title} delay={(i % 4) * 70} as="article" className="occ-card">
                <Pic src={seedPhoto(OCCASION_PHOTOS[i])} label={title} />
                <div>
                  <h3>{title}</h3>
                  <p>{text}</p>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      <section className="section sand buffet-section">
        <div className="container">
          <div className="o-head">
            <div>
              <span className="eyebrow">{t.events.buffetEyebrow}</span>
              <h2>
                {t.events.buffetTitle[0]}
                <em>{t.events.buffetTitle[1]}</em>
              </h2>
              <p className="muted narrow">{t.events.buffetText}</p>
            </div>
            <a href="#anfrage" className="btn btn-green">
              {t.events.cta}
            </a>
          </div>
          <div className="buffet-mosaic">
            {BUFFET_PHOTOS.map(([name, label], i) => (
              <Reveal key={name} delay={(i % 4) * 60} className={`buffet-tile t${i}`}>
                <Pic src={seedPhoto(name)} label={label}>
                  <span className="buffet-label">{label}</span>
                </Pic>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      <section className="section-tight">
        <div className="container">
          <h2>{t.events.howTitle}</h2>
          <ol className="how">
            {t.events.how.map(([title, text], i) => (
              <li key={title}>
                <span className="o-num">0{i + 1}</span>
                <h3>{title}</h3>
                <p>{text}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section className="section sand" id="anfrage">
        <div className="container ev-request">
          <div>
            <span className="eyebrow">{t.events.formEyebrow}</span>
            <h2>{t.events.formTitle}</h2>
            <p className="muted">{t.events.formIntro}</p>
            {mobile && (
              <p>
                {t.events.callDirect} <a href={telHref(mobile)}>{mobile}</a>
              </p>
            )}
          </div>
          <RequestForm initialKind={params.get('art') === 'catering' ? 'catering' : 'event'} />
        </div>
      </section>
    </>
  );
}
