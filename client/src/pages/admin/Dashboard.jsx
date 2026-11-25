import { Link } from 'react-router-dom';
import { api } from '../../lib/api.js';
import { useAuth, useLoad, fmtDate, canManage } from './auth.jsx';

function greeting() {
  const h = new Date().getHours();
  return h < 12 ? 'Good morning' : h < 18 ? 'Good afternoon' : 'Good evening';
}

function ago(date) {
  const min = Math.round((Date.now() - new Date(date)) / 60000);
  if (min < 60) return `${min} min ago`;
  if (min < 60 * 24) return `${Math.round(min / 60)} hours ago`;
  return `${Math.round(min / 1440)} days ago`;
}

export default function Dashboard() {
  const { user } = useAuth();
  const { data, reload } = useLoad('/admin/stats');
  const manager = canManage(user);

  if (!data) return <div className="loading">…</div>;

  const confirm = (id) => api.patch(`/admin/reservations/${id}`, { status: 'confirmed' }).then(reload);
  const review = (id, status) => api.patch(`/admin/gallery/${id}`, { status }).then(reload);

  return (
    <>
      <div className="admin-head">
        <div>
          <small className="muted">{fmtDate(data.today)}</small>
          <h1>{greeting()}</h1>
        </div>
        <div className="actions">
          <a className="btn btn-outline" href="/" target="_blank" rel="noreferrer">
            View website ↗
          </a>
          {manager && (
            <Link className="btn btn-green" to="/admin/gallery">
              + Upload photo
            </Link>
          )}
        </div>
      </div>

      <div className="live-bar">
        <span className="dot" />
        <strong>Website is live</strong> · Last change {ago(data.lastChange)}
      </div>

      <div className="stat-grid">
        <div className="panel stat">
          <small>Reservations today</small>
          <div className="num">{data.reservations.length}</div>
          <small>
            {data.guestsToday} guests · {data.waitingToday} waiting for you
          </small>
        </div>
        <div className="panel stat">
          <small>Guest photos to review</small>
          <div className="num">{data.pendingPhotos.length}</div>
          <small>Uploaded by guests</small>
        </div>
        <div className="panel stat">
          <small>Online orders today</small>
          <div className="num">{data.ordersToday}</div>
          <small>Pickup & delivery</small>
        </div>
        <div className="panel stat">
          <small>Google rating</small>
          <div className="num">{data.google?.rating?.toLocaleString('en') ?? '–'}</div>
          <small>{data.google?.reviewCount || 0} reviews</small>
        </div>
      </div>

      <div className="grid-2-1">
        <div className="panel">
          <div className="panel-row">
            <h2>Today’s reservations</h2>
            <Link to="/admin/reservations">See all</Link>
          </div>
          {data.reservations.length === 0 ? (
            <p className="muted">No reservations for today yet.</p>
          ) : (
            <div className="table-wrap">
              <table className="table">
                <thead>
                  <tr>
                    <th>Time</th>
                    <th>Name</th>
                    <th>Guests</th>
                    <th>Status</th>
                    <th />
                  </tr>
                </thead>
                <tbody>
                  {data.reservations.map((r) => (
                    <tr key={r._id}>
                      <td>
                        <strong>{r.time}</strong>
                      </td>
                      <td>
                        {r.name}
                        <small>{[r.occasion, r.notes].filter(Boolean).join(' · ') || (r.source === 'phone' ? 'Booked by phone' : '')}</small>
                      </td>
                      <td>{r.guests}</td>
                      <td>
                        <span className={`status ${r.status}`}>{r.status === 'new' ? 'New' : 'Confirmed'}</span>
                      </td>
                      <td style={{ textAlign: 'right' }}>
                        {r.status === 'new' && (
                          <button type="button" className="btn btn-green btn-sm" onClick={() => confirm(r._id)}>
                            Confirm
                          </button>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        <div className="stack">
          {manager && (
            <div className="panel">
              <h2>Guest photos waiting</h2>
              {data.pendingPhotos.length === 0 && <p className="muted">Nothing to review.</p>}
              {data.pendingPhotos.slice(0, 5).map((p) => (
                <div className="photo-row" key={p._id}>
                  <img src={p.url} alt="" />
                  <div className="meta">
                    <strong>{p.author || 'Guest'}</strong>
                    <div className="muted">{p.caption}</div>
                  </div>
                  <button type="button" className="icon-btn" aria-label="Reject" onClick={() => review(p._id, 'rejected')}>
                    ✕
                  </button>
                  <button type="button" className="icon-btn ok" aria-label="Approve" onClick={() => review(p._id, 'published')}>
                    ✓
                  </button>
                </div>
              ))}
            </div>
          )}
          {manager && (
            <div className="panel quick">
              <h2>Quick actions</h2>
              <Link to="/admin/menu?tab=lunch">
                Edit this week’s lunch menu <span>→</span>
              </Link>
              <Link to="/admin/menu?tab=pdf">
                Upload new PDF menu <span>→</span>
              </Link>
              <Link to="/admin/settings">
                Opening hours & holidays <span>→</span>
              </Link>
              <Link to="/admin/pages?section=notice">
                Show a notice banner <span>→</span>
              </Link>
            </div>
          )}
        </div>
      </div>
    </>
  );
}
