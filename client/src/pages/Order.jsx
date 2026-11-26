import { useEffect, useMemo, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { useI18n } from "../i18n/I18nProvider.jsx";
import { useT, seedPhoto } from "../i18n/olympia.js";
import { useMenu, useSite } from "../lib/SiteProvider.jsx";
import { api } from "../lib/api.js";
import { storage } from "../lib/storage.js";
import { Crumb } from "../components/Layout.jsx";
import { Pic } from "./Home.jsx";
import { AllergenKey } from "./Menu.jsx";

// "Speisekarte & Abholung": the whole menu with a pickup basket next to it (one page, as in the design).

const CART_KEY = "cart";
const fmt = (m) =>
  `${String(Math.floor(m / 60)).padStart(2, "0")}:${String(m % 60).padStart(2, "0")}`;

// Menu categories grouped into the tabs of the design. Categories added later in the admin get their own tab.
const GROUPS = [
  {
    id: "vorspeisen",
    slugs: ["suppe", "vorspeisen"],
    name: { de: "Vorspeisen", en: "Starters", mk: "Предјадења" },
    note: {
      de: "Zum Teilen oder als Start",
      en: "To share or to start",
      mk: "За делење или за почеток",
    },
  },
  {
    id: "salate",
    slugs: ["salate"],
    name: { de: "Salate", en: "Salads", mk: "Салати" },
  },
  {
    id: "haupt",
    slugs: ["international", "balkan"],
    name: { de: "Hauptgerichte", en: "Mains", mk: "Главни јадења" },
  },
  {
    id: "steaks",
    slugs: ["rumpsteaks", "fisch"],
    name: { de: "Steaks & Fisch", en: "Steaks & fish", mk: "Стекови и риба" },
  },
  {
    id: "pasta",
    slugs: ["pasta", "vegetarisch"],
    name: {
      de: "Pasta & Vegetarisch",
      en: "Pasta & vegetarian",
      mk: "Тестенини и вегетаријанско",
    },
  },
  {
    id: "kinder",
    slugs: ["kinder", "senioren"],
    name: {
      de: "Kinder & Senioren",
      en: "Kids & seniors",
      mk: "Деца и сениори",
    },
  },
  {
    id: "beilagen",
    slugs: ["beilagen", "sossen"],
    name: {
      de: "Beilagen & Soßen",
      en: "Sides & sauces",
      mk: "Прилози и сосови",
    },
  },
  {
    id: "dessert",
    slugs: ["dessert"],
    name: { de: "Desserts", en: "Desserts", mk: "Десерти" },
  },
  {
    id: "getraenke",
    slugs: [
      "heisse-getraenke",
      "alkoholfrei",
      "saefte",
      "fassbier",
      "flaschenbier",
      "spirituosen",
      "likoere",
      "whisky",
      "aperitifs",
      "sekt",
      "weisswein",
      "rosewein",
      "rotwein",
    ],
    name: { de: "Getränke", en: "Drinks", mk: "Пијалоци" },
  },
];

// The printed menu pages as images, with a zoomed view on tap.
function DigitalCard({ pages, onOrder }) {
  const t = useT();
  const [open, setOpen] = useState(null);
  useEffect(() => {
    if (open === null) return undefined;
    const onKey = (e) => {
      if (e.key === "Escape") setOpen(null);
      if (e.key === "ArrowRight")
        setOpen((i) => Math.min(pages.length - 1, i + 1));
      if (e.key === "ArrowLeft") setOpen((i) => Math.max(0, i - 1));
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, pages.length]);
  return (
    <section className="section-tight">
      <div className="container">
        <p className="muted card-intro">{t.menu.cardIntro}</p>
        <div className="card-pages">
          {pages.map((src, i) => (
            <button
              key={src}
              type="button"
              className="card-page"
              onClick={() => setOpen(i)}
              aria-label={t.menu.page(i + 1)}
            >
              <img
                src={src}
                alt={t.menu.page(i + 1)}
                loading={i < 2 ? "eager" : "lazy"}
              />
              <span>{t.menu.page(i + 1)}</span>
            </button>
          ))}
        </div>
        <div className="card-cta">
          <button
            type="button"
            className="btn btn-green btn-lg"
            onClick={onOrder}
          >
            {t.menu.cardOrder} →
          </button>
        </div>
      </div>
      {open !== null && (
        <div
          className="lightbox card-lightbox"
          role="dialog"
          aria-modal="true"
          onClick={() => setOpen(null)}
        >
          <img
            src={pages[open]}
            alt={t.menu.page(open + 1)}
            onClick={(e) => e.stopPropagation()}
          />
          <div
            className="card-lightbox-nav"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              className="btn btn-ghost btn-sm"
              disabled={open === 0}
              onClick={() => setOpen(open - 1)}
            >
              ←
            </button>
            <span>
              {open + 1} / {pages.length}
            </span>
            <button
              type="button"
              className="btn btn-ghost btn-sm"
              disabled={open === pages.length - 1}
              onClick={() => setOpen(open + 1)}
            >
              →
            </button>
            <button
              type="button"
              className="btn btn-gold btn-sm"
              onClick={() => setOpen(null)}
            >
              ✕
            </button>
          </div>
        </div>
      )}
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
  for (let m = start; m <= status.orderUntilMinutes + leadMinutes; m += 15)
    out.push(fmt(m));
  return out;
}

function DishLine({ dish, orderable, qty, onChange }) {
  const { s, tx, price } = useI18n();
  const t = useT();
  const soldOut = !dish.available;
  return (
    <li className={`m-row ${soldOut ? "soldout" : ""}`}>
      <div className="m-row-main">
        <div className="m-row-title">
          <h4>
            {tx(dish.name)}
            {dish.vegetarian && (
              <span className="badge" title="vegetarisch">
                V
              </span>
            )}
            {dish.allergens && (
              <span className="allergens">{dish.allergens}</span>
            )}
          </h4>
          <span className="m-dots" aria-hidden="true" />
          <span className="m-price">{price(dish.price)}</span>
        </div>
        {tx(dish.description) && <p>{tx(dish.description)}</p>}
      </div>
      {soldOut ? (
        <span className="m-note">{s.order.soldOut}</span>
      ) : !orderable ? (
        <span className="m-plus-placeholder" title={t.menu.notOrderable} />
      ) : qty ? (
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
        <button
          type="button"
          className="m-plus"
          aria-label={`${tx(dish.name)}: ${s.order.add}`}
          onClick={() => onChange(1)}
        >
          +
        </button>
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
  const [when, setWhen] = useState("asap");
  const [customer, setCustomer] = useState({
    name: "",
    phone: "",
    email: "",
    notes: "",
  });
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [placed, setPlaced] = useState(null);
  const [active, setActive] = useState("vorspeisen");
  // ?ansicht=karte opens the digital menu card (the printed pages), otherwise the menu list with ordering.
  const [params, setParams] = useSearchParams();
  const view = params.get("ansicht") === "karte" ? "card" : "order";
  const setView = (v) => {
    setParams(v === "card" ? { ansicht: "karte" } : {}, { replace: true });
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const categories = useMemo(
    () => (menu || []).filter((c) => c.dishes.length),
    [menu],
  );
  const groups = useMemo(() => {
    const used = new Set();
    const out = GROUPS.map((g) => {
      const cats = g.slugs
        .map((slug) => categories.find((c) => c.slug === slug))
        .filter(Boolean);
      cats.forEach((c) => used.add(c._id));
      return { ...g, cats };
    }).filter((g) => g.cats.length);
    categories
      .filter((c) => !used.has(c._id))
      .forEach((c) => out.push({ id: c.slug, name: c.name, cats: [c] }));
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

  // Highlights the tab of the section in view.
  useEffect(() => {
    if (!groups.length || !("IntersectionObserver" in window)) return undefined;
    const io = new IntersectionObserver(
      (entries) =>
        entries.forEach(
          (e) => e.isIntersecting && setActive(e.target.dataset.group),
        ),
      { rootMargin: "-35% 0px -60% 0px" },
    );
    groups.forEach((g) => {
      const el = document.getElementById(`karte-${g.id}`);
      if (el) io.observe(el);
    });
    return () => io.disconnect();
  }, [groups]);

  const ordering = site?.ordering || {};
  const status = site?.status;
  const canOrder =
    ordering.enabled &&
    status?.openNow &&
    status.nowMinutes <= status.orderUntilMinutes;

  const lines = Object.entries(cart)
    .filter(([id, q]) => orderableDishes[id] && q > 0)
    .map(([id, q]) => ({ dish: orderableDishes[id], quantity: q }));
  const total = lines.reduce((sum, l) => sum + l.dish.price * l.quantity, 0);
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
    setError("");
    setBusy(true);
    try {
      const res = await api.post("/orders", {
        mode: "pickup",
        time: when,
        items: lines.map((l) => ({ dish: l.dish._id, quantity: l.quantity })),
        customer,
        notes: customer.notes,
        language: lang,
      });
      setPlaced(res);
      setCart({});
    } catch (err) {
      setError(err.status && err.status < 500 ? err.message : s.errors.generic);
    } finally {
      setBusy(false);
    }
  }

  const setC = (k) => (e) =>
    setCustomer((c) => ({ ...c, [k]: e.target.value }));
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
              {t.menu.chips(ordering.pickupMinutes || 25).map((c) => (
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
        <Pic src={seedPhoto("raeuber-roellchen")} label="Räuber-Röllchen" />
        <Pic src={seedPhoto("garnelen-spiesse")} label="Garnelen-Spieße" />
      </div>

      <div className="container view-toggle" role="tablist">
        {["order", "card"].map((v) => (
          <button
            key={v}
            type="button"
            role="tab"
            aria-selected={view === v}
            onClick={() => setView(v)}
          >
            {t.menu.views[v]}
          </button>
        ))}
      </div>

      {view === "card" ? (
        <DigitalCard
          pages={site?.menuPages || []}
          onOrder={() => setView("order")}
        />
      ) : (
        <>
          <nav className="menu-tabs" aria-label={s.menu.title}>
            <div className="container">
              {groups.map((g) => (
                <a
                  key={g.id}
                  href={`#karte-${g.id}`}
                  className={active === g.id ? "on" : ""}
                  onClick={(e) => {
                    e.preventDefault();
                    document
                      .getElementById(`karte-${g.id}`)
                      ?.scrollIntoView({ behavior: "smooth" });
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
                  <section
                    key={g.id}
                    id={`karte-${g.id}`}
                    data-group={g.id}
                    className="m-group"
                  >
                    <header className="m-group-head">
                      <h2>{groupName(g)}</h2>
                      {g.note && (
                        <span className="muted">
                          {g.note[lang] || g.note.de}
                        </span>
                      )}
                    </header>
                    {g.cats.map((c) => (
                      <div key={c._id} className="m-cat">
                        {g.cats.length > 1 && (
                          <h3 className="m-cat-name">
                            {tx(c.name)}
                            {tx(c.description) && (
                              <small> · {tx(c.description)}</small>
                            )}
                          </h3>
                        )}
                        {g.cats.length === 1 && tx(c.description) && (
                          <p className="m-cat-desc">{tx(c.description)}</p>
                        )}
                        {!c.orderable && (
                          <p className="m-cat-desc">{t.menu.notOrderable}</p>
                        )}
                        <ul className="m-list">
                          {c.dishes.map((d) => (
                            <DishLine
                              key={d._id}
                              dish={d}
                              orderable={c.orderable}
                              qty={cart[d._id]}
                              onChange={(delta) => change(d._id, delta)}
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
                {placed ? (
                  <div className="basket-body success-box">
                    <div className="check-icon">✓</div>
                    <h3>{s.order.thanks}</h3>
                    <p>
                      {s.order.orderNo}: <strong>#{placed.number}</strong>
                      <br />
                      {t.menu.total}: <strong>{price(placed.total)}</strong>
                    </p>
                    <p className="muted">{s.order.thanksText}</p>
                    <button
                      type="button"
                      className="btn btn-outline-dark"
                      onClick={() => setPlaced(null)}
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
                          <li key={l.dish._id}>
                            <div className="m-stepper small">
                              <button
                                type="button"
                                aria-label="−"
                                onClick={() => change(l.dish._id, -1)}
                              >
                                −
                              </button>
                              <strong>{l.quantity}</strong>
                              <button
                                type="button"
                                aria-label="+"
                                onClick={() => change(l.dish._id, 1)}
                              >
                                +
                              </button>
                            </div>
                            <span>{tx(l.dish.name)}</span>
                            <span>{price(l.dish.price * l.quantity)}</span>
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
                      <select
                        value={when}
                        onChange={(e) => setWhen(e.target.value)}
                      >
                        <option value="asap">
                          {s.order.asap} (ca. {ordering.pickupMinutes || 25}{" "}
                          Min.)
                        </option>
                        {timeOptions(status, ordering.pickupMinutes || 25).map(
                          (o) => (
                            <option key={o} value={o}>
                              {time(o)}
                            </option>
                          ),
                        )}
                      </select>
                    </label>
                    <label className="field">
                      <span>{t.menu.name}</span>
                      <input
                        required
                        autoComplete="name"
                        placeholder={t.menu.namePh}
                        value={customer.name}
                        onChange={setC("name")}
                      />
                    </label>
                    <label className="field">
                      <span>{t.menu.phone}</span>
                      <input
                        required
                        type="tel"
                        autoComplete="tel"
                        placeholder={t.menu.phonePh}
                        value={customer.phone}
                        onChange={setC("phone")}
                      />
                    </label>
                    <label className="field">
                      <span>{t.menu.email}</span>
                      <input
                        type="email"
                        autoComplete="email"
                        placeholder="name@example.com"
                        value={customer.email}
                        onChange={setC("email")}
                      />
                    </label>
                    <label className="field">
                      <span>{t.menu.note}</span>
                      <input
                        maxLength={500}
                        placeholder={t.menu.notePh}
                        value={customer.notes}
                        onChange={setC("notes")}
                      />
                    </label>
                    {error && <p className="form-error">{error}</p>}
                    <button
                      type="submit"
                      className="btn btn-green btn-block"
                      disabled={!lines.length || !canOrder || busy}
                    >
                      {t.menu.place}
                      {lines.length > 0 && ` · ${price(total)}`}
                    </button>
                    {!canOrder && site && (
                      <p className="basket-note">{t.menu.closed}</p>
                    )}
                    <p className="basket-note">
                      {t.menu.payNote(
                        site
                          ? `${site.contact.street}, ${site.contact.zip} ${site.contact.city}`
                          : "",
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
