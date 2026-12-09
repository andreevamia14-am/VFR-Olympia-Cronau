import { useEffect, useRef, useState } from 'react';
import { useI18n } from '../i18n/I18nProvider.jsx';
import { useSite } from '../lib/SiteProvider.jsx';
import { api } from '../lib/api.js';
import Photo from '../components/Photo.jsx';
import { Crumb } from '../components/Layout.jsx';
import { useT } from '../i18n/olympia.js';

const FILTERS = ['all', 'food', 'rooms', 'parties', 'guests'];
// Repeating mosaic pattern from the design.
const SHAPES = ['wide tall', '', '', 'tall', '', '', '', '', '', 'wide', '', ''];
const MAX_MB = 10;

function Upload() {
  const { s } = useI18n();
  const { site } = useSite();
  const inputRef = useRef(null);
  const [files, setFiles] = useState([]);
  const [over, setOver] = useState(false);
  const [author, setAuthor] = useState('');
  const [caption, setCaption] = useState('');
  const [rights, setRights] = useState(false);
  const [status, setStatus] = useState({ busy: false, error: '', done: false });

  useEffect(() => () => files.forEach((f) => URL.revokeObjectURL(f.preview)), [files]);

  function add(list) {
    const ok = [...list].filter((f) => /^image\/(jpeg|png|webp)$/.test(f.type) && f.size <= MAX_MB * 1024 * 1024);
    setStatus((st) => ({ ...st, error: ok.length < list.length ? s.gallery.tooBig : '', done: false }));
    setFiles((cur) => [...cur, ...ok.map((file) => ({ file, preview: URL.createObjectURL(file) }))].slice(0, 10));
  }

  async function submit(e) {
    e.preventDefault();
    const data = new FormData();
    files.forEach((f) => data.append('photos', f.file));
    data.append('author', author);
    data.append('caption', caption);
    data.append('rights', String(rights));
    setStatus({ busy: true, error: '', done: false });
    try {
      await api.post('/gallery', data);
      setFiles([]);
      setCaption('');
      setRights(false);
      setStatus({ busy: false, error: '', done: true });
    } catch (err) {
      setStatus({ busy: false, error: err.status === 400 ? err.message : s.errors.generic, done: false });
    }
  }

  return (
    <section className="section tint">
      <div className="container split">
        <div>
          <span className="eyebrow">{s.gallery.shareEyebrow}</span>
          <h2>{s.gallery.shareTitle}</h2>
          <p className="muted">{s.gallery.shareText}</p>
          {site?.social?.instagram && (
            <p className="muted">
              {s.gallery.tagUs}{' '}
              <a href={`https://www.instagram.com/${site.social.instagram}/`} target="_blank" rel="noreferrer">
                @{site.social.instagram}
              </a>
            </p>
          )}
        </div>
        <form className="card" onSubmit={submit}>
          <div
            className={`dropzone ${over ? 'over' : ''}`}
            role="button"
            tabIndex={0}
            onClick={() => inputRef.current?.click()}
            onKeyDown={(e) => (e.key === 'Enter' || e.key === ' ') && inputRef.current?.click()}
            onDragOver={(e) => {
              e.preventDefault();
              setOver(true);
            }}
            onDragLeave={() => setOver(false)}
            onDrop={(e) => {
              e.preventDefault();
              setOver(false);
              add(e.dataTransfer.files);
            }}
          >
            <strong>{s.gallery.drop}</strong>
            <div className="muted" style={{ fontSize: '0.85rem' }}>
              {s.gallery.dropSub}
            </div>
            <input
              ref={inputRef}
              type="file"
              accept="image/jpeg,image/png,image/webp"
              multiple
              hidden
              onChange={(e) => {
                add(e.target.files);
                e.target.value = '';
              }}
            />
          </div>
          {files.length > 0 && (
            <div className="previews">
              {files.map((f, i) => (
                <div className="thumb" key={f.preview}>
                  <img src={f.preview} alt="" />
                  <button type="button" aria-label="Remove" onClick={() => setFiles((cur) => cur.filter((_, j) => j !== i))}>
                    ×
                  </button>
                </div>
              ))}
            </div>
          )}
          <div className="row-2" style={{ marginTop: 16 }}>
            <label className="field">
              <span>{s.gallery.author}</span>
              <input value={author} onChange={(e) => setAuthor(e.target.value)} maxLength={80} />
            </label>
            <label className="field">
              <span>{s.gallery.caption}</span>
              <input value={caption} onChange={(e) => setCaption(e.target.value)} maxLength={200} />
            </label>
          </div>
          <label className="check">
            <input type="checkbox" checked={rights} onChange={(e) => setRights(e.target.checked)} required />
            <span>{s.gallery.rights}</span>
          </label>
          {status.error && <p className="form-error">{status.error}</p>}
          {status.done && <p style={{ color: 'var(--green-700)', fontWeight: 600 }}>{s.gallery.uploaded}</p>}
          <button type="submit" className="btn btn-green btn-block" disabled={!files.length || !rights || status.busy}>
            {s.gallery.upload(files.length || 1)}
          </button>
        </form>
      </div>
    </section>
  );
}

export default function Gallery() {
  const { s } = useI18n();
  const t = useT();
  const [photos, setPhotos] = useState(null);
  const [filter, setFilter] = useState('all');
  const [open, setOpen] = useState(null);

  useEffect(() => {
    api.get('/gallery').then(setPhotos).catch(() => setPhotos([]));
  }, []);

  useEffect(() => {
    if (!open) return undefined;
    const close = (e) => e.key === 'Escape' && setOpen(null);
    window.addEventListener('keydown', close);
    return () => window.removeEventListener('keydown', close);
  }, [open]);

  const shown = (photos || []).filter((p) => filter === 'all' || p.category === filter);

  return (
    <>
      <section className="page-top">
        <div className="container page-top-row">
          <div>
            <Crumb label={t.gallery.crumb} />
            <h1>
              {t.gallery.title[0]}
              <em>{t.gallery.title[1]}</em>
            </h1>
            <p className="muted narrow">{t.gallery.intro}</p>
          </div>
          <div className="pill-row" role="tablist">
            {FILTERS.map((f) => (
              <button key={f} type="button" role="tab" className="pill" aria-selected={filter === f} onClick={() => setFilter(f)}>
                {s.gallery.filters[f]}
              </button>
            ))}
          </div>
        </div>
      </section>
      <section className="section-tight">
        <div className="container">
          <div className="gallery-grid">
            {photos && photos.length === 0
              ? // No photos uploaded yet: show the placeholders from the design.
                s.gallery.placeholders.map((label, i) => (
                  <Photo key={label} label={label} className={SHAPES[i % SHAPES.length]} tone={i % 3 === 1 ? 'gold' : ''} />
                ))
              : shown.map((p, i) => (
                  <button key={p._id} type="button" className={`photo ${SHAPES[i % SHAPES.length]}`} onClick={() => setOpen(p)}>
                    <img src={p.url} alt={p.caption || ''} loading="lazy" />
                    {(p.caption || p.source === 'guest') && (
                      <figcaption>
                        {p.source === 'guest' && `${s.gallery.guestPhoto}${p.author ? ` · ${p.author}` : ''}`}
                        {p.caption && <div>{p.caption}</div>}
                      </figcaption>
                    )}
                  </button>
                ))}
          </div>
        </div>
      </section>
      <Upload />
      {open && (
        <div className="lightbox" role="dialog" aria-modal="true" onClick={() => setOpen(null)}>
          <img src={open.url} alt={open.caption || ''} />
          <button type="button" className="btn btn-gold btn-sm" onClick={() => setOpen(null)}>
            ✕
          </button>
        </div>
      )}
    </>
  );
}
