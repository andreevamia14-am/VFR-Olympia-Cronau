import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useI18n } from '../i18n/I18nProvider.jsx';
import { useT, seedPhoto } from '../i18n/olympia.js';
import { useSite, telHref } from '../lib/SiteProvider.jsx';
import { api } from '../lib/api.js';
import { Crumb } from '../components/Layout.jsx';
import { MapCard } from '../components/Contact.jsx';
import { Pic } from './Home.jsx';

// Contact & directions, with a message form that goes to the restaurant's email.

// The team reads the subject in German.
const SUBJECTS_DE = ['Allgemeine Frage', 'Reservierung', 'Feier & Catering', 'Bestellung', 'Lob & Kritik'];

function ContactForm() {
  const { s, lang } = useI18n();
  const t = useT();
  const [form, setForm] = useState({ name: '', email: '', subject: 0, message: '', privacy: false, website: '' });
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [sent, setSent] = useState(false);
  const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.type === 'checkbox' ? e.target.checked : e.target.value }));

  async function submit(e) {
    e.preventDefault();
    setError('');
    setBusy(true);
    try {
      await api.post('/contact', {
        ...form,
        subject: SUBJECTS_DE[form.subject],
        language: lang,
      });
      setSent(true);
    } catch (err) {
      setError(err.status === 400 ? err.message : s.errors.generic);
    } finally {
      setBusy(false);
    }
  }

  if (sent) {
    return (
      <div className="o-card contact-form success-box">
        <div className="check-icon">✓</div>
        <p>{t.contact.sent}</p>
      </div>
    );
  }

  return (
    <form className="o-card contact-form" onSubmit={submit}>
      <h3>{t.contact.write}</h3>
      <label className="field">
        <span>{t.contact.name}</span>
        <input required maxLength={120} autoComplete="name" placeholder={t.contact.namePh} value={form.name} onChange={set('name')} />
      </label>
      <label className="field">
        <span>{t.contact.email}</span>
        <input required type="email" maxLength={160} autoComplete="email" placeholder="name@example.com" value={form.email} onChange={set('email')} />
      </label>
      <label className="field">
        <span>{t.contact.subject}</span>
        <select value={form.subject} onChange={(e) => setForm((f) => ({ ...f, subject: Number(e.target.value) }))}>
          {t.contact.subjects.map((o, i) => (
            <option key={o} value={i}>
              {o}
            </option>
          ))}
        </select>
      </label>
      <label className="field">
        <span>{t.contact.message}</span>
        <textarea required minLength={5} maxLength={2000} rows={5} value={form.message} onChange={set('message')} />
      </label>
      <input className="hp-field" tabIndex={-1} autoComplete="off" aria-hidden="true" value={form.website} onChange={set('website')} />
      <label className="check">
        <input type="checkbox" required checked={form.privacy} onChange={set('privacy')} />
        <span>
          {t.contact.privacy[0]}
          <Link to="/datenschutz" target="_blank">
            {t.contact.privacy[1]}
          </Link>
          {t.contact.privacy[2]}
        </span>
      </label>
      {error && <p className="form-error">{error}</p>}
      <button type="submit" className="btn btn-green" disabled={busy}>
        {t.contact.send}
      </button>
    </form>
  );
}

export default function ContactPage() {
  const { s, time } = useI18n();
  const t = useT();
  const { site } = useSite();
  if (!site) return <div className="loading">…</div>;
  const c = site.contact;
  const byDay = Object.fromEntries((site.hours || []).map((h) => [h.day, h]));
  const sun = byDay[0];

  return (
    <>
      <section className="page-top">
        <div className="container">
          <Crumb label={t.contact.crumb} />
          <h1>
            {t.contact.title[0]}
            <em>{t.contact.title[1]}</em>
          </h1>
        </div>
      </section>

      <section className="section-tight">
        <div className="container">
          <div className="contact-pics">
            <Pic src={site.content?.hero?.image || seedPhoto('gastraum-bar')} label="Clubhaus" />
            <Pic src={seedPhoto('garnelen-spiesse')} label="Eingang" />
          </div>
          <div className="contact-cards">
            <div className="o-card">
              <span className="ico" aria-hidden="true">⌖</span>
              <h3>{t.contact.address}</h3>
              <p>
                {c.street}
                <br />
                {c.zip} {c.city}
              </p>
              <p className="muted small">{t.contact.parking}</p>
            </div>
            <div className="o-card">
              <span className="ico" aria-hidden="true">☏</span>
              <h3>{t.contact.phoneEmail}</h3>
              <p>
                <a href={telHref(c.phone)}>{c.phone}</a>
                {c.whatsapp && (
                  <>
                    <br />
                    <a href={telHref(c.whatsapp)}>{c.whatsapp}</a>
                  </>
                )}
                <br />
                <a href={`mailto:${c.email}`}>{c.email}</a>
              </p>
            </div>
            <div className="o-card dark-card hours-card">
              <span className="ico" aria-hidden="true">◷</span>
              <h3>{t.contact.hours}</h3>
              <dl>
                <dt>
                  {s.daysShort[1]} – {s.daysShort[2]}
                </dt>
                <dd>{s.closed}</dd>
                <dt>
                  {s.daysShort[3]} – {s.daysShort[6]}
                </dt>
                <dd>
                  {time(byDay[3]?.open)} – {time(byDay[3]?.close)}
                </dd>
                <dt>{s.daysShort[0]}</dt>
                <dd>
                  {sun?.breakFrom ? (
                    <>
                      {time(sun.open)} – {time(sun.breakFrom)}
                      <br />
                      {time(sun.breakTo)} – {time(sun.close)}
                    </>
                  ) : (
                    `${time(sun?.open)} – ${time(sun?.close)}`
                  )}
                </dd>
              </dl>
            </div>
          </div>
          <div className="contact-bottom">
            <MapCard site={site} />
            <ContactForm />
          </div>
        </div>
      </section>
    </>
  );
}
