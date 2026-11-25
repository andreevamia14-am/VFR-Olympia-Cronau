import { useEffect, useState } from 'react';
import { NavLink, Outlet, useLocation } from 'react-router-dom';
import { useAuth, canManage } from './auth.jsx';
import { api } from '../../lib/api.js';
import '../../styles/admin.css';

const icons = {
  dashboard: 'M4 4h6v6H4zM14 4h6v6h-6zM4 14h6v6H4zM14 14h6v6h-6z',
  pages: 'M6 3h9l4 4v14H6zM14 3v5h5M9 13h6M9 17h6',
  menu: 'M7 3v8M5 3v5a2 2 0 004 0V3M7 11v10M17 3c-2 0-3 3-3 7h3v11',
  gallery: 'M3 5h18v14H3zM3 15l5-5 5 5 3-3 5 5M15 9h.01',
  reviews: 'M12 3l2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1L3.2 9.5l6.1-.9z',
  reservations: 'M4 6h16v15H4zM4 10h16M8 3v5M16 3v5',
  orders: 'M6 7h12l-1 14H7zM9 7a3 3 0 016 0',
  settings: 'M9 11a3 3 0 100-6 3 3 0 000 6zM3 20a6 6 0 0112 0M17 11a3 3 0 100-6M21 20a6 6 0 00-4-5.6',
};

function Icon({ d }) {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
      <path d={d} />
    </svg>
  );
}

export default function AdminLayout() {
  const { user, logout } = useAuth();
  const [counts, setCounts] = useState({});
  const [open, setOpen] = useState(false);
  const location = useLocation();
  const manager = canManage(user);

  useEffect(() => {
    setOpen(false);
    api
      .get('/admin/stats')
      .then((s) => setCounts({ photos: s.pendingPhotos.length, reviews: s.pendingReviews, reservations: s.newReservations, orders: s.ordersToday }))
      .catch(() => {});
  }, [location.pathname]);

  const links = [
    ['/admin', 'Dashboard', 'dashboard', null, true],
    manager && ['/admin/pages', 'Pages & texts', 'pages'],
    manager && ['/admin/menu', 'Menu', 'menu'],
    manager && ['/admin/gallery', 'Gallery', 'gallery', counts.photos],
    manager && ['/admin/reviews', 'Reviews', 'reviews', counts.reviews],
    ['/admin/reservations', 'Reservations', 'reservations', counts.reservations],
    ['/admin/orders', 'Orders', 'orders', counts.orders],
    manager && ['/admin/settings', 'Team & settings', 'settings'],
  ].filter(Boolean);

  const initials = (user?.name || 'U')
    .split(/\s+/)
    .map((p) => p[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

  return (
    <div className="admin">
      <div className="admin-mobile-top">
        <span className="brand-name" style={{ fontSize: '1.2rem' }}>
          VfR Olympia
        </span>
        <button type="button" className="btn btn-sm btn-gold" onClick={() => setOpen((o) => !o)}>
          Menu
        </button>
      </div>
      <aside className={`admin-side ${open ? 'open' : ''}`}>
        <div className="brand">
          <span className="brand-name">VfR Olympia</span>
          <span className="brand-tag">Website admin</span>
        </div>
        {links.map(([to, label, icon, count, end]) => (
          <NavLink key={to} to={to} end={end} className="side-link">
            <span style={{ display: 'flex', gap: 12, alignItems: 'center' }}>
              <Icon d={icons[icon]} /> {label}
            </span>
            {count > 0 && <span className="side-count">{count}</span>}
          </NavLink>
        ))}
        <div className="side-foot">
          <a href="/" target="_blank" rel="noreferrer" style={{ color: 'var(--gold)', textDecoration: 'none', paddingLeft: 12 }}>
            View website ↗
          </a>
          <div className="side-user">
            <span className="avatar">{initials}</span>
            <div style={{ flex: 1 }}>
              <strong>{user?.name}</strong>
              <div style={{ opacity: 0.75 }}>{user?.email}</div>
              <button type="button" onClick={logout} style={{ background: 'none', border: 0, color: 'var(--gold)', padding: 0, cursor: 'pointer', marginTop: 4 }}>
                Sign out
              </button>
            </div>
          </div>
        </div>
      </aside>
      <main className="admin-main">
        <Outlet />
      </main>
    </div>
  );
}
