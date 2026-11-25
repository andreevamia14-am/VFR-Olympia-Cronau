import { useEffect, useRef, useState } from 'react';
import { useI18n } from '../i18n/I18nProvider.jsx';

// Sticky category bar for long menus: jumps to a category and highlights the one in view.
// Each category section needs id={`${prefix}-${slug}`} and data-id={_id}.
export default function CategoryNav({ categories, prefix }) {
  const { tx } = useI18n();
  const [active, setActive] = useState(null);
  const barRef = useRef(null);

  useEffect(() => {
    const els = categories.map((c) => document.getElementById(`${prefix}-${c.slug}`)).filter(Boolean);
    if (!els.length || !('IntersectionObserver' in window)) return;
    const io = new IntersectionObserver(
      (entries) => {
        const hit = entries.filter((e) => e.isIntersecting).sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top)[0];
        if (hit) setActive(hit.target.dataset.id);
      },
      { rootMargin: '-160px 0px -55% 0px' }
    );
    els.forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, [categories, prefix]);

  // Keeps the highlighted category visible inside the horizontally scrolling bar.
  useEffect(() => {
    const bar = barRef.current;
    const btn = bar?.querySelector('[aria-current="true"]');
    if (btn) bar.scrollTo({ left: btn.offsetLeft - bar.clientWidth / 2 + btn.clientWidth / 2, behavior: 'smooth' });
  }, [active]);

  const go = (c) => {
    const el = document.getElementById(`${prefix}-${c.slug}`);
    if (!el) return;
    setActive(c._id);
    window.scrollTo({ top: el.getBoundingClientRect().top + window.scrollY - 150, behavior: 'smooth' });
  };

  return (
    <nav className="cat-nav" ref={barRef}>
      {categories.map((c) => (
        <button key={c._id} type="button" className="tab" aria-current={c._id === (active || categories[0]?._id)} onClick={() => go(c)}>
          {tx(c.name)}
        </button>
      ))}
    </nav>
  );
}
