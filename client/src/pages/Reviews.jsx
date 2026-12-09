import { useEffect, useState } from 'react';
import { useI18n } from '../i18n/I18nProvider.jsx';
import { useT, seedPhoto } from '../i18n/olympia.js';
import { useSite } from '../lib/SiteProvider.jsx';
import { api } from '../lib/api.js';
import { Crumb } from '../components/Layout.jsx';
import { Pic } from './Home.jsx';

// Guest reviews: reviews written on the website (after approval in the admin) plus Google quotes picked in the admin.

const Stars = ({ n }) => <span className="stars">{'★'.repeat(n) + '☆'.repeat(5 - n)}</span>;

function StarPicker({ value, onChange }) {
  const { s } = useI18n();
  const [hover, setHover] = useState(0);
  return (
    <div className="star-picker" role="radiogroup" aria-label={s.reviews.stars} onMouseLeave={() => setHover(0)}>
      {[1, 2, 3, 4, 5].map((n) => (
        <button
          key={n}
          type="button"
          role="radio"
          aria-checked={value === n}
          aria-label={s.reviews.starLabel(n)}
          className={n <= (hover || value) ? 'on' : ''}
          onMouseEnter={() => setHover(n)}
          onClick={() => onChange(n)}
        >
          ★
        </button>
      ))}
    </div>
  );
}

function FeedbackForm() {
  const { s, lang } = useI18n();
  const t = useT();
  const [form, setForm] = useState({ rating: 0, name: '', text: '', website: '' });
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [sent, setSent] = useState(false);
  const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }));

  async function submit(e) {
    e.preventDefault();
    if (!form.rating) return setError(s.reviews.pickStars);
    setError('');
    setBusy(true);
    try {
      await api.post('/reviews', { ...form, language: lang });
      setSent(true);
    } catch (err) {
      setError(err.status === 429 ? s.errors.generic : err.message || s.errors.generic);
    } finally {
      setBusy(false);
    }
  }

  if (sent) {
    return (
      <div className="o-card feedback-form success-box">
        <div className="check-icon">✓</div>
        <p>{s.reviews.thanks}</p>
      </div>
    );
  }

  return (
    <form className="o-card feedback-form" onSubmit={submit}>
      <h3>{t.reviews.formTitle}</h3>
      <StarPicker value={form.rating} onChange={(rating) => setForm((f) => ({ ...f, rating }))} />
      <label className="field">
        <span>{s.reviews.name}</span>
        <input required maxLength={60} autoComplete="given-name" value={form.name} onChange={set('name')} />
      </label>
      <label className="field">
        <span>{s.reviews.text}</span>
        <textarea required minLength={10} maxLength={1000} rows={4} placeholder={s.reviews.placeholder} value={form.text} onChange={set('text')} />
      </label>
      {/* Left empty by people, filled in by spam bots */}
      <input className="hp-field" tabIndex={-1} autoComplete="off" aria-hidden="true" value={form.website} onChange={set('website')} />
      {error && <p className="form-error">{error}</p>}
      <button type="submit" className="btn btn-green" disabled={busy}>
        {s.reviews.send}
      </button>
    </form>
  );
}

export default function Reviews() {
  const { s, tx, num, monthYear } = useI18n();
  const t = useT();
  const { site } = useSite();
  const [data, setData] = useState(null);

  useEffect(() => {
    api
      .get('/reviews')
      .then(setData)
      .catch(() => setData({ reviews: [], count: 0, average: null }));
  }, []);

  const g = site?.google || {};
  const items = [
    ...(data?.reviews || []).map((r) => ({ id: r._id, author: r.name, rating: r.rating, text: r.text, reply: r.reply, when: monthYear(new Date(r.createdAt)) })),
    ...(site?.reviews || []).map((r, i) => ({ id: `g${i}`, author: r.author, rating: r.rating, text: tx(r.text), when: `${tx(r.when)} · Google` })),
  ];
  const average = data?.count ? data.average : g.rating;
  const count = data?.count || g.reviewCount || 0;
  const dist = [5, 4, 3, 2, 1].map((n) => [n, items.filter((r) => r.rating === n).length]);

  return (
    <>
      <section className="page-top">
        <div className="container page-top-row">
          <div>
            <Crumb label={t.reviews.crumb} />
            <h1>
              {t.reviews.title[0]}
              <em>{t.reviews.title[1]}</em>
            </h1>
          </div>
          <div className="rating-card">
            <div>
              <strong>{average ? num(average) : '–'}</strong>
              <Stars n={Math.round(average || 5)} />
            </div>
            <div className="rating-bars">
              {items.length > 0 && dist.slice(0, 3).map(([n, c]) => (
                <div key={n}>
                  <span>{n}</span>
                  <i style={{ '--w': `${items.length ? (c / items.length) * 100 : 0}%` }} />
                </div>
              ))}
              <small>{data?.count ? t.reviews.from(count) : g.reviewCount ? t.reviews.onGoogle(g.reviewCount) : t.reviews.none}</small>
            </div>
          </div>
        </div>
      </section>

      <div className="container pic-wide-pair">
        <Pic src={seedPhoto('saal-festtafel')} label="Festtafel" />
        <Pic src={seedPhoto('balkanplatte-3')} label="Grillplatte" />
      </div>

      <section className="section-tight">
        <div className="container">
          {g.url && (
            <div className="google-strip">
              <div>
                <strong>{num(g.rating)}</strong>
                <Stars n={Math.round(g.rating || 5)} />
                <span>{t.reviews.onGoogle(g.reviewCount)}</span>
              </div>
              <div className="google-strip-actions">
                <a className="btn btn-outline-dark" href={g.url} target="_blank" rel="noreferrer">
                  {t.reviews.readGoogle}
                </a>
                <a className="btn btn-green" href={g.writeReviewUrl || g.url} target="_blank" rel="noreferrer">
                  {t.reviews.google}
                </a>
              </div>
            </div>
          )}
          {data && !items.length && <p className="reviews-empty">{t.reviews.empty}</p>}
          <div className="review-cards">
            {items.map((r) => (
              <article className="o-card review-card" key={r.id}>
                <span className="quote-mark">“</span>
                <p className="review-text">{r.text}</p>
                {r.reply && (
                  <div className="review-reply">
                    <strong>{s.reviews.reply}</strong>
                    <p>{r.reply}</p>
                  </div>
                )}
                <footer>
                  <span>
                    <strong>{r.author}</strong> · {r.when}
                  </span>
                  <Stars n={r.rating} />
                </footer>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="section-tight">
        <div className="container">
          <div className="opinion">
            <div>
              <span className="eyebrow">{t.reviews.eyebrow}</span>
              <h2>
                {t.reviews.cta[0]}
                <em>{t.reviews.cta[1]}</em>
              </h2>
              <p>{t.reviews.ctaText}</p>
              {g.writeReviewUrl && (
                <a className="btn btn-gold" href={g.writeReviewUrl} target="_blank" rel="noreferrer">
                  {t.reviews.google}
                </a>
              )}
            </div>
            <FeedbackForm />
          </div>
        </div>
      </section>
    </>
  );
}
