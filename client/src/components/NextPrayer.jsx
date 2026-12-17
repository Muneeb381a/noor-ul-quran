import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { usePrayerSettings, useNow } from '../hooks/usePrayer';
import { nextPrayer } from '../services/prayer';
import { formatTime, timeLeft } from '../utils/time';
import { Icon } from './ui';

export default function NextPrayer() {
  const { t } = useTranslation();
  const settings = usePrayerSettings();
  const now = useNow();
  const next = settings.place && nextPrayer(settings, now);

  return (
    <Link to="/prayer" className="card">
      <div className="row">
        <span className="tile"><Icon name="clock" /></span>
        <div className="grow">
          {next ? (
            <>
              <p className="small muted">{t('Next prayer')}</p>
              <strong>{t(next.label)} · {formatTime(next.time, settings.place.tz)}</strong>
            </>
          ) : (
            <>
              <strong>{t('Prayer times')}</strong>
              <p className="small muted">{t("Set your location to see today's times.")}</p>
            </>
          )}
        </div>
        {next && <span className="badge gold">{t('in {{h}}h {{m}}m', timeLeft(next.time, now))}</span>}
      </div>
    </Link>
  );
}
