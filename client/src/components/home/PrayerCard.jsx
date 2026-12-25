import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { usePrayerSettings, useNow } from '../../hooks/usePrayer';
import { PRAYERS, timesFor, nextPrayer } from '../../services/prayer';
import { formatTime, timeLeft } from '../../utils/time';
import { currentMakruh } from '../../services/makruh';

const FIVE = PRAYERS.filter((p) => !p.notPrayer);
const CIRC = 2 * Math.PI * 43;

// The next prayer, the time left as a ring, and the five times of the day
export default function PrayerCard() {
  const { t } = useTranslation();
  const settings = usePrayerSettings();
  const now = useNow();
  const { place } = settings;
  const times = place && timesFor(settings, now);
  const next = place && nextPrayer(settings, now);
  const makruh = place && currentMakruh(settings, now);

  if (!place || !next) {
    return (
      <section className="pcard pcard-empty">
        <strong>{t('Prayer times')}</strong>
        <p>{t("Set your location to see today's times.")}</p>
        <Link to="/prayer" className="btn gold">{t('Choose your location')}</Link>
      </section>
    );
  }

  const left = timeLeft(next.time, now);
  const before = FIVE.map((p) => times[p.id]).filter((d) => d <= now).at(-1);
  const start = before ? before.getTime() : next.time.getTime() - 6 * 3600000;
  const span = next.time.getTime() - start;
  const done = Math.min(1, Math.max(0, (now.getTime() - start) / span));

  return (
    <section className="pcard" aria-label={t('Next prayer')}>
      <Link to="/prayer" className="pcard-main">
        <span className="pcard-loc">{place.name || place.id}</span>
        <div className="pcard-row">
          <div>
            <p className="pcard-label">{t('Next prayer')}</p>
            <strong className="pcard-name">{t(next.label)}</strong>
            <span className="pcard-time">{formatTime(next.time, place.tz)}</span>
          </div>
          <div className="pcard-ring" role="img" aria-label={t('in {{h}}h {{m}}m', left)}>
            <svg viewBox="0 0 100 100" aria-hidden="true">
              <circle cx="50" cy="50" r="43" className="rt" />
              <circle cx="50" cy="50" r="43" className="rp" strokeDasharray={CIRC} strokeDashoffset={CIRC * (1 - done)} />
            </svg>
            <b dir="ltr">{left.h > 0 ? `${left.h}h ${left.m}m` : `${left.m}m`}<small>{t('left')}</small></b>
          </div>
        </div>
      </Link>
      {makruh && <p className="pcard-makruh" role="status">{t('Prayer not allowed now')}</p>}
      <div className="pcard-strip">
        {FIVE.map((p) => {
          const at = times[p.id];
          const cls = next.id === p.id ? 'nxt' : at <= now ? 'past' : '';
          return <div key={p.id} className={cls}>{t(p.label)}<b dir="ltr">{formatTime(at, place.tz)}</b></div>;
        })}
      </div>
    </section>
  );
}
