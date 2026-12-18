import { useSyncExternalStore } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import toast from 'react-hot-toast';
import duas from '../../data/duas.json';
import { useLang } from '../../context/LanguageContext';
import { usePrayerSettings, useNow } from '../../hooks/usePrayer';
import { remindersSupported, requestReminderPermission } from '../../services/reminder';
import { savePlan, startPlan } from '../../services/khatam';
import {
  ramadanInfo, fastingTimes, nextFastingEvent, tonightNumber, getRamadan, subscribeRamadan, yearOf,
  cycleDay, toggleTaraweeh, setDay, counts, getRamadanAlerts, saveRamadanAlerts, subscribeRamadanAlerts,
} from '../../services/ramadan';
import { formatTime, timeLeft } from '../../utils/time';
import { Hero, Card, Icon, Stat } from '../../components/ui';

const byId = Object.fromEntries(duas.map((d) => [d.id, d]));
const ODD_NIGHTS = [21, 23, 25, 27, 29];

function Dua({ id, urdu }) {
  const { t } = useTranslation();
  const d = byId[id];
  if (!d) return null;
  return (
    <Card title={t(d.title)}>
      <div className="stack">
        <p className="quran" lang="ar" dir="rtl">{d.arabic}</p>
        <p className="small muted">{urdu ? d.translation_ur : d.translation_en}</p>
      </div>
    </Card>
  );
}

function Countdown({ settings, now }) {
  const { t } = useTranslation();
  if (!settings.place) {
    return <p className="note">{t('Set your location in Prayer Times to see sehri and iftar times.')} <Link to="/prayer">{t('Prayer Times')}</Link></p>;
  }
  const times = fastingTimes(settings, now);
  const next = nextFastingEvent(settings, now);
  const tz = settings.place.tz;
  const left = next && timeLeft(next.time, now);
  return (
    <div className="stack">
      <div className="grid">
        <Stat icon="sun" value={formatTime(times.sehri, tz)} label={t('Sehri ends (Fajr)')} />
        <Stat icon="moon" value={formatTime(times.iftar, tz)} label={t('Iftar (Maghrib)')} />
      </div>
      {next && (
        <p className="note green" data-testid="fasting-next">
          {next.kind === 'sehri'
            ? t('Sehri ends in {{h}}h {{m}}m', { h: left.h, m: left.m })
            : t('Iftar in {{h}}h {{m}}m', { h: left.h, m: left.m })}
        </p>
      )}
      <p className="small muted">{t('These times are calculated. Please check them with your local mosque or Ramadan calendar.')}</p>
    </div>
  );
}

export default function RamadanPage() {
  const { t } = useTranslation();
  const { lang } = useLang();
  const navigate = useNavigate();
  const settings = usePrayerSettings();
  const now = useNow(30000);
  const info = ramadanInfo(now);
  const state = useSyncExternalStore(subscribeRamadan, getRamadan);
  const alerts = useSyncExternalStore(subscribeRamadanAlerts, getRamadanAlerts);
  const urdu = lang === 'ur';
  const { d: fasts, t: nights } = yearOf(state, info.year);
  const total = info.phase === 'during' ? info.length : 30;
  const sums = counts(info.year);

  const toggleAlerts = async () => {
    if (!alerts.enabled && !(await requestReminderPermission())) return toast.error(t('Notifications are blocked. Allow them in your settings.'));
    saveRamadanAlerts({ enabled: !alerts.enabled });
  };
  const planQuran = () => {
    savePlan(startPlan(30));
    navigate('/quran/khatam');
  };

  const reminders = remindersSupported() && (
    <Card>
      <div className="row between">
        <div className="row grow">
          <span className="tile"><Icon name="bell" /></span>
          <div className="grow">
            <strong>{t('Sehri and iftar reminders')}</strong>
            <p className="small muted">{t('A warning 30 minutes before sehri ends, and at iftar time.')}</p>
          </div>
        </div>
        <button type="button" className={`btn${alerts.enabled ? ' danger' : ' primary'}`} onClick={toggleAlerts}>
          {alerts.enabled ? t('Turn off') : t('Turn on')}
        </button>
      </div>
    </Card>
  );

  return (
    <>
      <Hero back={{ to: '/', label: t('Home') }} title={t('Ramadan')} arabic="رمضان"
        subtitle={info.phase === 'during' ? t('Day {{d}} of {{n}}', { d: info.day, n: total }) : t('Fasting, taraweeh and the last ten nights.')} />
      <div className="wrap narrow section stack">
        {info.phase === 'before' && (
          <>
            <Card>
              <div className="stack">
                {info.daysUntil != null
                  ? <p className="lead" data-testid="ramadan-before">{t('Ramadan begins in {{n}} days', { n: info.daysUntil })}</p>
                  : <p>{t('Ramadan dates are not available.')}</p>}
                <p className="small muted">{t('Get ready: plan a Quran reading, pick a habit and set your reminders.')}</p>
                <div className="row">
                  <button type="button" className="btn primary" onClick={planQuran}><Icon name="target" size={18} />{t('Plan a 30 day khatam')}</button>
                  <Link to="/challenges" className="btn"><Icon name="flame" size={18} />{t('Challenges')}</Link>
                </div>
              </div>
            </Card>
            {reminders}
            <Dua id="dua_intention_fast" urdu={urdu} />
          </>
        )}

        {info.phase === 'eid' && (
          <Card>
            <div className="stack">
              <p className="lead" data-testid="ramadan-eid">{t('Eid Mubarak! May Allah accept your fasts and prayers.')}</p>
              <div className="grid">
                <Stat icon="check" value={sums.fasted} label={t('Fasts kept')} />
                <Stat icon="moon" value={sums.taraweeh} label={t('Taraweeh nights')} />
                <Stat icon="alert" value={sums.missed} label={t('Fasts to make up')} />
              </div>
              {sums.missed > 0 && <p className="small muted">{t('Make up the missed fasts after Ramadan, as soon as you are able.')}</p>}
            </div>
          </Card>
        )}

        {info.phase === 'during' && (
          <>
            <Card title={t('Today')}>
              <div className="stack">
                <Countdown settings={settings} now={now} />
                <div className="row">
                  <button type="button" className={`btn${fasts[info.day] === 'f' ? ' primary' : ''}`} aria-pressed={fasts[info.day] === 'f'}
                    onClick={() => setDay(info.year, info.day, fasts[info.day] === 'f' ? null : 'f')}>
                    <Icon name="check" size={18} />{fasts[info.day] === 'f' ? t('Fasting today. Tap to undo') : t('I am fasting today')}
                  </button>
                  <button type="button" className={`btn${nights[tonightNumber(settings, now)] ? ' primary' : ''}`} aria-pressed={!!nights[tonightNumber(settings, now)]}
                    onClick={() => toggleTaraweeh(info.year, tonightNumber(settings, now))}>
                    <Icon name="moon" size={18} />{nights[tonightNumber(settings, now)] ? t('Taraweeh done. Tap to undo') : t('I prayed taraweeh tonight')}
                  </button>
                </div>
              </div>
            </Card>

            <Card title={t('My fasts')}>
              <div className="stack">
                <div className="grid">
                  <Stat icon="check" value={sums.fasted} label={t('Fasts kept')} />
                  <Stat icon="alert" value={sums.missed} label={t('Fasts to make up')} />
                  <Stat icon="moon" value={sums.taraweeh} label={t('Taraweeh nights')} />
                </div>
                <div className="days" dir="ltr">
                  {Array.from({ length: total }, (_, i) => i + 1).map((n) => {
                    const v = fasts[n];
                    const label = v === 'f' ? t('Fasted') : v === 'm' ? t('Missed') : t('Not marked');
                    return (
                      <button key={n} type="button" className={`day${v === 'f' ? ' done' : ''}${v === 'm' ? ' missed' : ''}${n === info.day ? ' now' : ''}`}
                        aria-label={`${t('Day')} ${n}: ${label}`} onClick={() => cycleDay(info.year, n)}>
                        {v === 'f' ? '✓' : n}
                      </button>
                    );
                  })}
                </div>
                <p className="small muted">{t('Tap a day to mark it: fasted, then missed, then clear. Missed days are the fasts you owe.')}</p>
              </div>
            </Card>

            {info.day >= 20 && (
              <Card title={t('The last ten nights')}>
                <div className="stack">
                  <p className="small muted">{t('Look for Laylatul Qadr in the odd nights of the last ten days. Nobody knows exactly which night it is.')}</p>
                  <div className="days" dir="ltr">
                    {ODD_NIGHTS.map((n) => (
                      <span key={n} className={`day${nights[n] ? ' done' : ''}${n === tonightNumber(settings, now) ? ' now' : ''}`}>{n}</span>
                    ))}
                  </div>
                </div>
              </Card>
            )}

            {reminders}
            <Dua id="dua_breaking_fast" urdu={urdu} />
            <Dua id="dua_intention_fast" urdu={urdu} />
            {info.day >= 20 && <Dua id="dua_laylatul_qadr" urdu={urdu} />}
          </>
        )}
      </div>
    </>
  );
}
