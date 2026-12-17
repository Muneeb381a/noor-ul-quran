import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { usePrayerSettings, useNow } from '../hooks/usePrayer';
import { PRAYERS, timesFor, nextPrayer } from '../services/prayer';
import { formatTime, timeLeft } from '../utils/time';
import { atNoon, toHijri, hijriLabel, hijriOffset } from '../utils/hijri';
import { useLang } from '../context/LanguageContext';

// Today at a glance: Hijri date, next prayer and the five times
export default function TodayPanel() {
  const { t } = useTranslation();
  const { lang } = useLang();
  const settings = usePrayerSettings();
  const now = useNow();
  const { place } = settings;
  const times = place && timesFor(settings, now);
  const next = place && nextPrayer(settings, now);

  return (
    <section className="today">
      <Link to="/prayer" className="today-head">
        <p className="small">{hijriLabel(toHijri(atNoon(now), hijriOffset()), lang)}</p>
        {next ? (
          <>
            <p className="small">{t('Next prayer')}</p>
            <strong>{t(next.label)} · {formatTime(next.time, place.tz)}</strong>
            <span className="badge gold">{t('in {{h}}h {{m}}m', timeLeft(next.time, now))}</span>
          </>
        ) : (
          <>
            <strong>{t('Prayer times')}</strong>
            <p className="small">{t("Set your location to see today's times.")}</p>
            <span className="btn primary">{t('Choose your location')}</span>
          </>
        )}
      </Link>
      {times && (
        <div className="times">
          {PRAYERS.filter((p) => !p.notPrayer).map((p) => (
            <div key={p.id} className={next?.time.getTime() === times[p.id].getTime() ? 'next' : ''}>
              {t(p.label)}
              <b dir="ltr">{formatTime(times[p.id], place.tz)}</b>
            </div>
          ))}
        </div>
      )}
    </section>
  );
}
