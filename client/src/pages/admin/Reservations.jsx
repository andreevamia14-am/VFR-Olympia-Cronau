import { useMemo, useState } from 'react';
import { api } from '../../lib/api.js';
import { useLoad, fmtDate } from './auth.jsx';

const iso = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;

function weekFrom(start) {
  return Array.from({ length: 7 }, (_, i) => {
    const d = new Date(start);
    d.setDate(d.getDate() + i);
    return iso(d);
  });
}

function PhoneBooking({ date, onClose, onSaved }) {
  const [f, setF] = useState({ date, time: '19:00', guests: 2, name: '', phone: '', notes: '' });
  const [error, setError] = useState('');
  const set = (k) => (e) => setF((x) => ({ ...x, [k]: e.target.value }));
  async function save(e) {
    e.preventDefault();
    try {
      await api.post('/admin/reservations', { ...f, guests: Number(f.guests) });
      onSaved();
    } catch (err) {
      setError(err.message);
    }
  }
  return (
    <div className="modal-back" onClick={onClose}>
      <form className="modal" onClick={(e) => e.stopPropagation()} onSubmit={save}>
        <h2>Add booking (phone)</h2>
        <div className="row-2">
          <label className="field">
            <span>Date</span>
            <input type="date" required value={f.date} onChange={set('date')} />
          </label>
          <label className="field">
            <span>Time</span>
            <input type="time" required value={f.time} onChange={set('time')} />
          </label>
        </div>
        <div className="row-2">
          <label className="field">
            <span>Name</span>
            <input required value={f.name} onChange={set('name')} />
          </label>
          <label className="field">
            <span>Guests</span>
            <input type="number" min="1" max="200" required value={f.guests} onChange={set('guests')} />
          </label>
        </div>
        <label className="field">
          <span>Phone</span>
          <input value={f.phone} onChange={set('phone')} />
        </label>
        <label className="field">
          <span>Notes</span>
          <input value={f.notes} onChange={set('notes')} />
        </label>
        {error && <p className="form-error">{error}</p>}
        <div className="modal-actions">
          <button type="button" className="btn btn-outline" onClick={onClose}>
            Cancel
          </button>
          <button className="btn btn-green">Save booking</button>
        </div>
      </form>
    </div>
  );
}

export default function Reservations() {
  const [start, setStart] = useState(() => new Date());
  const days = useMemo(() => weekFrom(start), [start]);
  const [day, setDay] = useState(days[0]);
  const [adding, setAdding] = useState(false);
  const summary = useLoad(`/admin/reservations/summary?from=${days[0]}&to=${days[6]}`);
  const list = useLoad(`/admin/reservations?from=${day}&to=${day}`);
  const settings = useLoad('/site');

  const byDay = Object.fromEntries((summary.data || []).map((r) => [r._id, r]));
  const rows = list.data || [];
  const active = rows.filter((r) => ['new', 'confirmed'].includes(r.status));
  const max = settings.data?.booking?.maxTablesPerSlot || 40;

  const reloadAll = () => Promise.all([summary.reload(), list.reload()]);
  const setStatus = (id, status) => api.patch(`/admin/reservations/${id}`, { status }).then(reloadAll);
  const remove = (r) => window.confirm(`Delete the booking of ${r.name}?`) && api.del(`/admin/reservations/${r._id}`).then(reloadAll);

  const shiftWeek = (n) => {
    const d = new Date(start);
    d.setDate(d.getDate() + n * 7);
    setStart(d);
    setDay(iso(d));
  };

  return (
    <>
      <div className="admin-head">
        <div>
          <small className="muted">Online bookings and phone bookings in one place</small>
          <h1>Reservations</h1>
        </div>
        <div className="actions">
          <button type="button" className="btn btn-outline" onClick={() => shiftWeek(-1)}>
            ←
          </button>
          <button type="button" className="btn btn-outline" onClick={() => shiftWeek(1)}>
            →
          </button>
          <button type="button" className="btn btn-green" onClick={() => setAdding(true)}>
            + Add booking (phone)
          </button>
        </div>
      </div>

      <div className="day-strip">
        {days.map((d) => (
          <button key={d} type="button" aria-pressed={d === day} onClick={() => setDay(d)}>
            {fmtDate(d, { weekday: 'short' })}
            <strong>{Number(d.slice(8))}</strong>
            {byDay[d] ? `${byDay[d].bookings} bookings` : '—'}
          </button>
        ))}
      </div>

      <div className="grid-2-1">
        <div className="panel">
          <div className="panel-row">
            <h2>{fmtDate(day)}</h2>
            <small className="muted">
              {active.reduce((s, r) => s + r.guests, 0)} guests · {rows.filter((r) => r.status === 'new').length} waiting for confirmation
            </small>
          </div>
          {rows.length === 0 ? (
            <p className="muted">No bookings for this day.</p>
          ) : (
            <div className="table-wrap">
              <table className="table">
                <thead>
                  <tr>
                    <th>Time</th>
                    <th>Guest</th>
                    <th>Guests</th>
                    <th>Source</th>
                    <th>Status</th>
                    <th />
                  </tr>
                </thead>
                <tbody>
                  {rows.map((r) => (
                    <tr key={r._id}>
                      <td>
                        <strong>{r.time}</strong>
                      </td>
                      <td>
                        {r.name}
                        <small>
                          {r.kind && r.kind !== 'table' && <span className="badge">{r.kind === 'catering' ? 'Catering' : 'Feier'}</span>}{' '}
                          {[r.occasion, r.notes].filter(Boolean).join(' · ')}
                        </small>
                        <small>
                          {r.phone && <a href={`tel:${r.phone}`}>{r.phone}</a>} {r.email && <a href={`mailto:${r.email}`}>{r.email}</a>}
                        </small>
                      </td>
                      <td>{r.guests}</td>
                      <td>{r.source === 'phone' ? 'Phone' : 'Website'}</td>
                      <td>
                        <span className={`status ${r.status}`}>{r.status[0].toUpperCase() + r.status.slice(1)}</span>
                      </td>
                      <td style={{ textAlign: 'right', whiteSpace: 'nowrap' }}>
                        {r.status === 'new' && (
                          <>
                            <button type="button" className="btn btn-outline btn-sm" onClick={() => setStatus(r._id, 'declined')}>
                              Decline
                            </button>{' '}
                            <button type="button" className="btn btn-green btn-sm" onClick={() => setStatus(r._id, 'confirmed')}>
                              Confirm
                            </button>
                          </>
                        )}
                        {r.status === 'confirmed' && (
                          <button type="button" className="btn btn-outline btn-sm" onClick={() => setStatus(r._id, 'cancelled')}>
                            Cancel
                          </button>
                        )}
                        {['cancelled', 'declined'].includes(r.status) && (
                          <button type="button" className="btn btn-outline btn-sm" onClick={() => remove(r)}>
                            Delete
                          </button>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
          <p className="muted" style={{ fontSize: '0.8rem', marginTop: 12 }}>
            Guests get an automatic email when you confirm, decline or cancel a booking.
          </p>
        </div>

        <div className="panel">
          <h2>Tables booked per time</h2>
          {(settings.data?.booking?.slots || []).map((slot) => {
            const tables = active.filter((r) => r.time === slot && !['event', 'catering'].includes(r.kind));
            const used = tables.length;
            const guests = tables.reduce((s, r) => s + r.guests, 0);
            return (
              <div key={slot} style={{ marginBottom: 10 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.85rem' }}>
                  <span>{slot}</span>
                  <span className="muted">
                    {used} / {max} tables · {guests} guests
                  </span>
                </div>
                <div style={{ height: 6, background: '#eef0eb', borderRadius: 4 }}>
                  <div
                    style={{
                      width: `${Math.min(100, (used / max) * 100)}%`,
                      height: '100%',
                      borderRadius: 4,
                      background: used >= max ? 'var(--danger)' : 'var(--green-700)',
                    }}
                  />
                </div>
              </div>
            );
          })}
          <p className="muted" style={{ fontSize: '0.8rem' }}>
            Booking rules (seats per slot, group size) are in Team & settings.
          </p>
        </div>
      </div>

      {adding && (
        <PhoneBooking
          date={day}
          onClose={() => setAdding(false)}
          onSaved={() => {
            setAdding(false);
            reloadAll();
          }}
        />
      )}
    </>
  );
}
