import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { api } from '../../lib/api.js';
import { useLoad, revealEditor } from './auth.jsx';
import I18nField from './I18nField.jsx';

const SECTIONS = {
  hero: { title: 'Top banner', sub: 'Photo, title, text', fields: [['eyebrow', 'Small line above the title'], ['title', 'Title'], ['text', 'Text', true]] },
  welcome: { title: 'Welcome text', sub: 'About the house', fields: [['eyebrow', 'Small line'], ['title', 'Title'], ['text', 'Text (empty line = new paragraph)', true]] },
  seasonal: { title: 'Seasonal offer', sub: 'e.g. kale season', fields: [['eyebrow', 'Small line'], ['title', 'Title'], ['text', 'Text', true]] },
  events: { title: 'Parties & events', sub: 'Text & photo', fields: [['eyebrow', 'Small line'], ['title', 'Title'], ['text', 'Text', true]] },
  reserve: { title: 'Table booking page', sub: 'Photo', fields: [] },
  notice: { title: 'Notice banner', sub: 'e.g. “Closed 24 Dec”' },
};

export default function PagesAdmin() {
  const [params, setParams] = useSearchParams();
  const section = params.get('section') || 'hero';
  const { data, reload } = useLoad('/admin/settings');
  const [draft, setDraft] = useState(null);
  const [state, setState] = useState('');

  useEffect(() => {
    if (data) setDraft({ content: data.content, notice: data.notice });
  }, [data]);

  if (!draft) return <div className="loading">…</div>;

  const isNotice = section === 'notice';
  const current = (isNotice ? draft.notice : draft.content[section]) || {};
  const update = (patch) =>
    setDraft((d) =>
      isNotice ? { ...d, notice: { ...d.notice, ...patch } } : { ...d, content: { ...d.content, [section]: { ...d.content[section], ...patch } } }
    );

  async function uploadHero(file) {
    const fd = new FormData();
    fd.append('file', file);
    const res = await api.post('/admin/upload', fd);
    update({ image: res.url });
  }

  async function save() {
    setState('saving');
    try {
      await api.put('/admin/settings', draft);
      await reload();
      setState('saved');
      setTimeout(() => setState(''), 2500);
    } catch (err) {
      setState('');
      alert(err.message);
    }
  }

  return (
    <>
      <div className="admin-head">
        <div>
          <small className="muted">Pages & texts · Homepage</small>
          <h1>Edit homepage</h1>
        </div>
        <div className="actions">
          <a className="btn btn-outline" href="/" target="_blank" rel="noreferrer">
            Preview ↗
          </a>
          <button type="button" className="btn btn-green" onClick={save} disabled={state === 'saving'}>
            {state === 'saved' ? 'Published ✓' : state === 'saving' ? 'Translating…' : 'Save, translate & publish'}
          </button>
        </div>
      </div>

      <div className="grid-2-1 grid-side">
        <div className="panel cat-list">
          {Object.entries(SECTIONS).map(([k, v]) => (
            <button key={k} type="button" className={k === section ? 'active' : ''} onClick={() => { setParams({ section: k }); revealEditor('page-editor'); }}>
              <span>
                {v.title}
                <br />
                <small className="muted">{v.sub}</small>
              </span>
            </button>
          ))}
          <p className="muted" style={{ fontSize: '0.78rem', padding: '12px' }}>
            Lunch menu → Menu · Opening hours & contact → Team & settings. Google reviews and Instagram are loaded automatically.
          </p>
        </div>

        <div className="panel" id="page-editor">
          <h2>{SECTIONS[section].title}</h2>
          <p className="muted" style={{ fontSize: '0.85rem' }}>
            Original language is German. Write here, and when you save, English and Macedonian are translated automatically
            (marked “auto” until a person checks them).
          </p>

          {['hero', 'seasonal', 'events', 'reserve'].includes(section) && (
            <div className="field">
              <span>Photo</span>
              <small className="muted">Same photo in every language. Best in landscape, at least 2000 px wide.</small>
              {current.image && <img src={current.image} alt="" style={{ width: 240, borderRadius: 12 }} />}
              <input type="file" accept="image/jpeg,image/png,image/webp" onChange={(e) => e.target.files[0] && uploadHero(e.target.files[0])} />
            </div>
          )}

          {isNotice ? (
            <>
              <I18nField label="Notice text" value={current.text} onChange={(text) => update({ text })} />
              <label className="switch">
                <input type="checkbox" checked={current.enabled} onChange={(e) => update({ enabled: e.target.checked })} />
                Show the banner at the top of every page
              </label>
            </>
          ) : (
            <>
              {SECTIONS[section].fields.map(([key, label, multi]) => (
                <I18nField key={`${section}-${key}`} label={label} multiline={multi} value={current[key]} onChange={(val) => update({ [key]: val })} />
              ))}
              {section !== 'reserve' && (
                <>
                  <label className="switch">
                    <input type="checkbox" checked={current.visible} onChange={(e) => update({ visible: e.target.checked })} />
                    Show this section on the website
                  </label>
                  <p className="muted" style={{ fontSize: '0.8rem' }}>
                    Turn off to hide it in all languages without deleting it.
                  </p>
                </>
              )}
            </>
          )}
        </div>
      </div>
    </>
  );
}
