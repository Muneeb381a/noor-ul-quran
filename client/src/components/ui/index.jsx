import { useEffect } from 'react';
import { createPortal } from 'react-dom';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { useLang } from '../../context/LanguageContext';

const PATHS = {
  home: 'M3 10.5 12 3l9 7.5M5 9.5V21h5v-6h4v6h5V9.5',
  book: 'M12 6c-2-1.5-5-2-9-2v14c4 0 7 .5 9 2 2-1.5 5-2 9-2V4c-4 0-7 .5-9 2zm0 0v14',
  learn: 'M2 9l10-5 10 5-10 5zM6 11v5c3 3 9 3 12 0v-5M22 9v6',
  target: 'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zm0-5a4 4 0 1 0 0-8 4 4 0 0 0 0 8zm0-4h.01',
  user: 'M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8zm-8 9c0-4 4-6 8-6s8 2 8 6',
  sun: 'M12 16a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM12 2v2m0 16v2M4.9 4.9l1.4 1.4m11.4 11.4 1.4 1.4M2 12h2m16 0h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4',
  moon: 'M20 14.5A8.5 8.5 0 0 1 9.5 4 8.5 8.5 0 1 0 20 14.5z',
  search: 'M11 18a7 7 0 1 0 0-14 7 7 0 0 0 0 14zm9 2-4-4',
  play: 'M7 4v16l13-8z',
  stop: 'M6 6h12v12H6z',
  volume: 'M4 9v6h4l5 4V5L8 9zm12 0a4 4 0 0 1 0 6m2.5-8.5a8 8 0 0 1 0 11',
  heart: 'M12 20S3.5 15 3.5 8.8A4.6 4.6 0 0 1 12 6.3a4.6 4.6 0 0 1 8.5 2.5C20.5 15 12 20 12 20z',
  copy: 'M9 9h11v11H9zM5 15H4V4h11v1',
  check: 'M4 12.5 9.5 18 20 6',
  chevron: 'M6 9l6 6 6-6',
  arrow: 'M5 12h14m-6-6 6 6-6 6',
  back: 'M19 12H5m6-6-6 6 6 6',
  close: 'M6 6l12 12M18 6 6 18',
  bell: 'M6 16V11a6 6 0 0 1 12 0v5l2 2H4zm4 5h4',
  plus: 'M12 5v14M5 12h14',
  alert: 'M12 4 2 20h20zm0 6v4m0 3h.01',
  flame: 'M12 3c1 4 6 6 6 11a6 6 0 0 1-12 0c0-2 1-3 2-4 0 2 1 3 2 3 0-3 0-7 2-10z',
  list: 'M9 6h11M9 12h11M9 18h11M4 6h.01M4 12h.01M4 18h.01',
  calendar: 'M4 6h16v15H4zM4 10h16M8 3v4m8-4v4',
  star: 'M12 3l2.7 5.8 6.3.8-4.6 4.4 1.2 6.3-5.6-3.1-5.6 3.1 1.2-6.3L3 9.6l6.3-.8z',
  clock: 'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zm0-14v5l3 2',
  compass: 'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zm3.5-12.5-2 5-5 2 2-5z',
  pin: 'M12 21s7-6 7-11.5a7 7 0 0 0-14 0C5 15 12 21 12 21zm0-9a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5z',
  beads: 'M12 6a2 2 0 1 0 0-4 2 2 0 0 0 0 4zm6 4a2 2 0 1 0 0-4 2 2 0 0 0 0 4zm0 8a2 2 0 1 0 0-4 2 2 0 0 0 0 4zM6 10a2 2 0 1 0 0-4 2 2 0 0 0 0 4zm0 8a2 2 0 1 0 0-4 2 2 0 0 0 0 4zm6 4a2 2 0 1 0 0-4 2 2 0 0 0 0 4z',
  bookmark: 'M6 3h12v18l-6-4-6 4z',
  download: 'M12 4v11m-5-5 5 5 5-5M5 20h14',
  share: 'M4 12v7h16v-7M12 15V3m-4 4 4-4 4 4',
  note: 'M5 4h14v13l-4 4H5zM15 21v-4h4M8 9h8M8 13h5',
  logout: 'M15 4h4v16h-4M10 8l-4 4 4 4M6 12h10',
  repeat: 'M17 2l4 4-4 4M3 11V9a3 3 0 0 1 3-3h15M7 22l-4-4 4-4m14-1v2a3 3 0 0 1-3 3H3',
};

export function Icon({ name, size = 20, className }) {
  return (
    <svg className={className} width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor"
      strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d={PATHS[name]} />
    </svg>
  );
}

const TAB_ROOTS = ['/', '/quran', '/prayer', '/learn', '/more'];

export function Hero({ eyebrow, title, arabic, subtitle, back, center, actions, children }) {
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const { t } = useTranslation();
  const isRoot = TAB_ROOTS.includes(pathname);
  return (
    <header className={`hero${center ? ' center' : ''}`}>
      <div className="wrap hero-grid">
        <div className="hero-body">
          {back
            ? <Link to={back.to} className="hero-back" aria-label={back.label}><Icon name="back" size={20} className="flip" /></Link>
            : !isRoot && <button type="button" className="hero-back" aria-label={t('Back')} onClick={() => navigate(-1)}><Icon name="back" size={20} className="flip" /></button>}
          <div className="hero-text">
          {eyebrow && <div className="eyebrow">{eyebrow}</div>}
          <h1>{title}</h1>
          {subtitle && <p>{subtitle}</p>}
          {children}
          </div>
          {actions && <div className="hero-actions">{actions}</div>}
        </div>
        {arabic && <div className="ar hero-arabic" lang="ar">{arabic}</div>}
      </div>
    </header>
  );
}

export function Card({ title, to, linkLabel, children, className = '', ...rest }) {
  return (
    <section className={`card ${className}`} {...rest}>
      {title && (
        <div className="card-head">
          <h2>{title}</h2>
          {to && <Link to={to}>{linkLabel}</Link>}
        </div>
      )}
      {children}
    </section>
  );
}

export function Chips({ items, value, onChange }) {
  return (
    <div className="chips">
      {items.map((item) => (
        <button key={item.id} type="button" aria-pressed={value === item.id}
          className={`chip${value === item.id ? ' active' : ''}`} onClick={() => onChange(item.id)}>
          {item.label}
        </button>
      ))}
    </div>
  );
}

export function Search({ value, onChange, placeholder }) {
  return (
    <label className="search">
      <Icon name="search" size={18} />
      <input className="input" type="search" value={value} aria-label={placeholder} placeholder={placeholder}
        onChange={(e) => onChange(e.target.value)} />
    </label>
  );
}

// Published content in Urdu and English; the reader's language comes first
export function Translations({ en, ur }) {
  const { lang } = useLang();
  const english = en && <p key="en" className="en" lang="en" dir="ltr">{en}</p>;
  const urdu = ur && <p key="ur" className="ur" lang="ur" dir="rtl">{ur}</p>;
  return lang === 'ur' ? <>{urdu}{english}</> : <>{english}{urdu}</>;
}

// Content that exists only in English stays left-to-right inside the Urdu layout
export function En({ children, className = '' }) {
  return <p className={`en ${className}`} lang="en" dir="ltr">{children}</p>;
}

export function Verse({ verse, className = '' }) {
  const { lang } = useLang();
  const urdu = lang === 'ur' && verse.ur;
  return (
    <figure className={`verse ${className}`}>
      <p className="quran" lang="ar">{verse.arabic}</p>
      <p className={urdu ? 'ur center' : 'en center'} dir={urdu ? 'rtl' : 'ltr'}>{urdu ? verse.ur : verse.en}</p>
      <figcaption className="small muted" dir="ltr">{verse.ref}</figcaption>
    </figure>
  );
}

export function Accordion({ open, onToggle, lead, title, children }) {
  return (
    <div className="card flush acc">
      <button type="button" aria-expanded={open} onClick={onToggle}>
        {lead != null && <span className="tile">{lead}</span>}
        <span className="grow">{title}</span>
        <Icon name="chevron" size={18} />
      </button>
      {open && <div className="acc-body">{children}</div>}
    </div>
  );
}

export function Sheet({ title, onClose, children }) {
  const { t } = useTranslation();
  useEffect(() => {
    const onKey = (e) => e.key === 'Escape' && onClose();
    document.addEventListener('keydown', onKey);
    document.body.style.overflow = 'hidden';
    return () => { document.removeEventListener('keydown', onKey); document.body.style.overflow = ''; };
  }, [onClose]);

  // drawn on <body>: inside the page it would sit under the bottom tabs
  return createPortal(
    <div className="overlay" onClick={onClose}>
      <div className="sheet" role="dialog" aria-modal="true" onClick={(e) => e.stopPropagation()}>
        <header>
          <h2>{title}</h2>
          <button type="button" className="icon-btn" onClick={onClose} aria-label={t('Close')}><Icon name="close" /></button>
        </header>
        {children}
      </div>
    </div>,
    document.body,
  );
}

export function Empty({ icon = 'search', title, text, children }) {
  return (
    <div className="empty">
      <Icon name={icon} size={36} />
      <strong>{title}</strong>
      {text && <p className="small">{text}</p>}
      {children}
    </div>
  );
}

export function Stat({ icon, value, label, sub }) {
  return (
    <div className="card stat">
      <span className="tile"><Icon name={icon} /></span>
      <div>
        <strong>{value}</strong>
        <span>{label}</span>
        {sub && <span>{sub}</span>}
      </div>
    </div>
  );
}
