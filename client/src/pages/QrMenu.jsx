import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useI18n } from '../i18n/I18nProvider.jsx';
import { LangSwitch, FULL_NAME } from '../components/Layout.jsx';
import { useMenu, useSite } from '../lib/SiteProvider.jsx';
import { AllergenKey, DishRow } from './Menu.jsx';

// Phone menu opened from the QR code on each table (/karte).
export default function QrMenu() {
  const { s, tx } = useI18n();
  const { site } = useSite();
  const menu = useMenu();
  const [active, setActive] = useState(null);
  const [toast, setToast] = useState(false);

  useEffect(() => {
    if (menu?.length && !active) setActive(menu[0]._id);
  }, [menu, active]);

  useEffect(() => {
    if (!toast) return undefined;
    const id = setTimeout(() => setToast(false), 4000);
    return () => clearTimeout(id);
  }, [toast]);

  const cat = menu?.find((c) => c._id === active);

  return (
    <div className="qr-page">
      <div className="qr-top">
        <Link to="/" className="brand-name" style={{ textDecoration: 'none', fontSize: '1.3rem' }}>
          {FULL_NAME}
        </Link>
        <LangSwitch />
      </div>
      <div style={{ padding: '20px 20px 0' }}>
        <h1 style={{ fontSize: '2.4rem', margin: 0 }}>{s.menu.title}</h1>
      </div>
      <div className="qr-tabs" role="tablist">
        {menu?.map((c) => (
          <button key={c._id} type="button" role="tab" className="tab" aria-selected={c._id === active} onClick={() => setActive(c._id)}>
            {tx(c.name)}
          </button>
        ))}
      </div>
      <div style={{ padding: '0 20px' }}>
        {cat && (
          <ul className="dish-list">
            {cat.dishes.map((d) => (
              <DishRow key={d._id} dish={d} />
            ))}
          </ul>
        )}
        <AllergenKey />
      </div>
      <div className="qr-bottom">
        {site?.menuPdf && (
          <a className="btn btn-outline" href={site.menuPdf} target="_blank" rel="noreferrer">
            {s.menu.pdf}
          </a>
        )}
        <button type="button" className="btn btn-green" onClick={() => setToast(true)}>
          {s.menu.callWaiter}
        </button>
      </div>
      {toast && (
        <div className="toast" role="status">
          {s.menu.callWaiterDone}
        </div>
      )}
    </div>
  );
}
