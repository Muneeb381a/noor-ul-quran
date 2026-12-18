import { useState, useSyncExternalStore } from 'react';
import toast from 'react-hot-toast';
import { getEventSettings, saveEventSettings, subscribeEvents } from '../../services/events';
import { remindersSupported, requestReminderPermission } from '../../services/reminder';
import { useTranslation } from 'react-i18next';
import { useLang } from '../../context/LanguageContext';
import { addDays, atNoon, toHijri, hijriLabel, hijriOffset, hijriMonthDays, upcomingEvents, HIJRI_MONTHS } from '../../utils/hijri';
import { locale } from '../../utils/dateHelpers';
import { Hero, Card, Icon } from '../../components/ui';

export default function CalendarPage() {
  const { t } = useTranslation();
  const { lang } = useLang();
  const [offset, setOffset] = useState(hijriOffset);
  const [anchor, setAnchor] = useState(() => atNoon());

  const events = useSyncExternalStore(subscribeEvents, getEventSettings);
  const toggleEvents = async () => {
    if (!events.enabled && !(await requestReminderPermission())) return toast.error(t('Notifications are blocked. Allow them in your settings.'));
    saveEventSettings({ enabled: !events.enabled });
  };

  const today = atNoon();
  const days = hijriMonthDays(anchor, offset);
  const month = toHijri(days[0], offset);
  const weekdays = Array.from({ length: 7 }, (_, i) => new Date(2023, 0, 1 + i).toLocaleDateString(locale(), { weekday: lang === 'ur' ? 'short' : 'narrow' }));
  const gregorian = (date) => date.toLocaleDateString(locale(), { day: 'numeric', month: 'short', year: 'numeric' });

  const changeOffset = (value) => {
    localStorage.setItem('nq_hijri_offset', value);
    setOffset(value);
  };

  return (
    <>
      <Hero back={{ to: '/prayer', label: t('Prayer Times') }} title={t('Islamic Calendar')} arabic="التقويم الهجري"
        subtitle={`${t('Today')}: ${hijriLabel(toHijri(today, offset), lang)}`} />
      <div className="wrap narrow section stack">
        <Card>
          <div className="card-head">
            <button type="button" className="icon-btn" aria-label={t('Previous month')} onClick={() => setAnchor(addDays(days[0], -1))}><Icon name="back" className="flip" /></button>
            <h2>{HIJRI_MONTHS[month.month - 1][lang === 'ur' ? 1 : 0]} {month.year}</h2>
            <button type="button" className="icon-btn" aria-label={t('Next month')} onClick={() => setAnchor(addDays(days.at(-1), 1))}><Icon name="arrow" className="flip" /></button>
          </div>
          <div className="month">
            {weekdays.map((d, i) => <span key={i} className="small muted">{d}</span>)}
            {days.map((date, i) => (
              <div key={i} className={date.getTime() === today.getTime() ? 'today' : ''} style={i === 0 ? { gridColumnStart: date.getDay() + 1 } : undefined}>
                <strong>{i + 1}</strong>
                <small>{date.getDate()}</small>
              </div>
            ))}
          </div>
          <p className="small muted center">{gregorian(days[0])} – {gregorian(days.at(-1))}</p>
        </Card>

        <Card title={t('Upcoming')}>
          <div className="list">
            {upcomingEvents(offset).map((e) => (
              <div key={e.label} className="row between" style={{ paddingBlock: '.6rem' }}>
                <div className="grow">
                  <strong>{t(e.label)}</strong>
                  <p className="small muted">{hijriLabel(e.hijri, lang)} · {gregorian(e.date)}</p>
                </div>
                <span className="badge">{e.inDays === 0 ? t('Today') : t('in {{n}} days', { n: e.inDays })}</span>
              </div>
            ))}
          </div>
        </Card>

        {remindersSupported() && (
          <Card>
            <div className="row between">
              <div className="row grow">
                <span className="tile"><Icon name="bell" /></span>
                <div className="grow">
                  <strong>{t('Event reminders')}</strong>
                  <p className="small muted">{t('A week before, the day before and on the day.')}</p>
                </div>
              </div>
              <button type="button" className={`btn${events.enabled ? ' danger' : ' primary'}`} onClick={toggleEvents}>
                {events.enabled ? t('Turn off') : t('Turn on')}
              </button>
            </div>
          </Card>
        )}

        <Card title={t('Moon sighting adjustment')}>
          <div className="stack">
            <select className="input" aria-label={t('Moon sighting adjustment')} dir="ltr" value={offset} onChange={(e) => changeOffset(Number(e.target.value))}>
              {[-2, -1, 0, 1, 2].map((n) => <option key={n} value={n}>{n > 0 ? `+${n}` : n}</option>)}
            </select>
            <p className="small muted">{t('This calendar is calculated (Umm al-Qura). Adjust it to match the moon sighting where you live.')}</p>
          </div>
        </Card>
      </div>
    </>
  );
}
