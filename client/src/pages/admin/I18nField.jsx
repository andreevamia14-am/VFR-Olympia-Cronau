import { useState } from 'react';

const NAMES = { de: 'Deutsch', en: 'English', mk: 'Македонски', sr: 'Srpski', hr: 'Hrvatski', bs: 'Bosanski' };

/**
 * Edits a text in all website languages. German is the original: when it changes, the
 * machine translations that nobody has checked yet are cleared so the server re-translates them.
 */
export default function I18nField({ label, value, onChange, multiline = false, hint }) {
  const [lang, setLang] = useState('de');
  const v = { de: '', en: '', mk: '', sr: '', hr: '', bs: '', unchecked: [], ...(value || {}) };

  function edit(text) {
    if (lang === 'de') {
      const next = { ...v, de: text };
      for (const l of ['en', 'mk']) if (v.unchecked.includes(l)) next[l] = '';
      onChange(next);
    } else {
      onChange({ ...v, [lang]: text, unchecked: v.unchecked.filter((l) => l !== lang) });
    }
  }

  const Input = multiline ? 'textarea' : 'input';
  return (
    <div className="field">
      <span>{label}</span>
      <div className="lang-tabs">
        {Object.entries(NAMES).map(([l, name]) => (
          <button key={l} type="button" aria-pressed={lang === l} onClick={() => setLang(l)}>
            {name}
            {v.unchecked.includes(l) && <span className="flag-unchecked">auto</span>}
          </button>
        ))}
      </div>
      <Input
        value={v[lang]}
        onChange={(e) => edit(e.target.value)}
        rows={multiline ? 5 : undefined}
        placeholder={
          lang === 'sr' ? 'Leave empty to show the German text' : lang === 'hr' || lang === 'bs' ? 'Leave empty to show the Serbian text' : lang !== 'de' ? 'Leave empty to translate automatically when saving' : ''
        }
      />
      {lang !== 'de' && v.unchecked.includes(lang) && v[lang] && (
        <button
          type="button"
          className="btn btn-outline btn-sm"
          style={{ alignSelf: 'flex-start' }}
          onClick={() => onChange({ ...v, unchecked: v.unchecked.filter((l) => l !== lang) })}
        >
          ✓ Mark translation as checked
        </button>
      )}
      {hint && <small className="muted">{hint}</small>}
    </div>
  );
}
