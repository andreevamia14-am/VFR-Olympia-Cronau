import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { api } from '../../lib/api.js';
import { useLoad, euro, revealEditor } from './auth.jsx';
import I18nField from './I18nField.jsx';

const empty = { name: { de: '' }, description: { de: '' }, price: '', seniorPrice: '', seniorNote: '', normalNote: '', number: '', allergens: '', vegetarian: false, lockName: false, visible: true, available: true, image: '' };

function DishModal({ dish, categories, onClose, onSaved }) {
  const [f, setF] = useState({ ...empty, ...dish });
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  async function uploadImage(file) {
    const data = new FormData();
    data.append('file', file);
    const res = await api.post('/admin/upload', data);
    setF((x) => ({ ...x, image: res.url }));
  }

  async function save(e) {
    e.preventDefault();
    setBusy(true);
    try {
      const senior = String(f.seniorPrice ?? '').trim();
      const body = { ...f, price: Number(String(f.price).replace(',', '.')), seniorPrice: senior ? Number(senior.replace(',', '.')) : null };
      if (f._id) await api.put(`/admin/dishes/${f._id}`, body);
      else await api.post('/admin/dishes', body);
      onSaved();
    } catch (err) {
      setError(err.message);
      setBusy(false);
    }
  }

  async function remove() {
    if (!window.confirm('Delete this dish?')) return;
    await api.del(`/admin/dishes/${f._id}`);
    onSaved();
  }

  return (
    <div className="modal-back" onClick={onClose}>
      <form className="modal" onClick={(e) => e.stopPropagation()} onSubmit={save}>
        <h2>{f._id ? 'Edit dish' : 'Add dish'}</h2>
        <I18nField label="Name" value={f.name} onChange={(name) => setF((x) => ({ ...x, name }))} />
        <label className="switch" style={{ marginBottom: 16 }}>
          <input type="checkbox" checked={f.lockName} onChange={(e) => setF((x) => ({ ...x, lockName: e.target.checked }))} />
          Never translate the name (e.g. “Currywurst”)
        </label>
        <I18nField label="Description" value={f.description} onChange={(description) => setF((x) => ({ ...x, description }))} />
        <div className="row-2">
          <label className="field">
            <span>Price (€)</span>
            <input required inputMode="decimal" value={f.price} onChange={(e) => setF((x) => ({ ...x, price: e.target.value }))} />
          </label>
          <label className="field">
            <span>Category</span>
            <select value={f.category} onChange={(e) => setF((x) => ({ ...x, category: e.target.value }))}>
              {categories.map((c) => (
                <option key={c._id} value={c._id}>
                  {c.name.de}
                </option>
              ))}
            </select>
          </label>
        </div>
        <div className="row-2">
          <label className="field">
            <span>Senior portion price (optional)</span>
            <input inputMode="decimal" value={f.seniorPrice ?? ''} onChange={(e) => setF((x) => ({ ...x, seniorPrice: e.target.value }))} placeholder="e.g. 13,50 – empty = only one price" />
          </label>
          <label className="field">
            <span>Portion sizes (optional): senior / normal</span>
            <div style={{ display: 'flex', gap: 8 }}>
              <input value={f.seniorNote || ''} maxLength={20} onChange={(e) => setF((x) => ({ ...x, seniorNote: e.target.value }))} placeholder="125 g" />
              <input value={f.normalNote || ''} maxLength={20} onChange={(e) => setF((x) => ({ ...x, normalNote: e.target.value }))} placeholder="250 g" />
            </div>
          </label>
        </div>
        <div className="row-2">
          <label className="field">
            <span>No. on the printed menu</span>
            <input value={f.number || ''} maxLength={10} onChange={(e) => setF((x) => ({ ...x, number: e.target.value }))} placeholder="e.g. 43" />
          </label>
          <label className="field">
            <span>Allergens / additives</span>
            <input value={f.allergens || ''} maxLength={40} onChange={(e) => setF((x) => ({ ...x, allergens: e.target.value }))} placeholder="e.g. A,C,G,4" />
          </label>
        </div>
        <div className="field">
          <span>Photo (optional)</span>
          {f.image && <img src={f.image} alt="" style={{ width: 120, borderRadius: 10 }} />}
          <input type="file" accept="image/jpeg,image/png,image/webp" onChange={(e) => e.target.files[0] && uploadImage(e.target.files[0])} />
        </div>
        <div style={{ display: 'flex', gap: 20, flexWrap: 'wrap', marginBottom: 16 }}>
          <label className="switch">
            <input type="checkbox" checked={f.vegetarian} onChange={(e) => setF((x) => ({ ...x, vegetarian: e.target.checked }))} />
            Vegetarian
          </label>
          <label className="switch">
            <input type="checkbox" checked={f.visible} onChange={(e) => setF((x) => ({ ...x, visible: e.target.checked }))} />
            On menu
          </label>
          <label className="switch">
            <input type="checkbox" checked={f.available} onChange={(e) => setF((x) => ({ ...x, available: e.target.checked }))} />
            Available today
          </label>
        </div>
        {error && <p className="form-error">{error}</p>}
        <div className="modal-actions">
          {f._id && (
            <button type="button" className="btn btn-outline" style={{ color: 'var(--danger)', marginRight: 'auto' }} onClick={remove}>
              Delete
            </button>
          )}
          <button type="button" className="btn btn-outline" onClick={onClose}>
            Cancel
          </button>
          <button className="btn btn-green" disabled={busy}>
            Save, translate & publish
          </button>
        </div>
      </form>
    </div>
  );
}

function DigitalMenu() {
  const { data: menu, reload } = useLoad('/admin/menu');
  const [activeId, setActiveId] = useState(null);
  const [editing, setEditing] = useState(null);

  useEffect(() => {
    if (menu?.length && !menu.some((c) => c._id === activeId)) setActiveId(menu[0]._id);
  }, [menu, activeId]);

  if (!menu) return <div className="loading">…</div>;
  const cat = menu.find((c) => c._id === activeId);

  const toggle = (dish, key) => api.put(`/admin/dishes/${dish._id}`, { [key]: !dish[key] }).then(reload);

  async function move(list, index, delta, url) {
    const ids = list.map((x) => x._id);
    const j = index + delta;
    if (j < 0 || j >= ids.length) return;
    [ids[index], ids[j]] = [ids[j], ids[index]];
    await api.post(url, { ids });
    reload();
  }

  async function addCategory() {
    const name = window.prompt('Name of the new category (German):');
    if (!name) return;
    const c = await api.post('/admin/categories', { name: { de: name } });
    await reload();
    setActiveId(c._id);
  }

  async function deleteCategory() {
    if (!window.confirm(`Delete category “${cat.name.de}”?`)) return;
    try {
      await api.del(`/admin/categories/${cat._id}`);
      reload();
    } catch (err) {
      alert(err.message);
    }
  }

  return (
    <div className="grid-2-1 grid-side">
      <div className="panel cat-list">
        <h2>Categories</h2>
        {menu.map((c, i) => (
          <div key={c._id} style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
            <button type="button" className={c._id === activeId ? 'active' : ''} onClick={() => { setActiveId(c._id); revealEditor('menu-editor'); }}>
              <span>{c.name.de}</span>
              <span className="muted">{c.dishes.length}</span>
            </button>
            <button type="button" className="icon-btn" style={{ width: 28, height: 28 }} aria-label="Move up" onClick={() => move(menu, i, -1, '/admin/categories/reorder')}>
              ↑
            </button>
          </div>
        ))}
        <button type="button" className="btn btn-outline btn-sm" style={{ marginTop: 12 }} onClick={addCategory}>
          + New category
        </button>
      </div>

      {cat && (
        <div className="panel" id="menu-editor">
          <div className="panel-row">
            <h2>{cat.name.de}</h2>
            <div style={{ display: 'flex', gap: 8 }}>
              <label className="switch">
                <input
                  type="checkbox"
                  checked={cat.orderable}
                  onChange={() => api.put(`/admin/categories/${cat._id}`, { orderable: !cat.orderable }).then(reload)}
                />
                Online ordering
              </label>
              {cat.dishes.length === 0 && (
                <button type="button" className="btn btn-outline btn-sm" onClick={deleteCategory}>
                  Delete category
                </button>
              )}
              <button type="button" className="btn btn-green btn-sm" onClick={() => setEditing({ category: cat._id })}>
                + Add dish
              </button>
            </div>
          </div>
          <div className="table-wrap">
            <table className="table">
              <thead>
                <tr>
                  <th />
                  <th>Dish · translations</th>
                  <th>Price</th>
                  <th>Labels</th>
                  <th>On menu</th>
                  <th>Today</th>
                  <th />
                </tr>
              </thead>
              <tbody>
                {cat.dishes.map((d, i) => (
                  <tr key={d._id}>
                    <td>
                      <button type="button" className="icon-btn" style={{ width: 28, height: 28 }} aria-label="Move up" onClick={() => move(cat.dishes, i, -1, '/admin/dishes/reorder')}>
                        ↑
                      </button>
                    </td>
                    <td>
                      <strong>{d.name.de}</strong>
                      <small>{d.name.en}</small>
                      <small>
                        {['en', 'mk'].map((l) => (
                          <span key={l} style={{ marginRight: 8 }}>
                            {l.toUpperCase()} {d.name.unchecked?.includes(l) || d.description.unchecked?.includes(l) ? '· check' : '✓'}
                          </span>
                        ))}
                      </small>
                    </td>
                    <td>
                      {typeof d.seniorPrice === 'number' && <small className="muted">{euro(d.seniorPrice)} / </small>}
                      {euro(d.price)}
                    </td>
                    <td>{d.vegetarian ? 'Vegetarian' : '—'}</td>
                    <td>
                      <label className="switch">
                        <input type="checkbox" checked={d.visible} onChange={() => toggle(d, 'visible')} aria-label="On menu" />
                      </label>
                    </td>
                    <td>
                      <label className="switch">
                        <input type="checkbox" checked={d.available} onChange={() => toggle(d, 'available')} aria-label="Available today" />
                        {!d.available && <span className="status off">Sold out</span>}
                      </label>
                    </td>
                    <td>
                      <button type="button" className="btn btn-outline btn-sm" onClick={() => setEditing(d)}>
                        Edit
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className="muted" style={{ fontSize: '0.8rem', marginTop: 12 }}>
            New dishes are written in German and translated automatically. Tip: switch “Today” off when a dish is sold out – it is
            marked on the website and cannot be ordered until you switch it on again.
          </p>
        </div>
      )}
      {editing && (
        <DishModal
          dish={editing}
          categories={menu}
          onClose={() => setEditing(null)}
          onSaved={() => {
            setEditing(null);
            reload();
          }}
        />
      )}
    </div>
  );
}

function PdfMenu() {
  const { data, reload } = useLoad('/site');
  const [busy, setBusy] = useState(false);
  async function upload(file) {
    const fd = new FormData();
    fd.append('file', file);
    setBusy(true);
    try {
      await api.post('/admin/settings/menu-pdf', fd);
      await reload();
    } catch (err) {
      alert(err.message);
    } finally {
      setBusy(false);
    }
  }
  return (
    <div className="panel" style={{ maxWidth: 560 }}>
      <h2>PDF menu</h2>
      {data?.menuPdf ? (
        <p>
          Current: <a href={data.menuPdf} target="_blank" rel="noreferrer">open PDF ↗</a>
        </p>
      ) : (
        <p className="muted">No PDF uploaded yet. The “PDF menu” button on the website appears after uploading.</p>
      )}
      <input type="file" accept="application/pdf" disabled={busy} onChange={(e) => e.target.files[0] && upload(e.target.files[0])} />
    </div>
  );
}

function LunchMenu() {
  const { data, reload } = useLoad('/admin/settings');
  const [lunch, setLunch] = useState(null);
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    if (data) {
      const items = [1, 2, 3, 4, 5].map((day) => data.lunch?.items?.find((x) => x.day === day) || { day, dish: { de: '' }, price: '' });
      setLunch({ ...data.lunch, items });
    }
  }, [data]);

  if (!lunch) return <div className="loading">…</div>;
  const days = ['', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'];
  const setItem = (i, patch) => setLunch((l) => ({ ...l, items: l.items.map((x, j) => (j === i ? { ...x, ...patch } : x)) }));

  async function save() {
    await api.put('/admin/settings', {
      lunch: {
        ...lunch,
        week: Number(lunch.week),
        items: lunch.items.filter((x) => x.dish?.de).map((x) => ({ ...x, price: Number(String(x.price).replace(',', '.')) })),
      },
    });
    await reload();
    setSaved(true);
    setTimeout(() => setSaved(false), 2500);
  }

  return (
    <div className="panel" style={{ maxWidth: 760 }}>
      <div className="panel-row">
        <h2>Weekly lunch menu</h2>
        <button type="button" className="btn btn-green btn-sm" onClick={save}>
          {saved ? 'Saved ✓' : 'Save, translate & publish'}
        </button>
      </div>
      <div className="row-2" style={{ gridTemplateColumns: '1fr 1fr 1fr' }}>
        <label className="field">
          <span>Calendar week</span>
          <input type="number" min="1" max="53" value={lunch.week || ''} onChange={(e) => setLunch((l) => ({ ...l, week: e.target.value }))} />
        </label>
        <label className="field">
          <span>From</span>
          <input type="time" value={lunch.from} onChange={(e) => setLunch((l) => ({ ...l, from: e.target.value }))} />
        </label>
        <label className="field">
          <span>To</span>
          <input type="time" value={lunch.to} onChange={(e) => setLunch((l) => ({ ...l, to: e.target.value }))} />
        </label>
      </div>
      {lunch.items.map((item, i) => (
        <div key={item.day} className="row-2" style={{ gridTemplateColumns: '1fr 120px', alignItems: 'end' }}>
          <label className="field">
            <span>{days[item.day]}</span>
            <input value={item.dish?.de || ''} placeholder="Dish (German)" onChange={(e) => setItem(i, { dish: { de: e.target.value } })} />
          </label>
          <label className="field">
            <span>Price (€)</span>
            <input inputMode="decimal" value={item.price ?? ''} onChange={(e) => setItem(i, { price: e.target.value })} />
          </label>
        </div>
      ))}
      <small className="muted">Write in German – English and Macedonian are translated when you save. Leave a day empty to hide it.</small>
    </div>
  );
}

export default function MenuAdmin() {
  const [params, setParams] = useSearchParams();
  const tab = params.get('tab') || 'digital';
  const tabs = { digital: 'Digital menu', pdf: 'PDF menu', lunch: 'Weekly lunch' };
  return (
    <>
      <div className="admin-head">
        <div>
          <small className="muted">Changes appear on the website immediately</small>
          <h1>Menu</h1>
        </div>
      </div>
      <div className="admin-tabs" role="tablist">
        {Object.entries(tabs).map(([k, v]) => (
          <button key={k} type="button" role="tab" aria-selected={tab === k} onClick={() => setParams({ tab: k })}>
            {v}
          </button>
        ))}
      </div>
      {tab === 'digital' && <DigitalMenu />}
      {tab === 'pdf' && <PdfMenu />}
      {tab === 'lunch' && <LunchMenu />}
    </>
  );
}
