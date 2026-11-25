import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { useI18n } from '../i18n/I18nProvider.jsx';
import { useSite, telHref, todayIso } from '../lib/SiteProvider.jsx';
import { api } from '../lib/api.js';
import Photo from '../components/Photo.jsx';
import { ContactDetails, HoursTable, MapCard, hoursText } from '../components/Contact.jsx';

const Stars = ({ n }) => <span className="stars">{'★'.repeat(n) + '☆'.repeat(5 - n)}</span>;

function Paragraphs({ text }) {
  return String(text || '')
    .split(/\n\s*\n/)
    .map((p, i) => <p key={i}>{p}</p>);
}

// Fades content in as it scrolls into view (CSS skips the animation for reduced motion).
function Reveal({ children, className = '', delay = 0 }) {
  const ref = useRef(null);
  const [shown, setShown] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el || !('IntersectionObserver' in window)) return setShown(true);
    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setShown(true);
          io.disconnect();
        }
      },
      { rootMargin: '0px 0px -8% 0px' }
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);
  return (
    <div ref={ref} className={`reveal ${shown ? 'in' : ''} ${className}`} style={{ transitionDelay: `${delay}ms` }}>
      {children}
    </div>
  );
}

// Rotating round stamp in the hero.
function Stamp() {
  return (
    <div className="stamp" aria-hidden="true">
      <svg viewBox="0 0 200 200">
        <defs>
          <path id="stamp-circle" d="M100 100 m-74 0 a74 74 0 1 1 148 0 a74 74 0 1 1 -148 0" />
        </defs>
        <text>
          <textPath href="#stamp-circle">VfR Clubhaus · Olympia · Kronau · Biergarten ·</textPath>
        </text>
      </svg>
      <span>VfR</span>
    </div>
  );
}

function Hero({ site }) {
  const { s, tx, time, num } = useI18n();
  const hero = site.content.hero;
  const today = site.status?.today;
  const title = tx(hero.title).trim();
  // The last word of the title is set in gold italics.
  const cut = title.lastIndexOf(' ');
  return (
    <section className="hero hero-split">
      <div className="container hero-inner">
        <div className="hero-media">
          {hero.image && <img src={hero.image} alt="" />}
          <Stamp />
          <dl className="hero-facts">
            {s.events.facts.map(([n, label]) => (
              <div key={label}>
                <dt>{n}</dt>
                <dd>{label}</dd>
              </div>
            ))}
          </dl>
        </div>
        <div className="hero-copy">
          <span className={`live-pill ${today?.closed ? 'closed' : ''}`}>
            <i />
            {today?.closed ? s.home.closedToday : s.home.openToday}
            {!today?.closed && today && ` · ${hoursText(today, time)}`}
          </span>
          {tx(hero.eyebrow) && <span className="eyebrow">{tx(hero.eyebrow)}</span>}
          <h1>
            {cut > 0 ? (
              <>
                {title.slice(0, cut)} <em>{title.slice(cut + 1)}</em>
              </>
            ) : (
              title
            )}
          </h1>
          <p className="lead">{tx(hero.text)}</p>
          <div className="hero-actions">
            <Link to="/reservieren" className="btn btn-gold btn-lg">
              {s.nav.book}
            </Link>
            <Link to="/speisekarte" className="btn btn-outline btn-lg">
              {s.home.viewMenu}
            </Link>
          </div>
        </div>
      </div>
      <div className="container hero-bar">
        <span>
          {site.contact.street}, {site.contact.zip} {site.contact.city}
        </span>
        <a href={telHref(site.contact.phone)}>
          {s.home.call}: <strong>{site.contact.phone}</strong>
        </a>
        {site.google?.rating && (
          <span>
            <span className="star">★</span> {num(site.google.rating)} {s.home.onGoogle}
          </span>
        )}
        <a href="#klassiker" className="hero-scroll">
          {s.home.scroll} ↓
        </a>
      </div>
    </section>
  );
}

// Endless strip with the names of the house specialities.
function Marquee({ dishes }) {
  const { tx, lang } = useI18n();
  // "2 ražnjića" is a counted form; without the number Serbian, Croatian and Bosnian need the original "Ražnjići".
  const label = (d) => (/^\d/.test(tx(d.name)) && ['sr', 'hr', 'bs'].includes(lang) ? d.name.de : tx(d.name));
  // Dishes with a photo or a fixed name (Cevapcici …); drinks are left out (see Home: only orderable categories).
  const names = [...new Set(dishes.filter((d) => d.lockName || d.image).map((d) => label(d).replace(/^\d+\s+| \(.*\)| (mit|with|со) .*/g, '')))];
  if (names.length < 3) return null;
  return (
    <div className="marquee" aria-hidden="true">
      <div className="marquee-track">
        {[...names, ...names].map((name, i) => (
          <span key={i}>
            {name}
            <b>✦</b>
          </span>
        ))}
      </div>
    </div>
  );
}

function Signature({ site, dishes }) {
  const { s, tx, price } = useI18n();
  // Dishes with a photo, most substantial first; the hero photo is not repeated.
  const picks = dishes
    .filter((d) => d.image && d.image !== site.content.hero.image)
    .sort((a, b) => b.price - a.price)
    .slice(0, 5);
  if (!picks.length) return null;
  return (
    <section className="section signature" id="klassiker">
      <div className="container">
        <Reveal className="section-head">
          <div>
            <span className="eyebrow">{s.home.signatureEyebrow}</span>
            <h2>{s.home.signatureTitle}</h2>
            <p className="muted">{s.home.signatureText}</p>
          </div>
          <Link to="/speisekarte" className="btn btn-green">
            {s.home.fullMenu} →
          </Link>
        </Reveal>
        <div className="dish-grid">
          {picks.map((d, i) => (
            <Reveal key={d._id} delay={i * 80} className="dish-cell">
              <Link to="/speisekarte" className="dish-tile">
                <img src={d.image} alt={tx(d.name)} loading="lazy" />
                <span className="price-tag">{price(d.price)}</span>
                <div className="dish-tile-body">
                  <h3>{tx(d.name)}</h3>
                  {tx(d.description) && <p>{tx(d.description)}</p>}
                </div>
              </Link>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}

function Welcome({ site }) {
  const { s, tx } = useI18n();
  const w = site.content.welcome;
  const links = ['/speisekarte', '/bestellen', '/feiern'];
  return (
    <section className="section welcome">
      <div className="container">
        {w.visible && (
          <Reveal className="welcome-intro">
            <span className="eyebrow">{tx(w.eyebrow)}</span>
            <h2>{tx(w.title)}</h2>
            <div className="muted">
              <Paragraphs text={tx(w.text)} />
            </div>
          </Reveal>
        )}
        <div className="cards-3">
          {s.home.cards.map((c, i) => (
            <Reveal key={c.title} delay={i * 100}>
              <Link to={links[i]} className="feature-card">
                <Photo src={w.cardImages?.[i]} label={c.photo} />
                <div className="feature-card-body">
                  <span className="feature-num">0{i + 1}</span>
                  <h3>{c.title}</h3>
                  <p>{c.text}</p>
                  <span className="link-arrow">{c.link} →</span>
                </div>
              </Link>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}

function SeasonAndLunch({ site }) {
  const { s, tx, price, time } = useI18n();
  const season = site.content.seasonal;
  const lunch = site.lunch;
  return (
    <section className="section tint">
      <div className="container split" style={{ alignItems: 'center' }}>
        <Reveal>
          {season.visible && (
            <>
              <span className="eyebrow">{tx(season.eyebrow)}</span>
              <h2>{tx(season.title)}</h2>
              <p className="muted">{tx(season.text)}</p>
              <Link to="/speisekarte" className="btn btn-green">
                {s.home.kale}
              </Link>
            </>
          )}
        </Reveal>
        {lunch?.items?.length > 0 ? (
          <div className="lunch-card">
            <header>
              <h3>{s.home.lunch}</h3>
              <span className="muted" style={{ fontSize: '0.8rem' }}>
                {s.home.week} {lunch.week} · {s.home.monFri}, {time(lunch.from)} – {time(lunch.to)}
              </span>
            </header>
            {[...lunch.items]
              .sort((a, b) => a.day - b.day)
              .map((item) => (
                <div className="lunch-row" key={item.day}>
                  <span>
                    <strong>{s.days[item.day]}</strong> · {tx(item.dish)}
                  </span>
                  <span>{price(item.price)}</span>
                </div>
              ))}
          </div>
        ) : (
          season.image && (
            <Reveal delay={120}>
              <Photo src={season.image} label={tx(season.title)} className="arch" />
            </Reveal>
          )
        )}
      </div>
    </section>
  );
}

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

function ReviewForm({ onClose }) {
  const { s, lang } = useI18n();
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
      <div className="review-form card success-box">
        <div className="check-icon">✓</div>
        <p>{s.reviews.thanks}</p>
        <button type="button" className="btn btn-outline" onClick={onClose}>
          OK
        </button>
      </div>
    );
  }

  return (
    <form className="review-form card" onSubmit={submit}>
      <h3>{s.reviews.formTitle}</h3>
      <div className="field">
        <span>{s.reviews.stars}</span>
        <StarPicker value={form.rating} onChange={(rating) => setForm((f) => ({ ...f, rating }))} />
      </div>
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
      <div className="review-form-actions">
        <button type="button" className="btn btn-outline" onClick={onClose}>
          {s.reviews.cancel}
        </button>
        <button type="submit" className="btn btn-green" disabled={busy}>
          {s.reviews.send}
        </button>
      </div>
    </form>
  );
}

// Reviews written on the website (after approval) plus Google quotes the owners picked in the admin.
function Reviews({ site }) {
  const { s, tx, num, monthYear } = useI18n();
  const [data, setData] = useState(null);
  const [writing, setWriting] = useState(false);
  const [showAll, setShowAll] = useState(false);
  const g = site.google || {};

  useEffect(() => {
    api
      .get('/reviews')
      .then(setData)
      .catch(() => setData({ reviews: [], count: 0, average: null }));
  }, []);

  const items = [
    ...(data?.reviews || []).map((r) => ({ id: r._id, author: r.name, rating: r.rating, text: r.text, reply: r.reply, when: monthYear(new Date(r.createdAt)) })),
    ...(site.reviews || []).map((r, i) => ({ id: `g${i}`, author: r.author, rating: r.rating, text: tx(r.text), when: `${tx(r.when)} · Google` })),
  ];
  const shown = showAll ? items : items.slice(0, 6);
  const average = data?.count ? data.average : g.rating;
  const count = data?.count || g.reviewCount;

  return (
    <section className="section reviews" id="bewertungen">
      <div className="container">
        <div className="reviews-head">
          <div>
            <span className="eyebrow">{s.reviews.eyebrow}</span>
            <h2 style={{ margin: 0 }}>{s.reviews.title}</h2>
          </div>
          <div className="reviews-actions">
            {average && (
              <div className="rating-box">
                <span className="big">{num(average)}</span>
                <div>
                  <Stars n={Math.round(average)} />
                  {count ? (
                    <div className="muted" style={{ fontSize: '0.78rem' }}>
                      {s.reviews.based(count)}
                    </div>
                  ) : null}
                </div>
              </div>
            )}
            {!writing && (
              <button type="button" className="btn btn-gold" onClick={() => setWriting(true)}>
                ★ {s.reviews.write}
              </button>
            )}
          </div>
        </div>

        {writing && <ReviewForm onClose={() => setWriting(false)} />}

        {data && !items.length && !writing && <p className="reviews-empty">{s.reviews.empty}</p>}

        {items.length > 0 && (
          <div className="review-grid">
            {shown.map((r, i) => (
              <article className="review" key={r.id}>
                <Stars n={r.rating} />
                <blockquote>„{r.text}“</blockquote>
                {r.reply && (
                  <div className="review-reply">
                    <strong>{s.reviews.reply}</strong>
                    <p>{r.reply}</p>
                  </div>
                )}
                <div className="review-author">
                  <span className="avatar" style={{ background: ['#14263d', '#8a5a1b', '#4f6f99'][i % 3] }}>
                    {r.author?.[0]}
                  </span>
                  <div>
                    <strong>{r.author}</strong>
                    <div className="muted">{r.when}</div>
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}

        <div className="reviews-foot">
          {items.length > shown.length ? (
            <button type="button" className="btn btn-outline" onClick={() => setShowAll(true)}>
              {s.reviews.more}
            </button>
          ) : (
            <span />
          )}
          {g.writeReviewUrl && (
            <a className="google-link" href={g.writeReviewUrl} target="_blank" rel="noreferrer">
              {s.reviews.google} ↗
            </a>
          )}
        </div>
      </div>
    </section>
  );
}

function Instagram({ site, gallery }) {
  const { s } = useI18n();
  const handle = site.social?.instagram;
  if (!handle) return null;
  const url = `https://www.instagram.com/${handle}/`;
  const tones = ['', 'gold', '', 'light', '', 'gold'];
  return (
    <section className="section white">
      <div className="container">
        <div className="reviews-head">
          <div className="insta-head" style={{ margin: 0 }}>
            <span className="insta-logo">VfR</span>
            <div>
              <span className="eyebrow" style={{ marginBottom: 4 }}>
                Instagram
              </span>
              <strong style={{ fontSize: '1.1rem' }}>@{handle}</strong>
            </div>
          </div>
          <div className="event-actions">
            <a className="btn btn-green" href={url} target="_blank" rel="noreferrer">
              {s.home.instagramFollow}
            </a>
            {site.social?.facebook && (
              <a className="btn btn-outline" href={site.social.facebook} target="_blank" rel="noreferrer">
                Facebook
              </a>
            )}
          </div>
        </div>
        <div className="insta-grid">
          {s.home.posts.map((p, i) => (
            <a key={p} href={url} target="_blank" rel="noreferrer" aria-label={`Instagram: ${p}`}>
              <Photo src={gallery[i + 3]?.url} tone={tones[i]}>
                {!gallery[i + 3] && <span className="photo-label">Post: {p}</span>}
              </Photo>
            </a>
          ))}
        </div>
        <div className="reviews-foot">
          <span className="muted">{s.home.instagramNote}</span>
          <Link to="/galerie" className="link-arrow">
            {s.home.toGallery} →
          </Link>
        </div>
      </div>
    </section>
  );
}

function Events({ site, gallery }) {
  const { s, tx } = useI18n();
  const e = site.content.events;
  if (!e.visible) return null;
  const photo = e.image || gallery.find((p) => p.category === 'parties' || p.category === 'rooms')?.url;
  return (
    <section className="events dark" id="feiern">
      {photo && <img className="events-bg" src={photo} alt="" loading="lazy" />}
      <div className="container">
        <Reveal className="events-card">
          <span className="eyebrow">{tx(e.eyebrow)}</span>
          <h2>{tx(e.title)}</h2>
          <p>{tx(e.text)}</p>
          <div className="tags">
            {s.home.eventTags.map((tag) => (
              <span key={tag} className="chip">
                {tag}
              </span>
            ))}
          </div>
          <ul className="event-features">
            {s.home.eventFeatures.map((f) => (
              <li key={f}>{f}</li>
            ))}
          </ul>
          <div className="event-actions">
            <Link to="/feiern" className="btn btn-gold btn-lg">
              {s.home.eventCta}
            </Link>
            {/* Catering questions go to WhatsApp, or to the phone while no WhatsApp number is set. */}
            <Link to="/feiern?art=catering#anfrage" className="btn btn-outline btn-lg">
              {s.home.cateringCta}
            </Link>
          </div>
        </Reveal>
      </div>
    </section>
  );
}

function ContactSection({ site }) {
  const { s } = useI18n();
  return (
    <section className="section" id="kontakt">
      <div className="container split" style={{ gridTemplateColumns: '1fr 1.15fr' }}>
        <div>
          <span className="eyebrow">{s.home.contactEyebrow}</span>
          <h2>{s.home.contactTitle}</h2>
          <HoursTable hours={site.hours} />
          <ContactDetails site={site} />
        </div>
        <MapCard site={site} />
      </div>
    </section>
  );
}

// Sticky booking bar on phones (mobile design).
function MobileBooking({ site }) {
  const { s, time } = useI18n();
  const [next, setNext] = useState(null);
  useEffect(() => {
    api
      .get(`/reservations/availability?date=${todayIso()}`)
      .then((a) => setNext(a.slots.find((x) => x.available && x.time >= '17:00') || a.slots.find((x) => x.available)))
      .catch(() => {});
  }, []);
  return (
    <div className="mobile-book">
      <div>
        <strong>{next ? s.mobile.freeTonight(time(next.time)) : s.mobile.inOneMinute}</strong>
        <div className="muted">
          <a href={telHref(site.contact.phone)}>{s.mobile.call}</a>
        </div>
      </div>
      <Link to="/reservieren" className="btn btn-green btn-sm">
        {s.mobile.book}
      </Link>
    </div>
  );
}

export default function Home() {
  const { site } = useSite();
  const [gallery, setGallery] = useState([]);
  const [dishes, setDishes] = useState([]);
  useEffect(() => {
    api.get('/gallery').then(setGallery).catch(() => {});
    api
      .get('/menu')
      .then((menu) => setDishes(menu.filter((c) => c.orderable !== false).flatMap((c) => c.dishes)))
      .catch(() => {});
  }, []);

  if (!site) return <div className="loading">…</div>;
  return (
    <div className="has-mobile-book">
      {site.content.hero.visible && <Hero site={site} />}
      <Marquee dishes={dishes} />
      <Signature site={site} dishes={dishes} />
      <Welcome site={site} />
      <SeasonAndLunch site={site} />
      <Reviews site={site} />
      <Instagram site={site} gallery={gallery} />
      <Events site={site} gallery={gallery} />
      <ContactSection site={site} />
      <MobileBooking site={site} />
    </div>
  );
}
