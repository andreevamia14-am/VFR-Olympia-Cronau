import { useEffect, useMemo, useRef, useState } from 'react';
import { useI18n } from '../i18n/I18nProvider.jsx';
import { useMenu, useSite } from '../lib/SiteProvider.jsx';
import { api } from '../lib/api.js';
import { storage } from '../lib/storage.js';
import CategoryNav from '../components/CategoryNav.jsx';

const CART_KEY = 'cart';
const fmt = (m) => `${String(Math.floor(m / 60)).padStart(2, '0')}:${String(m % 60).padStart(2, '0')}`;

function loadCart() {
  try {
    return JSON.parse(storage.get(CART_KEY)) || {};
  } catch {
    return {};
  }
}

// Time options: every 15 minutes from the earliest ready time until last orders.
function timeOptions(status, leadMinutes) {
  if (!status?.openNow) return [];
  const out = [];
  const start = Math.ceil((status.nowMinutes + leadMinutes) / 15) * 15;
  for (let m = start; m <= status.orderUntilMinutes + leadMinutes; m += 15) out.push(fmt(m));
  return out;
}

export default function Order() {
  const { s, tx, price, time, lang } = useI18n();
  const { site } = useSite();
  const menu = useMenu();
  const [cart, setCart] = useState(loadCart); // { dishId: quantity }
  const [chosenMode, setMode] = useState('pickup');
  const [when, setWhen] = useState('asap');
  const [step, setStep] = useState('cart');
  const [customer, setCustomer] = useState({ name: '', phone: '', email: '', address: '', notes: '' });
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [placed, setPlaced] = useState(null);
  const cartRef = useRef(null);

  const categories = useMemo(() => (menu || []).filter((c) => c.orderable && c.dishes.length), [menu]);
  const dishes = useMemo(() => Object.fromEntries(categories.flatMap((c) => c.dishes).map((d) => [d._id, d])), [categories]);

  useEffect(() => storage.set(CART_KEY, JSON.stringify(cart)), [cart]);

  const ordering = site?.ordering || {};
  // Without delivery (switched off in the admin) every order is for pickup.
  const mode = ordering.delivery ? chosenMode : 'pickup';
  const status = site?.status;
  const canOrder = ordering.enabled && status?.openNow && status.nowMinutes <= status.orderUntilMinutes;

  const lines = Object.entries(cart)
    .filter(([id, q]) => dishes[id] && q > 0)
    .map(([id, q]) => ({ dish: dishes[id], quantity: q }));
  const subtotal = lines.reduce((sum, l) => sum + l.dish.price * l.quantity, 0);
  const fee = mode === 'delivery' ? ordering.deliveryFee || 0 : 0;
  const belowMin = mode === 'delivery' && subtotal < (ordering.minDeliveryOrder || 0);
  const count = lines.reduce((n, l) => n + l.quantity, 0);

  const change = (id, delta) =>
    setCart((c) => {
      const q = Math.max(0, Math.min(50, (c[id] || 0) + delta));
      const next = { ...c, [id]: q };
      if (!q) delete next[id];
      return next;
    });

  async function placeOrder(e) {
    e.preventDefault();
    setError('');
    setBusy(true);
    try {
      const res = await api.post('/orders', {
        mode,
        time: when,
        items: lines.map((l) => ({ dish: l.dish._id, quantity: l.quantity })),
        customer,
        notes: customer.notes,
        language: lang,
      });
      setPlaced(res);
      setCart({});
      setStep('cart');
    } catch (err) {
      setError(err.status && err.status < 500 ? err.message : s.errors.generic);
    } finally {
      setBusy(false);
    }
  }

  const lead = mode === 'delivery' ? ordering.deliveryMinutes : ordering.pickupMinutes;
  const setC = (k) => (e) => setCustomer((c) => ({ ...c, [k]: e.target.value }));

  return (
    <>
      <section className="dark page-head">
        <div className="container page-head-row">
          <div>
            <span className="eyebrow">{ordering.delivery ? s.order.eyebrow : s.order.eyebrowPickup}</span>
            <h1>{s.order.title}</h1>
          </div>
          {site && (
            <div className="pill-row">
              <span className="chip">
                <span className={`dot ${canOrder ? '' : 'off'}`} />
                {canOrder ? s.order.openUntil(time(fmt(status.orderUntilMinutes))) : s.order.closedNow}
              </span>
              <span className="chip">{s.order.pickupTime(ordering.pickupMinutes)}</span>
              {ordering.delivery && <span className="chip">{s.order.deliveryTime(ordering.deliveryMinutes, price(ordering.minDeliveryOrder))}</span>}
            </div>
          )}
        </div>
      </section>

      <section className="section-tight">
        <div className="container order-layout">
          <div>
            {!menu && <div className="loading">…</div>}
            <CategoryNav categories={categories} prefix="bestellen" />
            {categories.map((c) => (
              <section key={c._id} id={`bestellen-${c.slug}`} data-id={c._id} className="order-cat">
                <h2>{tx(c.name)}</h2>
                {tx(c.description) && <p className="muted order-cat-note">{tx(c.description)}</p>}
                <div className="order-items">
                  {c.dishes.map((d) => (
                    <article className={`order-item ${d.available ? '' : 'soldout'}`} key={d._id}>
                      {d.image && <img src={d.image} alt="" loading="lazy" />}
                      <div className="order-item-text">
                        <h3>
                          {d.number && <span className="dish-no">{d.number}</span>}
                          {tx(d.name)}
                          {d.vegetarian && <span className="badge">V</span>}
                          {d.allergens && <span className="allergens">{d.allergens}</span>}
                        </h3>
                        {tx(d.description) && <p>{tx(d.description)}</p>}
                        <strong>{price(d.price)}</strong>
                      </div>
                      {!d.available ? (
                        <span className="muted" style={{ fontSize: '0.82rem' }}>
                          {s.order.soldOut}
                        </span>
                      ) : cart[d._id] ? (
                        <div className="mini-stepper">
                          <button type="button" aria-label="−" onClick={() => change(d._id, -1)}>
                            −
                          </button>
                          <strong>{cart[d._id]}</strong>
                          <button type="button" aria-label="+" onClick={() => change(d._id, 1)}>
                            +
                          </button>
                        </div>
                      ) : (
                        <button type="button" className="add-btn" aria-label={`${tx(d.name)}: ${s.order.add}`} onClick={() => change(d._id, 1)}>
                          +
                        </button>
                      )}
                    </article>
                  ))}
                </div>
              </section>
            ))}
          </div>

          <aside className="cart card" ref={cartRef} aria-label={s.order.yourOrder}>
            {placed ? (
              <div className="success-box">
                <div className="check-icon">✓</div>
                <h2>{s.order.thanks}</h2>
                <p>
                  {s.order.orderNo}: <strong>#{placed.number}</strong>
                  <br />
                  {s.order.total}: <strong>{price(placed.total)}</strong>
                </p>
                <p className="muted">{s.order.thanksText}</p>
                <button type="button" className="btn btn-outline" onClick={() => setPlaced(null)}>
                  {s.order.newOrder}
                </button>
              </div>
            ) : (
              <>
                <h2>{s.order.yourOrder}</h2>
                {ordering.delivery && (
                  <div className="segmented" style={{ width: '100%', marginBottom: 8 }}>
                    {['pickup', 'delivery'].map((m) => (
                      <button key={m} type="button" style={{ flex: 1 }} aria-pressed={mode === m} onClick={() => setMode(m)}>
                        {s.order[m]}
                      </button>
                    ))}
                  </div>
                )}

                {lines.length === 0 ? (
                  <p className="muted" style={{ padding: '16px 0' }}>
                    {s.order.empty}
                  </p>
                ) : (
                  lines.map((l) => (
                    <div className="cart-line" key={l.dish._id}>
                      <div className="mini-stepper">
                        <button type="button" aria-label="−" onClick={() => change(l.dish._id, -1)}>
                          −
                        </button>
                        <strong>{l.quantity}</strong>
                        <button type="button" aria-label="+" onClick={() => change(l.dish._id, 1)}>
                          +
                        </button>
                      </div>
                      <span>{tx(l.dish.name)}</span>
                      <span>{price(l.dish.price * l.quantity)}</span>
                    </div>
                  ))
                )}

                <div className="totals">
                  <div>
                    <span className="muted">{s.order.subtotal}</span>
                    <span>{price(subtotal)}</span>
                  </div>
                  <div>
                    <span className="muted">{s.order[mode]}</span>
                    <span>{fee ? price(fee) : s.order.free}</span>
                  </div>
                  <div className="grand">
                    <span>{s.order.total}</span>
                    <span>{price(subtotal + fee)}</span>
                  </div>
                </div>
                {belowMin && lines.length > 0 && <p className="form-error">{s.order.minDelivery(price(ordering.minDeliveryOrder))}</p>}

                {step === 'cart' ? (
                  <>
                    <label className="field">
                      <span>{s.order.when[mode]}</span>
                      <select value={when} onChange={(e) => setWhen(e.target.value)}>
                        <option value="asap">{s.order.asap}</option>
                        {timeOptions(status, lead).map((t) => (
                          <option key={t} value={t}>
                            {time(t)}
                          </option>
                        ))}
                      </select>
                    </label>
                    <button
                      type="button"
                      className="btn btn-gold btn-block"
                      disabled={!lines.length || belowMin || !canOrder}
                      onClick={() => setStep('details')}
                    >
                      {s.order.checkout} · {price(subtotal + fee)}
                    </button>
                    {!canOrder && site && (
                      <p className="muted" style={{ fontSize: '0.8rem', margin: '10px 0 0' }}>
                        {s.order.closedNow}
                      </p>
                    )}
                  </>
                ) : (
                  <form onSubmit={placeOrder}>
                    <label className="field">
                      <span>{s.order.name}</span>
                      <input required autoComplete="name" value={customer.name} onChange={setC('name')} />
                    </label>
                    <label className="field">
                      <span>{s.order.phone}</span>
                      <input required type="tel" autoComplete="tel" value={customer.phone} onChange={setC('phone')} />
                    </label>
                    <label className="field">
                      <span>{s.order.email}</span>
                      <input type="email" autoComplete="email" value={customer.email} onChange={setC('email')} />
                    </label>
                    {mode === 'delivery' && (
                      <label className="field">
                        <span>{s.order.address}</span>
                        <textarea required autoComplete="street-address" value={customer.address} onChange={setC('address')} />
                      </label>
                    )}
                    <label className="field">
                      <span>{s.order.notes}</span>
                      <input value={customer.notes} onChange={setC('notes')} maxLength={500} />
                    </label>
                    {error && <p className="form-error">{error}</p>}
                    <div style={{ display: 'flex', gap: 8 }}>
                      <button type="button" className="btn btn-outline" onClick={() => setStep('cart')}>
                        {s.order.back}
                      </button>
                      <button type="submit" className="btn btn-gold" style={{ flex: 1 }} disabled={busy || belowMin}>
                        {s.order.place} · {price(subtotal + fee)}
                      </button>
                    </div>
                  </form>
                )}

                <div className="pay-options" aria-label={s.order.payment}>
                  <span className="on">{s.order.cash[mode]}</span>
                  {['PayPal', 'Kreditkarte', 'Apple Pay'].map((p) => (
                    <span key={p} title={s.order.soon}>
                      {p} · {s.order.soon}
                    </span>
                  ))}
                </div>
              </>
            )}
          </aside>
        </div>
      </section>

      {count > 0 && !placed && (
        <button type="button" className="btn btn-gold cart-fab" onClick={() => cartRef.current?.scrollIntoView({ behavior: 'smooth' })}>
          {s.order.yourOrder} ({count}) · {price(subtotal + fee)}
        </button>
      )}
    </>
  );
}
