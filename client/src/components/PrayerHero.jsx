import { useTranslation } from 'react-i18next';
import { PRAYERS, timesFor } from '../services/prayer';
import { formatTime, timeLeft } from '../utils/time';
import SunPath from './SunPath';

const DAY = 86400000;
const R = 54;
const C = 2 * Math.PI * R;
const FIVE = ['fajr', 'dhuhr', 'asr', 'maghrib', 'isha'];

// minutes since midnight in the prayer place's own time zone
function minutesOfDay(date, tz) {
  const parts = new Intl.DateTimeFormat('en-GB', { hour: 'numeric', minute: 'numeric', hourCycle: 'h23', timeZone: tz }).formatToParts(date);
  const get = (type) => Number(parts.find((p) => p.type === type)?.value) || 0;
  return get('hour') * 60 + get('minute');
}

// The big header of the Prayer Times page: a ring counting down to the next prayer, the sun's path, and the whole day as one bar
export default function PrayerHero({ settings, times, next, now, windows, dateLine }) {
  const { t } = useTranslation();
  const { place } = settings;
  const tz = place.tz;

  // the prayer that has just passed, to measure how far we are towards the next one
  const yesterday = timesFor(settings, new Date(now.getTime() - DAY));
  const passed = [...FIVE.map((id) => times[id]), yesterday.isha].filter((d) => d <= now).sort((a, b) => b - a)[0];
  const progress = next && passed ? Math.min(1, Math.max(0, (now - passed) / (next.time - passed))) : 0;
  const left = next ? timeLeft(next.time, now) : null;

  const pct = (d) => (minutesOfDay(d, tz) / 1440) * 100;
  const mark = { fajr: pct(times.fajr), sunrise: pct(times.sunrise), maghrib: pct(times.maghrib), isha: pct(times.isha) };
  const gradient = `linear-gradient(90deg, #0a1b2c 0, #0a1b2c ${mark.fajr}%, #3a5b86 ${mark.fajr}%, #e8a46c ${mark.sunrise}%, #79c1d0 ${mark.sunrise + 6}%, #79c1d0 ${mark.maghrib - 6}%, #eba26a ${mark.maghrib}%, #6a4a84 ${mark.isha}%, #0a1b2c ${mark.isha}%, #0a1b2c 100%)`;
  const nowPct = pct(now);

  return (
    <header className="hero prayer-hero">
      <div className="wrap ph-grid">
        <div className="ph-main">
          <h1>{t('Prayer Times')}</h1>
          <p>{dateLine}</p>
          {next && (
            <div className="ph-ring" data-testid="next-ring">
              <svg viewBox="0 0 120 120" aria-hidden="true">
                <defs>
                  <linearGradient id="ph-grad" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#f6dfa0" /><stop offset="1" stopColor="#d49a3a" /></linearGradient>
                </defs>
                <circle cx="60" cy="60" r={R} className="ph-track" />
                <circle cx="60" cy="60" r={R} className="ph-arc" strokeDasharray={`${C * progress} ${C}`} transform="rotate(-90 60 60)" />
                <circle className="ph-dot" r="4.5" cx={60 + R * Math.cos(progress * 2 * Math.PI - Math.PI / 2)} cy={60 + R * Math.sin(progress * 2 * Math.PI - Math.PI / 2)} />
              </svg>
              <div className="ph-ring-text">
                <span className="ph-next">{t('Next prayer')}</span>
                <strong>{t(next.label)}</strong>
                <span className="ph-time">{formatTime(next.time, tz)}</span>
              </div>
            </div>
          )}
          {next && <p className="ph-left" data-testid="next-left"><strong>{t('in {{h}}h {{m}}m', left)}</strong></p>}
        </div>

        <div className="ph-sky">
          <SunPath sunrise={times.sunrise} sunset={times.maghrib} now={now} tz={tz} windows={windows} />
          <div className="ph-day" aria-hidden="true">
            <div className="ph-bar" style={{ background: gradient }}>
              <span className="ph-now" style={{ insetInlineStart: `${nowPct}%` }} />
              {FIVE.map((id) => (
                <span key={id} className={`ph-tick${next?.id === id ? ' is-next' : ''}`} style={{ insetInlineStart: `${pct(times[id])}%` }} />
              ))}
            </div>
            <div className="ph-labels">
              {FIVE.map((id, i) => (
                <span key={id} className={i % 2 ? 'up' : ''} style={{ insetInlineStart: `${pct(times[id])}%` }}>
                  {t(PRAYERS.find((p) => p.id === id).label)}
                </span>
              ))}
            </div>
          </div>
        </div>
      </div>
    </header>
  );
}
