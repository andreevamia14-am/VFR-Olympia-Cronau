import { useRef, useState } from 'react';
import { api } from '../../lib/api.js';
import { useLoad } from './auth.jsx';

const CATEGORIES = { food: 'Food', rooms: 'Rooms', parties: 'Parties', guests: 'Guest photos' };

export default function GalleryAdmin() {
  const [tab, setTab] = useState('pending');
  const [category, setCategory] = useState('food');
  const [busy, setBusy] = useState(false);
  const inputRef = useRef(null);
  const pending = useLoad('/admin/gallery?status=pending');
  const published = useLoad('/admin/gallery?status=published');

  const reload = () => Promise.all([pending.reload(), published.reload()]);
  const update = (id, body) => api.patch(`/admin/gallery/${id}`, body).then(reload);
  const remove = (id) => window.confirm('Delete this photo for good?') && api.del(`/admin/gallery/${id}`).then(reload);

  async function upload(files) {
    if (!files.length) return;
    const data = new FormData();
    [...files].forEach((f) => data.append('photos', f));
    data.append('category', category);
    setBusy(true);
    try {
      await api.post('/admin/gallery', data);
      setTab('published');
      await reload();
    } catch (err) {
      alert(err.message);
    } finally {
      setBusy(false);
    }
  }

  const list = (tab === 'pending' ? pending.data : published.data) || [];

  return (
    <>
      <div className="admin-head">
        <div>
          <small className="muted">Your photos and photos sent by guests</small>
          <h1>Gallery</h1>
        </div>
        <div className="actions">
          <select className="input" style={{ width: 'auto' }} value={category} onChange={(e) => setCategory(e.target.value)} aria-label="Category">
            {Object.entries(CATEGORIES).map(([k, v]) => (
              <option key={k} value={k}>
                {v}
              </option>
            ))}
          </select>
          <button type="button" className="btn btn-green" disabled={busy} onClick={() => inputRef.current?.click()}>
            {busy ? 'Uploading…' : '+ Upload photos'}
          </button>
          <input ref={inputRef} type="file" accept="image/jpeg,image/png,image/webp" multiple hidden onChange={(e) => upload(e.target.files)} />
        </div>
      </div>

      <div
        className="dropzone"
        style={{ marginBottom: 20 }}
        onDragOver={(e) => e.preventDefault()}
        onDrop={(e) => {
          e.preventDefault();
          upload(e.dataTransfer.files);
        }}
      >
        Drop photos here · they appear on the website right away in “{CATEGORIES[category]}”
      </div>

      <div className="admin-tabs" role="tablist">
        <button type="button" role="tab" aria-selected={tab === 'pending'} onClick={() => setTab('pending')}>
          Waiting for approval ({pending.data?.length ?? 0})
        </button>
        <button type="button" role="tab" aria-selected={tab === 'published'} onClick={() => setTab('published')}>
          Published ({published.data?.length ?? 0})
        </button>
      </div>

      {list.length === 0 && <p className="muted">No photos here.</p>}
      <div className="photo-cards">
        {list.map((p) => (
          <div className="photo-card" key={p._id}>
            <a href={p.url} target="_blank" rel="noreferrer">
              <img src={p.url} alt={p.caption || ''} loading="lazy" />
            </a>
            <div className="body">
              <span className="status" style={{ marginBottom: 6 }}>
                {p.source === 'guest' ? 'Guest photo' : CATEGORIES[p.category]}
              </span>
              {p.author && <div>
                <strong>{p.author}</strong>
              </div>}
              {p.caption && <div className="muted">“{p.caption}”</div>}
              <small className="muted">
                {new Date(p.createdAt).toLocaleString('en-GB', { dateStyle: 'medium', timeStyle: 'short' })}
                {p.rightsConfirmed && ' · rights confirmed ✓'}
              </small>
              {tab === 'published' && (
                <select className="input" style={{ marginTop: 8, padding: 6 }} value={p.category} onChange={(e) => update(p._id, { category: e.target.value })}>
                  {Object.entries(CATEGORIES).map(([k, v]) => (
                    <option key={k} value={k}>
                      {v}
                    </option>
                  ))}
                </select>
              )}
              <div className="btns">
                {tab === 'pending' ? (
                  <>
                    <button type="button" className="btn btn-outline btn-sm" onClick={() => update(p._id, { status: 'rejected' })}>
                      Reject
                    </button>
                    <button type="button" className="btn btn-green btn-sm" onClick={() => update(p._id, { status: 'published' })}>
                      Approve
                    </button>
                  </>
                ) : (
                  <>
                    <button type="button" className="btn btn-outline btn-sm" onClick={() => update(p._id, { status: 'pending' })}>
                      Hide
                    </button>
                    <button type="button" className="btn btn-outline btn-sm" style={{ color: 'var(--danger)' }} onClick={() => remove(p._id)}>
                      Delete
                    </button>
                  </>
                )}
              </div>
            </div>
          </div>
        ))}
      </div>
    </>
  );
}
