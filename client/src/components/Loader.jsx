import { useTranslation } from 'react-i18next';

// The app loader: the logo star draws itself, then its core, book and light appear
export const LOADER_SVG = `<svg class="nql-svg" viewBox="0 0 120 120" aria-hidden="true">
  <defs>
    <linearGradient id="nqlg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fbe9b0"/><stop offset=".5" stop-color="#e9bf62"/><stop offset="1" stop-color="#b8862a"/></linearGradient>
    <radialGradient id="nqlr" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#ffe7a0" stop-opacity=".6"/><stop offset="1" stop-color="#f2c868" stop-opacity="0"/></radialGradient>
    <radialGradient id="nqlc" cx=".5" cy=".35" r=".8"><stop offset="0" stop-color="#245a86"/><stop offset="1" stop-color="#071420"/></radialGradient>
  </defs>
  <circle class="nql-glow" cx="60" cy="60" r="56" fill="url(#nqlr)"/>
  <circle class="nql-orbit" cx="60" cy="60" r="55" fill="none" stroke="#e9bf62" stroke-opacity=".5" stroke-width="1" stroke-dasharray="1.5 5" stroke-linecap="round"/>
  <polygon class="nql-fill" points="60.0,16.0 72.9,28.9 91.1,28.9 91.1,47.1 104.0,60.0 91.1,72.9 91.1,91.1 72.9,91.1 60.0,104.0 47.1,91.1 28.9,91.1 28.9,72.9 16.0,60.0 28.9,47.1 28.9,28.9 47.1,28.9" fill="url(#nqlg)" stroke="url(#nqlg)" stroke-width="3" stroke-linejoin="round"/>
  <polygon class="nql-line" pathLength="1" points="60.0,16.0 72.9,28.9 91.1,28.9 91.1,47.1 104.0,60.0 91.1,72.9 91.1,91.1 72.9,91.1 60.0,104.0 47.1,91.1 28.9,91.1 28.9,72.9 16.0,60.0 28.9,47.1 28.9,28.9 47.1,28.9" fill="none" stroke="#fff3c9" stroke-width="1.6" stroke-linejoin="round"/>
  <circle class="nql-core" cx="60" cy="60" r="24" fill="url(#nqlc)" stroke="url(#nqlg)" stroke-width="1.6"/>
  <circle class="nql-orb" cx="60" cy="53" r="4.2" fill="#fffbe6"/>
  <g class="nql-book"><path d="M60 64c-5-4-11-4.500-17-3v15c6-1.500 12-1 17 3zM60 64c5-4 11-4.500 17-3v15c-6-1.500-12-1-17 3z" fill="url(#nqlg)"/><path d="M60 64v15" stroke="#0b1f33" stroke-width="1" stroke-linecap="round"/></g>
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
