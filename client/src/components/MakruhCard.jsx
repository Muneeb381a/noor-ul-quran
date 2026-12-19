import { useTranslation } from 'react-i18next';
import toast from 'react-hot-toast';
import { MAKRUH, makruhWindows, currentMakruh, nextMakruh } from '../services/makruh';
import { savePrayerSettings } from '../services/prayer';
import { remindersSupported, requestReminderPermission } from '../services/reminder';
import { formatTime, timeLeft } from '../utils/time';
import { Card, Icon } from './ui';

const byId = Object.fromEntries(MAKRUH.map((m) => [m.id, m]));

// A short line that appears while one of the three times is on
export function MakruhNow({ settings, now }) {
  const { t } = useTranslation();
  const current = currentMakruh(settings, now);
  if (!current) return null;
  const left = timeLeft(current.end, now);
  return (
    <div className="note makruh-live" role="status" data-testid="makruh-now">
      <strong>{t('Now: {{name}}', { name: t(byId[current.id].label) })}</strong>
      <span>{t('Voluntary prayer is not allowed until {{time}} ({{m}} min). Dhikr and dua are welcome.', { time: formatTime(current.end, settings.place.tz), m: Math.max(1, left.h * 60 + left.m) })}</span>
    </div>
  );
}

export default function MakruhCard({ settings, now }) {
  const { t } = useTranslation();
  const tz = settings.place.tz;
  const windows = makruhWindows(settings, now);
  const current = currentMakruh(settings, now);
  const next = nextMakruh(settings, now);

  const toggleAlert = async () => {
    if (!settings.makruhAlert && !(await requestReminderPermission())) return toast.error(t('Notifications are blocked. Allow them in your settings.'));
    savePrayerSettings({ makruhAlert: !settings.makruhAlert });
  };

  return (
    <Card title={t('Times when prayer is not allowed')}>
      <div className="stack">
        <p className="small muted">{t('Voluntary (nafl) prayer is not allowed at these three times. Only prayer is affected: dhikr, dua and Quran recitation are not restricted.')}</p>
        <div className="makruh-list" data-testid="makruh-list">
          {windows.map((w) => (
            <div key={w.id} className={`makruh-row${current?.id === w.id ? ' active' : ''}${w.end < now ? ' past' : ''}`} data-testid={`makruh-${w.id}`}>
              <span className={`makruh-dot ${w.id}`} aria-hidden="true" />
              <div className="grow">
                <strong>{t(byId[w.id].label)}</strong>
                <p className="small muted">{t(byId[w.id].note)}</p>
              </div>
              <span className="makruh-time" dir="ltr">{formatTime(w.start, tz)} – {formatTime(w.end, tz)}</span>
            </div>
          ))}
        </div>
        {!current && next && (
          <p className="small" data-testid="makruh-next">
            {t('Next: {{name}} at {{time}}, in {{h}}h {{m}}m', { name: t(byId[next.id].label), time: formatTime(next.start, tz), ...timeLeft(next.start, now) })}
          </p>
        )}
        {remindersSupported() && (
          <div className="row between">
            <div className="row grow">
              <span className="tile"><Icon name="bell" /></span>
              <div className="grow">
                <strong>{t('Alert me')}</strong>
                <p className="small muted">{t('A reminder when each of these times begins.')}</p>
              </div>
            </div>
            <button type="button" className={`btn${settings.makruhAlert ? ' danger' : ' primary'}`} aria-pressed={!!settings.makruhAlert} onClick={toggleAlert}>
              {settings.makruhAlert ? t('Turn off') : t('Turn on')}
            </button>
          </div>
        )}
        <p className="note">{t('These times are worked out from the sunrise, Dhuhr and Maghrib above, and are approximate. Missed obligatory prayers are not treated like voluntary ones, and the schools differ in details such as Friday at zawal. Please ask a scholar about your own case.')}</p>
      </div>
    </Card>
  );
}
