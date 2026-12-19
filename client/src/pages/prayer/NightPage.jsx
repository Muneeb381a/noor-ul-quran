import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import toast from 'react-hot-toast';
import { useSyncExternalStore } from 'react';
import { BEDTIME } from '../../data/bedtime';
import { loadBedtime, toggleItem, bedtimeStreak, dayKey } from '../../services/bedtime';
import { getNight, saveNight, subscribeNight, lastThird } from '../../services/night';
import { requestReminderPermission, remindersSupported } from '../../services/reminder';
import { usePrayerSettings } from '../../hooks/usePrayer';
import { formatTime } from '../../utils/time';
import { useLang } from '../../context/LanguageContext';
import ExactAlarmHint from '../../components/ExactAlarmHint';
import { Hero, Card, Icon } from '../../components/ui';

export default function NightPage() {
  const { t } = useTranslation();
  const { lang } = useLang();
  const prayer = usePrayerSettings();
  const night = useSyncExternalStore(subscribeNight, getNight);
  const [state, setState] = useState(loadBedtime);

  const today = state.days[dayKey()] || [];
  const done = today.length;
  const streak = bedtimeStreak(state);
  const third = prayer.place ? lastThird(prayer, new Date()) : null;

  const turn = async (key, on) => {
    if (on && !(await requestReminderPermission())) return toast.error(t('Notifications are blocked. Allow them in your settings.'));
    if (on && key === 'tahajjud' && !prayer.place) return toast.error(t('Choose your city on the Prayer Times page first.'));
    saveNight({ [key]: on });
  };
  const toggleBtn = (key, label) => (
    <button type="button" className={`btn${night[key] ? ' primary' : ''}`} aria-pressed={night[key]} aria-label={label}
      onClick={() => turn(key, !night[key])}>{night[key] ? t('On') : t('Off')}</button>
  );

  return (
    <>
      <Hero back={{ to: '/prayer', label: t('Prayer Times') }} title={t('Night Routine')} arabic="أذكار النوم"
        subtitle={t('Sleep with remembrance, and wake for the best part of the night.')} />
      <div className="wrap narrow section stack">
        <Card title={t('Tonight’s checklist')}>
          <div className="stack">
            <div className="row between">
              <p className="small muted" data-testid="bedtime-progress">{t('{{n}} of {{total}} done', { n: done, total: BEDTIME.length })}</p>
              {streak > 0 && <span className="badge gold" data-testid="bedtime-streak">{t('{{n}} nights in a row', { n: streak })}</span>}
            </div>
            <div className="bar" role="progressbar" aria-valuenow={done} aria-valuemin="0" aria-valuemax={BEDTIME.length} aria-label={t('Night Routine')}>
              <i style={{ width: `${(done / BEDTIME.length) * 100}%` }} />
            </div>
            {BEDTIME.map((item) => {
              const on = today.includes(item.id);
              const L = item[lang] || item.en;
              return (
                <div key={item.id} className={`check-row${on ? ' on' : ''}`} data-testid="bedtime-item">
                  <button type="button" className="check-box" aria-pressed={on} aria-label={`${L.title}: ${on ? t('Done') : t('Not done')}`}
                    onClick={() => setState(toggleItem(item.id))}>{on && <Icon name="check" size={16} />}</button>
                  <div className="grow stack" style={{ gap: '.25rem' }}>
                    <strong>{L.title}</strong>
                    <p className="small muted">{L.text}</p>
                    {item.ar && <p className="arabic-box ar" lang="ar">{item.ar}</p>}
                    {item.link && <Link className="small" to={item.link}>{t('Open')}</Link>}
                  </div>
                </div>
              );
            })}
            {done === BEDTIME.length && <p className="note green">{t('Mashaa Allah. Sleep well; may Allah protect you through the night.')}</p>}
          </div>
        </Card>

        <Card title={t('Night reminders')}>
          <div className="stack">
            {!remindersSupported() && <p className="note">{t('This browser cannot show reminders.')}</p>}
            <div className="row between">
              <div className="grow"><strong>{t('Sleep reminder')}</strong><p className="small muted">{t('A reminder at your bedtime with this checklist.')}</p></div>
              {toggleBtn('bedtime', t('Sleep reminder'))}
            </div>
            {night.bedtime && (
              <label className="field"><span>{t('Bedtime')}</span>
                <input className="input" type="time" dir="ltr" value={night.bedtimeAt} onChange={(e) => e.target.value && saveNight({ bedtimeAt: e.target.value })} />
              </label>
            )}
            <div className="row between">
              <div className="grow"><strong>{t('Tahajjud reminder')}</strong>
                <p className="small muted" data-testid="third-night">
                  {third ? t('The last third of tonight starts at {{time}}.', { time: formatTime(third.start, prayer.place.tz) }) : t('Choose your city on the Prayer Times page to see the time.')}
                </p>
              </div>
              {toggleBtn('tahajjud', t('Tahajjud reminder'))}
            </div>
            <div className="row between">
              <div className="grow"><strong>{t('Weekly Sunnahs')}</strong><p className="small muted">{t('Surah al-Kahf on Friday, the Monday and Thursday fasts, the white days, Arafah and Ashura.')}</p></div>
              {toggleBtn('weekly', t('Weekly Sunnahs'))}
            </div>
            <ExactAlarmHint />
            <p className="small muted">{t('These are reminders, not a ringing alarm. To be woken, also set an alarm in your phone’s clock.')}</p>
          </div>
        </Card>

        <Card title={t('The last third of the night')}>
          <div className="stack">
            <p>{t('The Prophet ﷺ said that in the last third of every night our Lord asks: who is calling on Me so that I may answer him, who is asking of Me so that I may give him, who is seeking My forgiveness so that I may forgive him? (Bukhari and Muslim)')}</p>
            <p className="small muted">{t('Even two short rak‘ahs and a sincere dua are enough. Tahajjud is a voluntary prayer.')}</p>
          </div>
        </Card>
      </div>
    </>
  );
}
