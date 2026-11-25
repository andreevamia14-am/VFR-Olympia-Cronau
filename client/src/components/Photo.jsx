import { useI18n } from '../i18n/I18nProvider.jsx';

// Shows a real image when one exists, otherwise the striped placeholder from the design.
export default function Photo({ src, label, tone, className = '', style, children, alt }) {
  const { s } = useI18n();
  return (
    <div className={`photo ${tone || ''} ${className}`} style={style}>
      {src ? (
        <img src={src} alt={alt ?? label ?? ''} loading="lazy" />
      ) : (
        label && <span className="photo-label">{s.photo}: {label}</span>
      )}
      {children}
    </div>
  );
}
