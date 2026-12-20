import { useMemo, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { upcomingEvents, hijriOffset } from '../../utils/hijri';
import { Icon } from '../ui';

const HIDDEN = 'nq_ticker_off';

// A strip under the app bar that scrolls the next Islamic events and the days left
export default function EventTicker() {
  const { t } = useTranslation();
  const { pathname } = useLocation();
  const [hidden, setHidden] = useState(() => sessionStorage.getItem(HIDDEN) === '1');
  // the date and the moon-sighting adjustment can change between pages
  // eslint-disable-next-line react-hooks/exhaustive-deps
  const events = useMemo(() => upcomingEvents(hijriOffset()).sort((a, b) => a.inDays - b.inDays).slice(0, 4), [pathname]);
  if (hidden || !events.length) return null;

  const close = () => { sessionStorage.setItem(HIDDEN, '1'); setHidden(true); };
  const badge = (d) => (d === 0 ? t('Today') : d === 1 ? t('Tomorrow') : t('{{n}} days', { n: d }));
  const items = (hiddenCopy) => (
    <div className="ticker-copy" aria-hidden={hiddenCopy || undefined}>
      {events.map((e) => (
        <span key={e.label} className={`ticker-item${e.inDays <= 1 ? ' soon' : ''}`} dir="auto">
          <svg className="tk-moon" viewBox="0 0 24 24" width="16" height="16" aria-hidden="true"><path d="M15.5 3.200A9 9 0 1 0 20.800 15 7.500 7.500 0 0 1 15.500 3.200z" fill="currentColor" /></svg>
          <span className="tk-name">{t(e.label)}</span>
          <b className="tk-count">{badge(e.inDays)}</b>
        </span>
      ))}
    </div>
  );

  return (
    <div className="ticker" role="region" aria-label={t('Upcoming Islamic events')}>
      <Link to="/calendar" className="ticker-track" dir="ltr">{items(false)}{items(true)}</Link>
      <button type="button" className="ticker-close" onClick={close} aria-label={t('Hide')}><Icon name="close" size={14} /></button>
    </div>
  );
}
