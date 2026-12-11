import { useEffect, useState } from 'react';
import { api } from '../../lib/api.js';
import { useLoad, euro } from './auth.jsx';

const NEXT = { new: 'preparing', preparing: 'ready', ready: 'completed' };
const LABEL = { new: 'New', preparing: 'Preparing', ready: 'Ready', completed: 'Completed', cancelled: 'Cancelled' };
// How the order is paid: online through Stripe, or at pickup (orders taken before online payment was switched on).
const PAYMENT = { paid: '✓ Paid online', refunded: '↩ Refunded', none: 'Pay at pickup' };
const FILTERS =['', 'new', 'preparing', 'ready', 'completed', 'cancelled'];

export default function Orders() {
  const [filter, setFilter] = useState('');
  const { data, reload } = useLoad(`/admin/orders${filter ? `?status=${filter}` : ''}`);

  // New orders should show up without reloading the page.
  useEffect(() => {
    const id = setInterval(reload, 30000);
    return () => clearInterval(id);
  }, [reload]);

  const setStatus = (id, status) =>
    api
      .patch(`/admin/orders/${id}`, { status })
      .then(reload)
      .catch((err) => window.alert(err.message));
  // A paid order is refunded automatically when it is cancelled, so ask first.
  const cancel = (o) => {
    const msg = o.paymentStatus === 'paid' ? `Cancel order ${o.number}? The guest gets ${euro(o.total)} refunded automatically.` : `Cancel order ${o.number}?`;
    if (window.confirm(msg)) setStatus(o._id, 'cancelled');
  };

  return (
    <>
      <div className="admin-head">
        <div>
          <small className="muted">Pickup and delivery orders from the website</small>
          <h1>Orders</h1>
        </div>
      </div>
      <div className="admin-tabs" role="tablist">
        {FILTERS.map((f) => (
          <button key={f} type="button" role="tab" aria-selected={filter === f} onClick={() => setFilter(f)}>
            {f ? LABEL[f] : 'All'}
          </button>
        ))}
      </div>
      <div className="panel">
        {!data ? (
          <div className="loading">…</div>
        ) : data.length === 0 ? (
          <p className="muted">No orders.</p>
        ) : (
          <div className="table-wrap">
            <table className="table">
              <thead>
                <tr>
                  <th>#</th>
                  <th>Received</th>
                  <th>Customer</th>
                  <th>Items</th>
                  <th>Total</th>
                  <th>Status</th>
                  <th />
                </tr>
              </thead>
              <tbody>
                {data.map((o) => (
                  <tr key={o._id}>
                    <td>
                      <strong>{o.number}</strong>
                    </td>
                    <td>
                      {new Date(o.createdAt).toLocaleString('de-DE', { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' })}
                      <small>
                        {o.mode === 'delivery' ? 'Delivery' : 'Pickup'} · {o.time === 'asap' ? 'ASAP' : o.time}
                      </small>
                    </td>
                    <td>
                      {o.customer.name}
                      <small>
                        <a href={`tel:${o.customer.phone}`}>{o.customer.phone}</a>
                      </small>
                      {o.customer.address && <small>{o.customer.address}</small>}
                    </td>
                    <td>
                      {o.items.map((i) => (
                        <div key={i.name}>
                          {i.quantity}× {i.name}
                        </div>
                      ))}
                      {o.notes && <small>“{o.notes}”</small>}
                    </td>
                    <td>
                      {euro(o.total)}
                      <small className={`pay ${o.paymentStatus || 'none'}`}>{PAYMENT[o.paymentStatus] || PAYMENT.none}</small>
                    </td>
                    <td>
                      <span className={`status ${o.status}`}>{LABEL[o.status]}</span>
                    </td>
                    <td style={{ textAlign: 'right', whiteSpace: 'nowrap' }}>
                      {NEXT[o.status] && (
                        <button type="button" className="btn btn-green btn-sm" onClick={() => setStatus(o._id, NEXT[o.status])}>
                          → {LABEL[NEXT[o.status]]}
                        </button>
                      )}{' '}
                      {['new', 'preparing'].includes(o.status) && (
                        <button type="button" className="btn btn-outline btn-sm" onClick={() => cancel(o)}>
                          Cancel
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
    </>
  );
}
