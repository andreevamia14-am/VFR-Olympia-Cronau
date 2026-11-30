import { useEffect, useState } from 'react';
import { api } from '../../lib/api.js';
import { useAuth, useLoad } from './auth.jsx';
import I18nField from './I18nField.jsx';

const DAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
const ORDER = [1, 2, 3, 4, 5, 6, 0];
const ROLES = {
  owner: 'Everything on the website, reservations, team',
  admin: 'Full access, design, technical settings',
  staff: 'Reservations and orders only',
};

function Team() {
  const { user } = useAuth();
  const { data, reload } = useLoad('/admin/users');
  const [form, setForm] = useState(null);
  const [error, setError] = useState('');

  async function invite(e) {
    e.preventDefault();
    try {
      await api.post('/admin/users', form);
      setForm(null);
      reload();
    } catch (err) {
      setError(err.message);
    }
  }

  return (
    <div className="panel">
      <div className="panel-row">
        <h2>Who has access</h2>
        <button type="button" className="btn btn-green btn-sm" onClick={() => setForm({ name: '', email: '', password: '', role: 'staff' })}>
          + Add person
        </button>
      </div>
      <div className="table-wrap">
        <table className="table">
          <thead>
            <tr>
              <th>Person</th>
              <th>Role</th>
              <th>Can do</th>
              <th>Last login</th>
              <th />
            </tr>
          </thead>
          <tbody>
            {(data || []).map((u) => (
              <tr key={u._id}>
                <td>
                  {u.name}
                  <small>{u.email}</small>
                </td>
                <td style={{ textTransform: 'capitalize' }}>{u.role}</td>
                <td>
                  <small>{ROLES[u.role]}</small>
                </td>
                <td>{u.lastLogin ? new Date(u.lastLogin).toLocaleDateString('en-GB') : '—'}</td>
                <td>
                  {u._id !== user._id && (
                    <button
                      type="button"
                      className="btn btn-outline btn-sm"
                      onClick={() => window.confirm(`Remove ${u.name}?`) && api.del(`/admin/users/${u._id}`).then(reload)}
                    >
                      Remove
                    </button>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {form && (
        <div className="modal-back" onClick={() => setForm(null)}>
          <form className="modal" onClick={(e) => e.stopPropagation()} onSubmit={invite}>
            <h2>Add person</h2>
            <label className="field">
              <span>Name</span>
              <input required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
            </label>
            <label className="field">
              <span>Email</span>
              <input type="email" required value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
            </label>
            <label className="field">
              <span>First password (at least 10 characters)</span>
              <input type="password" minLength={10} required value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} />
            </label>
            <label className="field">
              <span>Role</span>
              <select value={form.role} onChange={(e) => setForm({ ...form, role: e.target.value })}>
                <option value="staff">Staff</option>
                <option value="owner">Owner</option>
                {user.role === 'admin' && <option value="admin">Administrator</option>}
              </select>
            </label>
            {error && <p className="form-error">{error}</p>}
            <div className="modal-actions">
              <button type="button" className="btn btn-outline" onClick={() => setForm(null)}>
                Cancel
              </button>
              <button className="btn btn-green">Add</button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}

function ChangePassword() {
  const [f, setF] = useState({ current: '', next: '' });
  const [msg, setMsg] = useState('');
  async function save(e) {
    e.preventDefault();
    try {
      await api.post('/auth/password', f);
      setF({ current: '', next: '' });
      setMsg('Password changed ✓');
    } catch (err) {
      setMsg(err.message);
    }
  }
  return (
    <form className="panel" onSubmit={save}>
      <h2>My password</h2>
      <label className="field">
        <span>Current password</span>
        <input type="password" required autoComplete="current-password" value={f.current} onChange={(e) => setF({ ...f, current: e.target.value })} />
      </label>
      <label className="field">
        <span>New password (at least 10 characters)</span>
        <input type="password" required minLength={10} autoComplete="new-password" value={f.next} onChange={(e) => setF({ ...f, next: e.target.value })} />
      </label>
      {msg && <p className="muted">{msg}</p>}
      <button className="btn btn-green btn-sm">Change password</button>
    </form>
  );
}

export default function SettingsAdmin() {
  const { data, reload } = useLoad('/admin/settings');
  const [s, setS] = useState(null);
  const [state, setState] = useState('');

  useEffect(() => {
    if (data) setS(structuredClone(data));
  }, [data]);

  if (!s) return <div className="loading">…</div>;

  const set = (path, value) =>
    setS((cur) => {
      const next = structuredClone(cur);
      const keys = path.split('.');
      let o = next;
      keys.slice(0, -1).forEach((k) => (o = o[k] ??= {}));
      o[keys[keys.length - 1]] = value;
      return next;
    });

  const hour = (day) => s.hours.find((h) => h.day === day) || { day, closed: true, open: '11:30', close: '22:00' };
  const setHour = (day, patch) =>
    setS((cur) => ({ ...cur, hours: [...cur.hours.filter((h) => h.day !== day), { ...hour(day), ...patch }] }));

  async function save() {
    setState('saving');
    try {
      const { contact, social, google, hours, specialDays, booking, ordering } = s;
      await api.put('/admin/settings', { contact, social, google, hours, specialDays, booking, ordering });
      await reload();
      setState('saved');
      setTimeout(() => setState(''), 2500);
    } catch (err) {
      setState('');
      alert(err.message);
    }
  }

  const num = (path) => (e) => set(path, Number(e.target.value));
  const txt = (path) => (e) => set(path, e.target.value);

  return (
    <>
      <div className="admin-head">
        <div>
          <small className="muted">Who can log in, opening hours and connections</small>
          <h1>Team & settings</h1>
        </div>
        <div className="actions">
          <button type="button" className="btn btn-green" onClick={save} disabled={state === 'saving'}>
            {state === 'saved' ? 'Saved ✓' : 'Save settings'}
          </button>
        </div>
      </div>

      <div className="stack">
        <Team />

        <div className="grid-2-1 grid-half">
          <div className="panel">
            <h2>Opening hours</h2>
            {ORDER.map((day) => {
              const h = hour(day);
              return (
                <div className="hours-edit" key={day}>
                  <span>{DAYS[day]}</span>
                  <label className="switch">
                    <input type="checkbox" checked={!h.closed} onChange={(e) => setHour(day, { closed: !e.target.checked })} />
                    {h.closed ? 'closed' : 'open'}
                  </label>
                  {!h.closed && (
                    <>
                      <input type="time" value={h.open} onChange={(e) => setHour(day, { open: e.target.value })} aria-label="Opens" />
                      <input type="time" value={h.close} onChange={(e) => setHour(day, { close: e.target.value })} aria-label="Closes" />
                      <span className="hours-break">
                        Break
                        <input type="time" value={h.breakFrom || ''} onChange={(e) => setHour(day, { breakFrom: e.target.value })} aria-label="Break from" />
                        –
                        <input type="time" value={h.breakTo || ''} onChange={(e) => setHour(day, { breakTo: e.target.value })} aria-label="Break until" />
                        {(h.breakFrom || h.breakTo) && (
                          <button type="button" className="linklike" onClick={() => setHour(day, { breakFrom: '', breakTo: '' })}>
                            no break
                          </button>
                        )}
                      </span>
                    </>
                  )}
                </div>
              );
            })}

            <h2 style={{ marginTop: 24 }}>Holidays & special days</h2>
            {s.specialDays.map((d, i) => (
              <div key={d._id || i} style={{ borderTop: '1px solid #eef0eb', paddingTop: 12, marginBottom: 12 }}>
                <div className="row-2">
                  <label className="field">
                    <span>From</span>
                    <input type="date" value={d.from} onChange={(e) => set(`specialDays.${i}.from`, e.target.value)} />
                  </label>
                  <label className="field">
                    <span>To</span>
                    <input type="date" value={d.to} onChange={(e) => set(`specialDays.${i}.to`, e.target.value)} />
                  </label>
                </div>
                <I18nField label="Note" value={d.note} onChange={(v) => set(`specialDays.${i}.note`, v)} />
                <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                  <label className="switch">
                    <input type="checkbox" checked={d.closed} onChange={(e) => set(`specialDays.${i}.closed`, e.target.checked)} />
                    Closed all day
                  </label>
                  <button type="button" className="btn btn-outline btn-sm" onClick={() => setS({ ...s, specialDays: s.specialDays.filter((_, j) => j !== i) })}>
                    Remove
                  </button>
                </div>
              </div>
            ))}
            <button
              type="button"
              className="btn btn-outline btn-sm"
              onClick={() => setS({ ...s, specialDays: [...s.specialDays, { from: '', to: '', closed: true, note: { de: '' } }] })}
            >
              + Add special day
            </button>
          </div>

          <div className="stack">
            <div className="panel">
              <h2>Address & contact</h2>
              <div className="row-2">
                <label className="field">
                  <span>Street</span>
                  <input value={s.contact.street || ''} onChange={txt('contact.street')} />
                </label>
                <label className="field">
                  <span>Postcode</span>
                  <input value={s.contact.zip || ''} onChange={txt('contact.zip')} />
                </label>
              </div>
              <div className="row-2">
                <label className="field">
                  <span>Phone</span>
                  <input value={s.contact.phone || ''} onChange={txt('contact.phone')} />
                </label>
                <label className="field">
                  <span>Email</span>
                  <input value={s.contact.email || ''} onChange={txt('contact.email')} />
                </label>
              </div>
              <label className="field">
                <span>WhatsApp (mobile number, e.g. +49 151 2345678) – leave empty to hide the button</span>
                <input value={s.contact.whatsapp || ''} onChange={txt('contact.whatsapp')} placeholder="+49 1…" />
              </label>
              <I18nField label="Parking & public transport" value={s.contact.transit} onChange={(v) => set('contact.transit', v)} />
              <label className="field">
                <span>Google Maps link</span>
                <input value={s.contact.mapsUrl || ''} onChange={txt('contact.mapsUrl')} />
              </label>
            </div>

            <div className="panel">
              <h2>Booking rules</h2>
              <label className="switch" style={{ marginBottom: 14 }}>
                <input type="checkbox" checked={s.booking.enabled} onChange={(e) => set('booking.enabled', e.target.checked)} />
                Online booking
              </label>
              <div className="row-2">
                <label className="field">
                  <span>Tables per time slot</span>
                  <input type="number" min="1" value={s.booking.maxTablesPerSlot ?? 40} onChange={num('booking.maxTablesPerSlot')} />
                </label>
                <label className="field">
                  <span>Groups from … are contacted personally</span>
                  <input type="number" min="2" value={s.booking.groupThreshold} onChange={num('booking.groupThreshold')} />
                </label>
              </div>
              <label className="field">
                <span>Time slots (comma separated)</span>
                <input
                  value={s.booking.slots.join(', ')}
                  onChange={(e) => set('booking.slots', e.target.value.split(',').map((x) => x.trim()).filter((x) => /^\d{2}:\d{2}$/.test(x)))}
                />
              </label>
              <label className="field">
                <span>Send new bookings, orders and reviews to (empty = contact email)</span>
                <input type="email" value={s.booking.notifyEmail || ''} placeholder={s.contact.email} onChange={txt('booking.notifyEmail')} />
              </label>
            </div>

            <div className="panel">
              <h2>Online ordering</h2>
              <label className="switch" style={{ marginBottom: 14 }}>
                <input type="checkbox" checked={s.ordering.enabled} onChange={(e) => set('ordering.enabled', e.target.checked)} />
                Online ordering (pickup)
              </label>
              <label className="switch" style={{ marginBottom: 14 }}>
                <input type="checkbox" checked={!!s.ordering.delivery} onChange={(e) => set('ordering.delivery', e.target.checked)} />
                Also offer delivery
              </label>
              <div className="row-2">
                <label className="field">
                  <span>Pickup time (min)</span>
                  <input type="number" value={s.ordering.pickupMinutes} onChange={num('ordering.pickupMinutes')} />
                </label>
                <label className="field">
                  <span>Delivery time (min)</span>
                  <input type="number" value={s.ordering.deliveryMinutes} onChange={num('ordering.deliveryMinutes')} />
                </label>
                <label className="field">
                  <span>Min. order for delivery (€)</span>
                  <input type="number" step="0.5" value={s.ordering.minDeliveryOrder} onChange={num('ordering.minDeliveryOrder')} />
                </label>
                <label className="field">
                  <span>Delivery fee (€)</span>
                  <input type="number" step="0.5" value={s.ordering.deliveryFee} onChange={num('ordering.deliveryFee')} />
                </label>
              </div>
              <label className="field">
                <span>Last orders … minutes before closing</span>
                <input type="number" value={s.ordering.lastOrderBeforeClose} onChange={num('ordering.lastOrderBeforeClose')} />
              </label>
            </div>

            <div className="panel">
              <h2>Connections</h2>
              <div className="row-2">
                <label className="field">
                  <span>Google rating</span>
                  <input type="number" step="0.1" min="1" max="5" value={s.google.rating ?? ''} onChange={num('google.rating')} />
                </label>
                <label className="field">
                  <span>Number of Google reviews</span>
                  <input type="number" value={s.google.reviewCount ?? ''} onChange={num('google.reviewCount')} />
                </label>
              </div>
              <label className="field">
                <span>Google reviews link</span>
                <input value={s.google.url || ''} onChange={txt('google.url')} />
              </label>
              <label className="field">
                <span>“Write a review” link</span>
                <input value={s.google.writeReviewUrl || ''} onChange={txt('google.writeReviewUrl')} />
              </label>
              <label className="field">
                <span>Instagram username</span>
                <input value={s.social.instagram || ''} onChange={txt('social.instagram')} />
              </label>
              <label className="field">
                <span>Facebook page URL</span>
                <input value={s.social.facebook || ''} onChange={txt('social.facebook')} />
              </label>
            </div>

            <ChangePassword />
          </div>
        </div>
      </div>
    </>
  );
}
