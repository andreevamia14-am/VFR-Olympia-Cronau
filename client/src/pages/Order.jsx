import { useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { useI18n } from '../i18n/I18nProvider.jsx';
import { useT, seedPhoto } from '../i18n/olympia.js';
import { useMenu, useSite } from '../lib/SiteProvider.jsx';
import { api } from '../lib/api.js';
import { storage } from '../lib/storage.js';
import { Crumb } from '../components/Layout.jsx';
import { Pic } from './Home.jsx';
import { AllergenKey } from './Menu.jsx';

// "Speisekarte & Abholung": the whole menu with a pickup basket next to it (one page, as in the design).

const CART_KEY = 'cart';
const fmt = (m) => `${String(Math.floor(m / 60)).padStart(2, '0')}:${String(m % 60).padStart(2, '0')}`;

// Menu categories grouped into the tabs of the design. Categories added later in the admin get their own tab.
const GROUPS = [
  {
    id: 'vorspeisen',
    slugs: ['suppe', 'vorspeisen'],
    name: { de: 'Vorspeisen', en: 'Starters', mk: 'Предјадења' },
    note: {
      de: 'Zum Teilen oder als Start',
      en: 'To share or to start',
      mk: 'За делење или за почеток',
    },
  },
  {
    id: 'salate',
    slugs: ['salate'],
    name: { de: 'Salate', en: 'Salads', mk: 'Салати' },
  },
  {
    id: 'haupt',
    slugs: ['international', 'balkan'],
    name: { de: 'Hauptgerichte', en: 'Mains', mk: 'Главни јадења' },
  },
  {
    id: 'steaks',
    slugs: ['rumpsteaks', 'fisch'],
    name: { de: 'Steaks & Fisch', en: 'Steaks & fish', mk: 'Стекови и риба' },
  },
  {
    id: 'pasta',
    slugs: ['pasta', 'vegetarisch'],
    name: {
      de: 'Pasta & Vegetarisch',
      en: 'Pasta & vegetarian',
      mk: 'Тестенини и вегетаријанско',
    },
  },
  {
    id: 'kinder',
    slugs: ['kinder'],
    name: { de: 'Kinder', en: 'Kids', mk: 'Деца' },
  },
  {
    id: 'beilagen',
    slugs: ['beilagen', 'sossen'],
    name: {
      de: 'Beilagen & Soßen',
      en: 'Sides & sauces',
      mk: 'Прилози и сосови',
    },
  },
  {
    id: 'dessert',
    slugs: ['dessert'],
    name: { de: 'Desserts', en: 'Desserts', mk: 'Десерти' },
  },
];

// Drinks are not shown on the website menu – only food, as on the food pages of the printed menu.
const DRINKS = [
  'heisse-getraenke',
  'alkoholfrei',
  'saefte',
  'fassbier',
  'flaschenbier',
  'spirituosen',
  'likoere',
  'whisky',
  'aperitifs',
  'sekt',
  'weisswein',
  'rosewein',
  'rotwein',
];

// Digital menu card: the food menu set like a printed card (no ordering buttons, no PDF scans).
function DigitalCard({ groups, groupName, onOrder }) {
  const { tx, price, lang } = useI18n();
  const t = useT();
  return (
    <section className="section-tight">
      <div className="container">
        <div className="menu-card">
          <header className="menu-card-head">
            <span className="eyebrow">VfR · Kronau</span>
            <h2>
              Clubhaus <em>Olympia</em>
            </h2>
            <p className="muted">{t.menu.cardIntro}</p>
          </header>
          {groups.map((g) => (
            <section key={g.id} className="menu-card-group">
              <h3 className="menu-card-title">
                <span>{groupName(g)}</span>
              </h3>
              {g.cats.map((c) => (
                <div key={c._id} className="menu-card-cat">
                  {(g.cats.length > 1 || tx(c.description)) && (
                    <p className="menu-card-sub">
                      {g.cats.length > 1 && <strong>{tx(c.name)}</strong>}
                      {tx(c.description) && <span>{tx(c.description)}</span>}
                    </p>
                  )}
                  <ul>
                    {c.dishes.map((d) => (
                      <li key={d._id} className={d.available ? '' : 'soldout'}>
                        <div className="menu-card-line">
                          {d.number && <span className="menu-card-no">{d.number}</span>}
                          <span className="menu-card-name">
                            {tx(d.name)}
                            {d.vegetarian && <span className="badge">V</span>}
                            {d.allergens && <sup>{d.allergens}</sup>}
                          </span>
                          <span className="m-dots" aria-hidden="true" />
                          <span className="menu-card-price">
                            {typeof d.seniorPrice === 'number' && (
                              <>
                                <small>{t.menu.portion.senior}</small> {price(d.seniorPrice)} · <small>{t.menu.portion.normal}</small>{' '}
                              </>
                            )}
                            {price(d.price)}
                          </span>
                        </div>
                        {tx(d.description) && <p>{tx(d.description)}</p>}
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </section>
          ))}
          <AllergenKey />
        </div>
        <div className="card-cta">
          <button type="button" className="btn btn-green btn-lg" onClick={onOrder} lang={lang}>
            {t.menu.cardOrder} →
          </button>
        </div>
      </div>
    </section>
  );
}

function loadCart() {
  try {
    return JSON.parse(storage.get(CART_KEY)) || {};
  } catch {
    return {};
  }
}

// Pickup times every 15 minutes from the earliest ready time until last orders.
function timeOptions(status, leadMinutes) {
  if (!status?.openNow) return [];
  const out = [];
  const start = Math.ceil((status.nowMinutes + leadMinutes) / 15) * 15;
  for (let m = start; m <= status.orderUntilMinutes + leadMinutes; m += 15) out.push(fmt(m));
  return out;
}

// "+" button or − n + stepper for one portion of a dish.
function AddControl({ label, qty, onChange }) {
  const { s } = useI18n();
  return qty ? (
    <div className="m-stepper">
      <button type="button" aria-label="−" onClick={() => onChange(-1)}>
        −
      </button>
      <strong>{qty}</strong>
      <button type="button" aria-label="+" onClick={() => onChange(1)}>
        +
      </button>
    </div>
  ) : (
    <button type="button" className="m-plus" aria-label={`${label}: ${s.order.add}`} onClick={() => onChange(1)}>
      +
    </button>
  );
}

// Dishes with a Seniorenportion show two prices, each with its own "+" (cart keys "id" and "id:s").
function DishLine({ dish, orderable, cart, onChange }) {
  const { s, tx, price } = useI18n();
  const t = useT();
  const soldOut = !dish.available;
  const hasSenior = typeof dish.seniorPrice === 'number';
  const canAdd = orderable && !soldOut;
  return (
    <li className={`m-row ${soldOut ? 'soldout' : ''} ${hasSenior ? 'has-portions' : ''}`}>
      <div className="m-row-main">
        <div className="m-row-title">
          <h4>
            {tx(dish.name)}
            {dish.vegetarian && (
              <span className="badge" title="vegetarisch">
                V
              </span>
            )}
            {dish.allergens && <span className="allergens">{dish.allergens}</span>}
          </h4>
          <span className="m-dots" aria-hidden="true" />
          {!hasSenior && <span className="m-price">{price(dish.price)}</span>}
        </div>
        {tx(dish.description) && <p>{tx(dish.description)}</p>}
        {hasSenior && (
          <div className="m-portions">
            {[
              ['senior', `${dish._id}:s`, dish.seniorPrice, dish.seniorNote],
              ['normal', dish._id, dish.price, dish.normalNote],
            ].map(([kind, key, p, note]) => (
              <div key={kind} className="m-portion">
                <span className="m-portion-label">
                  {t.menu.portion[kind]}
                  {note && <small> · {note}</small>}
                </span>
                <span className="m-price">{price(p)}</span>
                {canAdd && <AddControl label={`${tx(dish.name)} (${t.menu.portion[kind]})`} qty={cart[key]} onChange={(d) => onChange(key, d)} />}
              </div>
            ))}
          </div>
        )}
      </div>
      {soldOut ? (
        <span className="m-note">{s.order.soldOut}</span>
      ) : !orderable ? (
        <span className="m-plus-placeholder" title={t.menu.notOrderable} />
      ) : hasSenior ? (
        <span className="m-plus-placeholder" />
      ) : (
        <AddControl label={tx(dish.name)} qty={cart[dish._id]} onChange={(d) => onChange(dish._id, d)} />
      )}
    </li>
  );
}

export default function Order() {
  const { s, tx, price, time, lang } = useI18n();
  const t = useT();
  const { site } = useSite();
  const menu = useMenu();
  const [cart, setCart] = useState(loadCart); // { dishId: quantity }
  const [when, setWhen] = useState('asap');
  const [customer, setCustomer] = useState({
    name: '',
    phone: '',
    email: '',
    notes: '',
  });
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [placed, setPlaced] = useState(null);
  const [checking, setChecking] = useState(false);
  const [active, setActive] = useState('vorspeisen');
  // ?ansicht=karte opens the digital menu card (the printed pages), otherwise the menu list with ordering.
  const [params, setParams] = useSearchParams();
  const view = params.get('ansicht') === 'karte' ? 'card' : 'order';
  const setView = (v) => {
    setParams(v === 'card' ? { ansicht: 'karte' } : {}, { replace: true });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const categories = useMemo(() => (menu || []).filter((c) => c.dishes.length && !DRINKS.includes(c.slug)), [menu]);
  const groups = useMemo(() => {
    const used = new Set();
    const out = GROUPS.map((g) => {
      const cats = g.slugs.map((slug) => categories.find((c) => c.slug === slug)).filter(Boolean);
      cats.forEach((c) => used.add(c._id));
      return { ...g, cats };
    }).filter((g) => g.cats.length);
    categories.filter((c) => !used.has(c._id)).forEach((c) => out.push({ id: c.slug, name: c.name, cats: [c] }));
    return out;
  }, [categories]);
  const orderableDishes = useMemo(
    () =>
      Object.fromEntries(
        categories
          .filter((c) => c.orderable)
          .flatMap((c) => c.dishes)
          .map((d) => [d._id, d]),
      ),
    [categories],
  );

  useEffect(() => storage.set(CART_KEY, JSON.stringify(cart)), [cart]);

  // Highlights the tab of the section being read: the last group whose top has passed the sticky tab bar.
  useEffect(() => {
    if (!groups.length) return undefined;
    let frame = 0;
    const update = () => {
      frame = 0;
      const line = 180; // header + tab bar + a little air
      let current = groups[0].id;
      for (const g of groups) {
        const el = document.getElementById(`karte-${g.id}`);
        if (el && el.getBoundingClientRect().top <= line) current = g.id;
      }
      setActive(current);
    };
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    update();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    return () => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
      if (frame) cancelAnimationFrame(frame);
    };
  }, [groups, view]);

  // Keeps the highlighted tab visible in the (horizontally scrolling) tab bar on phones.
  useEffect(() => {
    const tab = document.querySelector(`.menu-tabs a[data-tab="${active}"]`);
    const bar = tab?.parentElement;
    if (tab && bar && bar.scrollWidth > bar.clientWidth) {
      bar.scrollTo({ left: tab.offsetLeft - bar.clientWidth / 2 + tab.clientWidth / 2, behavior: 'smooth' });
    }
  }, [active]);

  const ordering = site?.ordering || {};
  const status = site?.status;
  const canOrder = ordering.enabled && status?.openNow && status.nowMinutes <= status.orderUntilMinutes;

  // Cart keys: "<dishId>" for the normal portion, "<dishId>:s" for the Seniorenportion.
  const lines = Object.entries(cart)
    .map(([key, q]) => {
      const [id, portion] = key.split(':');
      const dish = orderableDishes[id];
      const senior = portion === 's' && typeof dish?.seniorPrice === 'number';
      return dish && q > 0 && (portion !== 's' || senior) ? { key, dish, senior, unit: senior ? dish.seniorPrice : dish.price, quantity: q } : null;
    })
    .filter(Boolean);
  const total = lines.reduce((sum, l) => sum + l.unit * l.quantity, 0);
  const count = lines.reduce((n, l) => n + l.quantity, 0);

  const change = (id, delta) =>
    setCart((c) => {
      const q = Math.max(0, Math.min(50, (c[id] || 0) + delta));
      const next = { ...c, [id]: q };
      if (!q) delete next[id];
      return next;
    });

  // Back from Stripe's payment page: ?bezahlt=<session> after paying, ?abgebrochen=1 after cancelling.
  const paidSession = params.get('bezahlt');
  const payCancelled = params.get('abgebrochen') === '1';
  useEffect(() => {
    if (!paidSession) return;
    let alive = true;
    setChecking(true);
    api
      .get(`/orders/checkout/${encodeURIComponent(paidSession)}`)
      .then((res) => {
        if (!alive) return;
        setPlaced(res);
        if (res.paid) setCart({});
        else setError(t.menu.payPending);
      })
      .catch(() => alive && setError(t.menu.payPending))
      .finally(() => alive && setChecking(false));
    return () => {
      alive = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [paidSession]);

  async function placeOrder(e) {
    e.preventDefault();
    setError('');
    setBusy(true);
    try {
      const res = await api.post('/orders', {
        mode: 'pickup',
        time: when,
        items: lines.map((l) => ({ dish: l.dish._id, quantity: l.quantity, portion: l.senior ? 'senior' : 'normal' })),
        customer,
        notes: customer.notes,
        language: lang,
      });
      // With online payment the guest pays on Stripe's page first; the cart stays until the payment is confirmed.
      if (res.checkoutUrl) {
        window.location.assign(res.checkoutUrl);
        return;
      }
      setPlaced(res);
      setCart({});
      setBusy(false);
    } catch (err) {
      setError(err.status && (err.status < 500 || err.status === 502) ? err.message : s.errors.generic);
      setBusy(false);
    }
  }

  const setC = (k) => (e) => setCustomer((c) => ({ ...c, [k]: e.target.value }));
  const groupName = (g) => g.name[lang] || g.name.de || tx(g.name);

  return (
    <>
      <section className="page-top">
        <div className="container">
          <Crumb label={t.menu.crumb} />
          <div className="page-top-row">
            <div>
              <h1>
                {t.menu.title[0]}
                <em>{t.menu.title[1]}</em>
              </h1>
              <p className="muted">{t.menu.intro}</p>
            </div>
            <div className="pill-row">
              {t.menu.chips(ordering.pickupMinutes || 25, site?.onlinePayment).map((c) => (
                <span key={c} className="pill">
                  {c}
                </span>
              ))}
              {site?.menuPdf && (
                <a
                  className="pill pill-dark"
                  href={site.menuPdf}
                  target="_blank"
                  rel="noreferrer"
                  download="Speisekarte-VfR-Clubhaus-Olympia.pdf"
                >
                  {t.menu.pdf} ↓
                </a>
              )}
            </div>
          </div>
        </div>
      </section>

      <div className="container menu-photos">
        <Pic src={seedPhoto('balkanplatte')} label="Balkanplatte" />
        <Pic src={seedPhoto('garnelen-spiesse-2')} label="Garnelen-Spieße" />
      </div>

      <div className="container view-toggle" role="tablist">
        {['order', 'card'].map((v) => (
          <button key={v} type="button" role="tab" aria-selected={view === v} onClick={() => setView(v)}>
            {t.menu.views[v]}
          </button>
        ))}
      </div>

      {view === 'card' ? (
        <DigitalCard groups={groups} groupName={groupName} onOrder={() => setView('order')} />
      ) : (
        <>
          <nav className="menu-tabs" aria-label={s.menu.title}>
            <div className="container">
              {groups.map((g) => (
                <a
                  key={g.id}
                  href={`#karte-${g.id}`}
                  data-tab={g.id}
                  className={active === g.id ? 'on' : ''}
                  onClick={(e) => {
                    e.preventDefault();
                    document.getElementById(`karte-${g.id}`)?.scrollIntoView({ behavior: 'smooth' });
                  }}
                >
                  {groupName(g)}
                </a>
              ))}
            </div>
          </nav>

          <section className="section-tight">
            <div className="container order-grid">
              <div>
                {!menu && <div className="loading">…</div>}
                {groups.map((g) => (
                  <section key={g.id} id={`karte-${g.id}`} data-group={g.id} className="m-group">
                    <header className="m-group-head">
                      <h2>{groupName(g)}</h2>
                      {g.note && <span className="muted">{g.note[lang] || g.note.de}</span>}
                    </header>
                    {g.cats.map((c) => (
                      <div key={c._id} className="m-cat">
                        {g.cats.length > 1 && (
                          <h3 className="m-cat-name">
                            {tx(c.name)}
                            {tx(c.description) && <small> · {tx(c.description)}</small>}
                          </h3>
                        )}
                        {g.cats.length === 1 && tx(c.description) && <p className="m-cat-desc">{tx(c.description)}</p>}
                        {!c.orderable && !tx(c.description) && <p className="m-cat-desc">{t.menu.notOrderable}</p>}
                        <ul className="m-list">
                          {c.dishes.map((d) => (
                            <DishLine
                              key={d._id}
                              dish={d}
                              orderable={c.orderable}
                              cart={cart}
                              onChange={change}
                            />
                          ))}
                        </ul>
                      </div>
                    ))}
                  </section>
                ))}
                {menu && <AllergenKey />}
              </div>

              <aside className="basket" id="warenkorb" aria-label={t.menu.your}>
                <header>
                  <h2>{t.menu.your}</h2>
                  <span className="pill gold">{t.menu.items(count)}</span>
                </header>
                {checking ? (
                  <div className="basket-body success-box">
                    <p className="muted">{t.menu.checking}</p>
                  </div>
                ) : placed ? (
                  <div className="basket-body success-box">
                    <div className="check-icon">✓</div>
                    <h3>{placed.paid ? t.menu.paidThanks : s.order.thanks}</h3>
                    <p>
                      {s.order.orderNo}: <strong>#{placed.number}</strong>
                      <br />
                      {t.menu.total}: <strong>{price(placed.total)}</strong>
                    </p>
                    {error ? <p className="form-error">{error}</p> : <p className="muted">{placed.paid ? t.menu.paidText : s.order.thanksText}</p>}
                    <button
                      type="button"
                      className="btn btn-outline-dark"
                      onClick={() => {
                        setPlaced(null);
                        setError('');
                        setParams({}, { replace: true });
                      }}
                    >
                      {s.order.newOrder}
                    </button>
                  </div>
                ) : (
                  <form className="basket-body" onSubmit={placeOrder}>
                    {lines.length === 0 ? (
                      <p className="muted">{t.menu.empty}</p>
                    ) : (
                      <ul className="basket-lines">
                        {lines.map((l) => (
                          <li key={l.key}>
                            <div className="m-stepper small">
                              <button type="button" aria-label="−" onClick={() => change(l.key, -1)}>
                                −
                              </button>
                              <strong>{l.quantity}</strong>
                              <button type="button" aria-label="+" onClick={() => change(l.key, 1)}>
                                +
                              </button>
                            </div>
                            <span>
                              {tx(l.dish.name)}
                              {l.senior && <small className="basket-portion"> · {t.menu.portion.senior}</small>}
                            </span>
                            <span>{price(l.unit * l.quantity)}</span>
                          </li>
                        ))}
                      </ul>
                    )}
                    <div className="basket-total">
                      <span>{t.menu.total}</span>
                      <strong>{price(total)}</strong>
                    </div>
                    <label className="field">
                      <span>{t.menu.pickupTime}</span>
                      <select value={when} onChange={(e) => setWhen(e.target.value)}>
                        <option value="asap">
                          {s.order.asap} (ca. {ordering.pickupMinutes || 25} Min.)
                        </option>
                        {timeOptions(status, ordering.pickupMinutes || 25).map((o) => (
                          <option key={o} value={o}>
                            {time(o)}
                          </option>
                        ))}
                      </select>
                    </label>
                    <label className="field">
                      <span>{t.menu.name}</span>
                      <input required autoComplete="name" placeholder={t.menu.namePh} value={customer.name} onChange={setC('name')} />
                    </label>
                    <label className="field">
                      <span>{t.menu.phone}</span>
                      <input
                        required
                        type="tel"
                        autoComplete="tel"
                        placeholder={t.menu.phonePh}
                        value={customer.phone}
                        onChange={setC('phone')}
                      />
                    </label>
                    <label className="field">
                      <span>{t.menu.email}</span>
                      <input
                        type="email"
                        autoComplete="email"
                        placeholder="name@example.com"
                        value={customer.email}
                        onChange={setC('email')}
                      />
                    </label>
                    <label className="field">
                      <span>{t.menu.note}</span>
                      <input maxLength={500} placeholder={t.menu.notePh} value={customer.notes} onChange={setC('notes')} />
                    </label>
                    {payCancelled && !error && <p className="form-error">{t.menu.payCancelled}</p>}
                    {error && <p className="form-error">{error}</p>}
                    <button type="submit" className="btn btn-green btn-block" disabled={!lines.length || !canOrder || busy}>
                      {site?.onlinePayment ? (busy ? t.menu.paying : t.menu.payOnline) : t.menu.place}
                      {lines.length > 0 && !busy && ` · ${price(total)}`}
                    </button>
                    {!canOrder && site && <p className="basket-note">{t.menu.closed}</p>}
                    <p className="basket-note">
                      {(site?.onlinePayment ? t.menu.payOnlineNote : t.menu.payNote)(
                        site ? `${site.contact.street}, ${site.contact.zip} ${site.contact.city}` : '',
                      )}
                    </p>
                  </form>
                )}
              </aside>
            </div>
          </section>
        </>
      )}

      {count > 0 && !placed && (
        <a href="#warenkorb" className="btn btn-green cart-fab">
          {t.menu.your} ({count}) · {price(total)}
        </a>
      )}
    </>
  );
}
