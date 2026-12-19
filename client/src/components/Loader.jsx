import { useTranslation } from 'react-i18next';

// The app loader: a mihrab that draws itself around a light that grows and fades, like the app icon
export const LOADER_SVG = `<svg class="nql-svg" viewBox="0 0 120 140" aria-hidden="true">
  <defs>
    <linearGradient id="nqlg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f6dfa0"/><stop offset=".6" stop-color="#e7bb5f"/><stop offset="1" stop-color="#b98a2e"/></linearGradient>
    <radialGradient id="nqlr" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#ffe9a8" stop-opacity=".9"/><stop offset="1" stop-color="#f2c868" stop-opacity="0"/></radialGradient>
  </defs>
  <circle class="nql-glow" cx="60" cy="86" r="34" fill="url(#nqlr)"/>
  <path class="nql-arch" pathLength="1" d="M20 130V74C20 50 42 34 60 16C78 34 100 50 100 74V130" fill="none" stroke="url(#nqlg)" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>
  <path class="nql-arch2" pathLength="1" d="M31 130V76C31 58 46 46 60 34C74 46 89 58 89 76V130" fill="none" stroke="#e7bb5f" stroke-opacity=".4" stroke-width="1.6" stroke-linecap="round"/>
  <g class="nql-rays" stroke="url(#nqlg)" stroke-width="3" stroke-linecap="round">
    <path d="M60 66v-9"/><path d="M47 70l-6-7"/><path d="M73 70l6-7"/><path d="M38 82l-8-2"/><path d="M82 82l8-2"/>
  </g>
  <circle class="nql-orb" cx="60" cy="86" r="9" fill="#fff3c9"/>
  <path class="nql-book" d="M60 108c-7-5-16-6-24-5v16c8-1 17 0 24 5zM60 108c7-5 16-6 24-5v16c-8-1-17 0-24 5z" fill="url(#nqlg)"/>
  <path class="nql-moon" d="M60 4a6 6 0 1 0 4 10.4A4.8 4.8 0 1 1 60 4z" fill="url(#nqlg)"/>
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
