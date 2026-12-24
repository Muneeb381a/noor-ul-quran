import { useTranslation } from 'react-i18next';

// The app loader: the logo crescent swings in, then the star and its light appear
export const LOADER_SVG = `<svg class="nql-svg" viewBox="0 0 120 120" aria-hidden="true">
  <defs>
    <linearGradient id="nqlg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f6df9c"/><stop offset="1" stop-color="#d8aa45"/></linearGradient>
    <radialGradient id="nqlr" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#ffe9a8" stop-opacity=".55"/><stop offset="1" stop-color="#ffe9a8" stop-opacity="0"/></radialGradient>
    <mask id="nqlm"><rect width="120" height="120" fill="#fff"/><circle cx="60" cy="52.3" r="27.5" fill="#000"/></mask>
  </defs>
  <circle class="nql-orbit" cx="60" cy="60" r="56" fill="none" stroke="#e9bf62" stroke-opacity=".5" stroke-width="1" stroke-dasharray="1.5 5" stroke-linecap="round"/>
  <circle class="nql-glow" cx="60" cy="52" r="30" fill="url(#nqlr)"/>
  <circle class="nql-moon" cx="60" cy="64" r="35" fill="url(#nqlg)" mask="url(#nqlm)"/>
  <path class="nql-star" fill-rule="evenodd" fill="#fff6d8" d="M60.0,39.8 L63.8,43.6 L69.2,43.6 L69.2,49.0 L73.0,52.8 L69.2,56.6 L69.2,62.0 L63.8,62.0 L60.0,65.8 L56.2,62.0 L50.8,62.0 L50.8,56.6 L47.0,52.8 L50.8,49.0 L50.8,43.6 L56.2,43.6Z M62.6 52.8a2.6 2.6 0 1 0 -5.2 0a2.6 2.6 0 1 0 5.2 0Z"/>
</svg>`;

export default function Loader({ label, full = false }) {
  const { t } = useTranslation();
  return (
    <div className={`nql${full ? ' full' : ''}`} role="status" aria-live="polite">
      <div dangerouslySetInnerHTML={{ __html: LOADER_SVG }} />
      <span className="nql-label">{label || t('Loading...')}</span>
      <span className="nql-bar" aria-hidden="true"><i /></span>
    </div>
  );
}
