import { useI18n } from '../i18n/I18nProvider.jsx';
import { useMenu, useSite } from '../lib/SiteProvider.jsx';
import Photo from '../components/Photo.jsx';
import CategoryNav from '../components/CategoryNav.jsx';

export function DishRow({ dish }) {
  const { s, tx, price } = useI18n();
  const soldOut = !dish.available;
  return (
    <li className={`dish-row ${soldOut ? 'soldout' : ''}`}>
      <div>
        <h4>
          {dish.number && <span className="dish-no">{dish.number}</span>}
          {tx(dish.name)}
          {dish.allergens && <span className="allergens" title={s.menu.allergenTitle}>{dish.allergens}</span>}
          {dish.vegetarian && <span className="badge" title="vegetarisch">V</span>}
          {soldOut && <span className="badge">{s.menu.soldOut}</span>}
        </h4>
        {tx(dish.description) && <p>{tx(dish.description)}</p>}
      </div>
      <span className="price">
        {typeof dish.seniorPrice === 'number' && (
          <>
            <small>Senioren {price(dish.seniorPrice)}</small>
            <br />
          </>
        )}
        {price(dish.price)}
      </span>
    </li>
  );
}

// Explanation of the codes after the dish names (as on the printed menu).
export function AllergenKey() {
  const { s } = useI18n();
  return (
    <details className="allergen-key">
      <summary>{s.menu.allergenTitle}</summary>
      <p>{s.menu.legend}</p>
      {s.menu.allergenKey.map((line) => (
        <p key={line}>{line}</p>
      ))}
    </details>
  );
}

export default function Menu() {
  const { s, tx } = useI18n();
  const { site } = useSite();
  const menu = useMenu();
  const categories = (menu || []).filter((c) => c.dishes.length);

  return (
    <>
      <section className="dark page-head">
        <div className="container page-head-row">
          <div>
            <span className="eyebrow">{s.menu.eyebrow}</span>
            <h1>{s.menu.title}</h1>
            <p style={{ color: 'rgba(255,255,255,.8)', margin: '12px 0 0' }}>{s.menu.intro}</p>
          </div>
          <div className="pill-row">
            <span className="chip" style={{ background: 'var(--gold)', color: 'var(--ink)', borderColor: 'var(--gold)' }}>
              {s.menu.digital}
            </span>
            {site?.menuPdf && (
              <a className="chip" href={site.menuPdf} target="_blank" rel="noreferrer" style={{ textDecoration: 'none' }}>
                {s.menu.pdf} ↓
              </a>
            )}
          </div>
        </div>
      </section>
      <section className="section-tight">
        <div className="container">
          {!menu ? (
            <div className="loading">…</div>
          ) : (
            <>
              <CategoryNav categories={categories} prefix="karte" />
              {categories.map((cat) => {
                const image = cat.dishes.find((d) => d.image)?.image;
                return (
                  <section key={cat._id} id={`karte-${cat.slug}`} data-id={cat._id} className={`menu-cat ${image ? 'has-photo' : ''}`}>
                    <header className="menu-cat-head">
                      <h2>{tx(cat.name)}</h2>
                      {tx(cat.description) && <p className="muted">{tx(cat.description)}</p>}
                    </header>
                    <div className="menu-cat-body">
                      {image && <Photo src={image} label={tx(cat.name)} />}
                      <ul className="dish-list">
                        {cat.dishes.map((d) => (
                          <DishRow key={d._id} dish={d} />
                        ))}
                      </ul>
                    </div>
                  </section>
                );
              })}
              <AllergenKey />
            </>
          )}
        </div>
      </section>
    </>
  );
}
