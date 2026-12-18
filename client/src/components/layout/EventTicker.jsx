import { useMemo, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { upcomingEvents, hijriOffset } from '../../utils/hijri';
import { eventText } from '../../services/events';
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
  const items = (hiddenCopy) => (
    <div className="ticker-copy" aria-hidden={hiddenCopy || undefined}>
      {events.map((e) => (
        <span key={e.label} className="ticker-item" dir="auto">
          <i aria-hidden="true">✦</i>{eventText(t, e.label, e.inDays)}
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
