import { useState } from 'react';
import { api } from '../../lib/api.js';
import { useLoad } from './auth.jsx';

const TABS = { pending: 'Waiting for approval', published: 'On the website', hidden: 'Hidden' };
const LANG = { de: 'German', en: 'English', mk: 'Macedonian', sr: 'Serbian', hr: 'Croatian', bs: 'Bosnian' };

function ReviewCard({ review, onChange, onDelete }) {
  const [reply, setReply] = useState(review.reply || '');
  const [saved, setSaved] = useState(false);

  async function saveReply() {
    await onChange({ reply });
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  }

  return (
    <article className="panel" style={{ display: 'grid', gap: 10 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', gap: 12, flexWrap: 'wrap' }}>
        <div>
          <span style={{ color: '#b8893a', letterSpacing: 2 }}>{'★'.repeat(review.rating) + '☆'.repeat(5 - review.rating)}</span>
          <strong style={{ marginLeft: 10 }}>{review.name}</strong>
          <small className="muted" style={{ marginLeft: 10 }}>
            {new Date(review.createdAt).toLocaleDateString('en-GB')} · {LANG[review.language] || review.language}
          </small>
        </div>
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
          {review.status !== 'published' && (
            <button type="button" className="btn btn-green btn-sm" onClick={() => onChange({ status: 'published' })}>
              ✓ Publish
            </button>
          )}
          {review.status !== 'hidden' && (
            <button type="button" className="btn btn-outline btn-sm" onClick={() => onChange({ status: 'hidden' })}>
              Hide
            </button>
          )}
          <button type="button" className="btn btn-outline btn-sm" onClick={onDelete}>
            Delete
          </button>
        </div>
      </div>
      <p style={{ margin: 0, whiteSpace: 'pre-line' }}>{review.text}</p>
      <label className="field" style={{ margin: 0 }}>
        <span>Public reply (optional)</span>
        <textarea rows={2} maxLength={600} value={reply} onChange={(e) => setReply(e.target.value)} placeholder="e.g. Thank you for your visit!" />
      </label>
      {reply !== (review.reply || '') || saved ? (
        <button type="button" className="btn btn-outline btn-sm" style={{ justifySelf: 'start' }} onClick={saveReply} disabled={saved}>
          {saved ? 'Saved ✓' : 'Save reply'}
        </button>
      ) : null}
    </article>
  );
}

export default function ReviewsAdmin() {
  const [tab, setTab] = useState('pending');
  const { data, reload } = useLoad('/admin/reviews');
  const all = data || [];
  const list = all.filter((r) => r.status === tab);

  const update = (id, body) => api.patch(`/admin/reviews/${id}`, body).then(reload);
  const remove = (id) => window.confirm('Delete this review for good?') && api.del(`/admin/reviews/${id}`).then(reload);

  return (
    <>
      <div className="admin-head">
        <div>
          <small className="muted">Written by guests on the website</small>
          <h1>Reviews</h1>
        </div>
      </div>
      <p className="muted" style={{ marginTop: -8 }}>
        New reviews stay hidden until you publish them. Google reviews can be added under Team &amp; settings.
      </p>

      <div className="admin-tabs" role="tablist">
        {Object.entries(TABS).map(([k, label]) => (
          <button key={k} type="button" role="tab" aria-selected={tab === k} onClick={() => setTab(k)}>
            {label} ({all.filter((r) => r.status === k).length})
          </button>
        ))}
      </div>

      {!data && <div className="loading">…</div>}
      {data && !list.length && <p className="muted">Nothing here.</p>}
      <div style={{ display: 'grid', gap: 14 }}>
        {list.map((r) => (
          <ReviewCard key={r._id} review={r} onChange={(body) => update(r._id, body)} onDelete={() => remove(r._id)} />
        ))}
      </div>
    </>
  );
}
