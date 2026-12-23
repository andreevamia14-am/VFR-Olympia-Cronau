import { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useI18n } from '../i18n/I18nProvider.jsx';
import { useT, seedPhoto } from '../i18n/olympia.js';
import { useSite, todayIso } from '../lib/SiteProvider.jsx';
import { api } from '../lib/api.js';
import { hoursText } from '../components/Contact.jsx';

// Fades content in as it scrolls into view (CSS skips the animation for reduced motion).
export function Reveal({ children, className = '', delay = 0, as: Tag = 'div' }) {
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
    <Tag ref={ref} className={`reveal ${shown ? 'in' : ''} ${className}`} style={{ transitionDelay: `${delay}ms` }}>
      {children}
    </Tag>
  );
}

// "Gastfreundschaft, frisch vom Grill." → ["Gastfreundschaft,", "frisch vom Grill."]: the second part is set in italics.
export function splitTitle(title) {
  const t = String(title || '').trim();
  const cut = t.search(/[,.:!?–]\s/);
  return cut > 0 ? [t.slice(0, cut + 1), t.slice(cut + 2)] : [t, ''];
}

// Photo with a label shown while it is missing (as in the design).
export function Pic({ src, label, className = '', children }) {
  return (
    <figure className={`pic ${className}`}>
      {src ? <img src={src} alt={label || ''} loading="lazy" /> : <figcaption>{label}</figcaption>}
      {children}
    </figure>
  );
}

// Next day (from today) on which the restaurant is open.
function nextOpenDay(site) {
  const d = new Date();
  for (let i = 0; i < 8; i++) {
    const h = site.hours.find((x) => x.day === d.getDay());
    if (h && !h.closed && !(i === 0 && site.status?.today?.closed)) break;
    d.setDate(d.getDate() + 1);
  }
  return todayIso(d);
}

function Hero({ site, dishes }) {
  const { tx, time } = useI18n();
  const t = useT();
  const hero = site.content.hero;
  const today = site.status?.today;
  const [first, second] = splitTitle(tx(hero.title) || `${t.hero.title[0]} ${t.hero.title[1]}`);
  // Two small photos next to the hero text: a dish and a room set for a party.
  const thumbs = [
    { _id: 'cevapcici', image: seedPhoto('cevapcici-teller'), name: 'Cevapcici' },
    { _id: 'saal', image: seedPhoto('saal-festtafel'), name: 'Festtafel' },
  ];
  return (
    <section className="o-hero">
      {hero.image && <img className="o-hero-bg" src={hero.image} alt="" />}
      <div className="container o-hero-inner">
        <div className="o-hero-copy">
          <span className="eyebrow">{tx(hero.eyebrow) || t.hero.eyebrow}</span>
          <h1>
            {first}
            {second && (
              <>
                <br />
                <em>{second}</em>
              </>
            )}
          </h1>
          <p className="lead">{tx(hero.text) || t.hero.text}</p>
          <div className="hero-actions">
            <Link to="/reservieren" className="btn btn-gold btn-lg">
              {t.nav.book}
            </Link>
            <Link to="/speisekarte" className="btn btn-ghost btn-lg">
              {t.hero.menu}
            </Link>
          </div>
        </div>
        <div className="o-hero-side">
          <div className="o-hero-thumbs">
            {thumbs.map((d) => (
              <Pic key={d._id} src={d.image} label={tx(d.name)} />
            ))}
          </div>
          <div className="o-open-card">
            <span className="eyebrow">{today?.closed ? t.hero.closedToday : t.hero.openToday}</span>
            <strong>{today?.closed ? '—' : hoursText(today, time)}</strong>
          </div>
        </div>
      </div>
    </section>
  );
}

// Booking bar under the hero; hands date, time and guests over to the reservation page.
function QuickBook({ site }) {
  const t = useT();
  const { time } = useI18n();
  const navigate = useNavigate();
  const [date, setDate] = useState(() => nextOpenDay(site));
  const [slot, setSlot] = useState('19:00');
  const [guests, setGuests] = useState(2);
  return (
    <div className="container">
      <form
        className="quick-book"
        onSubmit={(e) => {
          e.preventDefault();
          navigate(`/reservieren?datum=${date}&zeit=${slot}&personen=${guests}`);
        }}
      >
        <div className="quick-book-title">
          <strong>{t.quick.title}</strong>
          <small>{t.quick.sub}</small>
        </div>
        <label>
          <span>{t.quick.date}</span>
          <input type="date" required min={todayIso()} value={date} onChange={(e) => setDate(e.target.value)} />
        </label>
        <label>
          <span>{t.quick.time}</span>
          <select value={slot} onChange={(e) => setSlot(e.target.value)}>
            {site.booking.slots.map((s) => (
              <option key={s} value={s}>
                {time(s)}
              </option>
            ))}
          </select>
        </label>
        <label>
          <span>{t.quick.guests}</span>
          <select value={guests} onChange={(e) => setGuests(Number(e.target.value))}>
            {Array.from({ length: 12 }, (_, i) => i + 1).map((n) => (
              <option key={n} value={n}>
                {t.quick.people(n)}
              </option>
            ))}
          </select>
        </label>
        <button type="submit" className="btn btn-green">
          {t.quick.check}
        </button>
      </form>
    </div>
  );
}

function Features() {
  const t = useT();
  return (
    <section className="o-features">
      <div className="container o-features-grid">
        {t.features.map(([title, text], i) => (
          <Reveal key={title} delay={i * 80} className="o-feature">
            <span className="o-num">0{i + 1}</span>
            <h3>{title}</h3>
            <p>{text}</p>
          </Reveal>
        ))}
      </div>
    </section>
  );
}

function Welcome({ site }) {
  const { tx } = useI18n();
  const t = useT();
  const w = site.content.welcome;
  const imgs = w.cardImages?.length ? w.cardImages : [seedPhoto('saal-festtafel'), seedPhoto('schnitzel-wiener'), seedPhoto('gastraum-mittag')];
  return (
    <section className="section o-welcome">
      <div className="container o-split">
        <div className="o-stagger">
          <Pic src={imgs[2] || imgs[0]} label="Gastraum" />
          <Pic src={imgs[0]} label="Team" />
        </div>
        <Reveal>
          <span className="eyebrow">{t.welcome.eyebrow}</span>
          <h2>
            {t.welcome.title[0]}
            <em>{t.welcome.title[1]}</em>
          </h2>
          {(tx(w.text) ? tx(w.text).split(/\n\s*\n/) : t.welcome.text).map((p) => (
            <p key={p} className="muted">
              {p}
            </p>
          ))}
          <Link to="/feiern" className="u-link">
            {t.welcome.link} →
          </Link>
        </Reveal>
      </div>
    </section>
  );
}

function Specials({ dishes }) {
  const { tx, price } = useI18n();
  const t = useT();
  // Dishes with a photo, most substantial first.
  const picks = [...dishes].filter((d) => d.image).sort((a, b) => b.price - a.price).slice(0, 3);
  if (!picks.length) return null;
  return (
    <section className="section sand">
      <div className="container">
        <div className="o-head">
          <div>
            <span className="eyebrow">{t.specials.eyebrow}</span>
            <h2>{t.specials.title}</h2>
          </div>
          <Link to="/speisekarte" className="u-link">
            {t.specials.all} →
          </Link>
        </div>
        <div className="o-cards-3">
          {picks.map((d, i) => (
            <Reveal key={d._id} delay={i * 90} as="article" className="o-dish-card">
              <Pic src={d.image} label={tx(d.name)} />
              <div className="o-dish-body">
                <div className="o-dish-title">
                  <h3>{tx(d.name)}</h3>
                  <span>{price(d.price)}</span>
                </div>
                <p>{tx(d.description)}</p>
              </div>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}

function Promos() {
  const t = useT();
  const { site } = useSite();
  return (
    <section className="section">
      <div className="container o-promos">
        <Reveal as="article" className="o-promo dark-card">
          <Pic src={seedPhoto('buffet-antipasti')} label="Buffet" />
          <div className="o-promo-body">
            <span className="eyebrow">{t.promo.events.eyebrow}</span>
            <h3>{t.promo.events.title}</h3>
            <p>{t.promo.events.text}</p>
            <Link to="/feiern#anfrage" className="arrow-link">
              {t.promo.events.link} →
            </Link>
          </div>
        </Reveal>
        <Reveal as="article" className="o-promo ochre-card" delay={100}>
          <Pic src={seedPhoto('schnitzel-wiener')} label="Essen zum Mitnehmen" />
          <div className="o-promo-body">
            <span className="eyebrow">{t.promo.pickup.eyebrow}</span>
            <h3>{t.promo.pickup.title}</h3>
            <p>{t.promo.pickup.text(site?.onlinePayment)}</p>
            <Link to="/bestellen" className="arrow-link">
              {t.promo.pickup.link} →
            </Link>
          </div>
        </Reveal>
      </div>
    </section>
  );
}

function Moments({ gallery }) {
  const t = useT();
  const photos = gallery.slice(0, 5);
  return (
    <section className="section o-moments">
      <div className="container">
        <div className="o-head">
          <h2>{t.moments.title}</h2>
          <Link to="/galerie" className="u-link">
            {t.moments.link} →
          </Link>
        </div>
        <div className="o-moments-row">
          {photos.map((p, i) => (
            <Reveal key={p._id} delay={i * 70} className={i % 2 ? 'low' : ''}>
              <Pic src={p.url} label={p.caption} />
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}

function Quote({ site }) {
  const { tx, num } = useI18n();
  const t = useT();
  const [review, setReview] = useState(null);
  useEffect(() => {
    api
      .get('/reviews')
      .then((r) => setReview(r.reviews?.find((x) => x.rating >= 4) || null))
      .catch(() => {});
  }, []);
  const google = site.reviews?.[0];
  const q = review ? { text: review.text, who: review.name, rating: review.rating } : google ? { text: tx(google.text), who: `${google.author} · Google`, rating: google.rating } : null;
  return (
    <section className="section o-quote">
      <div className="container">
        <div className="stars">★★★★★</div>
        {q ? (
          <>
            <blockquote>„{q.text}“</blockquote>
            <p className="muted">{q.who}</p>
          </>
        ) : (
          <>
            <blockquote>{t.quote.empty}</blockquote>
            {site.google?.rating && <p className="muted">{t.quote.google(num(site.google.rating), site.google.reviewCount)}</p>}
          </>
        )}
        <Link to="/bewertungen" className="u-link">
          {t.quote.all} →
        </Link>
      </div>
    </section>
  );
}

export default function Home() {
  const { site } = useSite();
  const [gallery, setGallery] = useState([]);
  const [menu, setMenu] = useState([]);
  useEffect(() => {
    api.get('/gallery').then(setGallery).catch(() => {});
    api.get('/menu').then(setMenu).catch(() => {});
  }, []);
  // Food only (drinks are on the menu page).
  const dishes = useMemo(() => menu.filter((c) => c.orderable !== false || c.slug === 'dessert').flatMap((c) => c.dishes), [menu]);

  if (!site) return <div className="loading">…</div>;
  return (
    <>
      <Hero site={site} dishes={dishes} />
      <QuickBook site={site} />
      <Features />
      <Welcome site={site} />
      <Specials dishes={dishes} />
      <Promos />
      <Moments gallery={gallery} />
      <Quote site={site} />
    </>
  );
}
