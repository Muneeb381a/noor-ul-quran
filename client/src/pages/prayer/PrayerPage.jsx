import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import toast from 'react-hot-toast';
import { usePrayerSettings, useNow } from '../../hooks/usePrayer';
import { PRAYERS, METHODS, timesFor, nextPrayer, savePrayerSettings, currentPosition, qiblaBearing } from '../../services/prayer';
import { remindersSupported, requestReminderPermission } from '../../services/reminder';
import { isNative } from '../../services/platform';
import { exactAlarmsAllowed, openExactAlarmSetting } from '../../services/notifications';
import MakruhCard, { MakruhNow } from '../../components/MakruhCard';
import { loadSalah, setPrayer, prayedCount } from '../../services/salah';
import { dayKey } from '../../services/bedtime';
import AzanCard from '../../components/AzanCard';
import AlarmCheck from '../../components/AlarmCheck';
import PrayerTuning from '../../components/PrayerTuning';
import ExactAlarmHint from '../../components/ExactAlarmHint';
import { CITIES } from '../../data/cities';
import { useLang } from '../../context/LanguageContext';
import { formatTime, timeLeft } from '../../utils/time';
import { locale } from '../../utils/dateHelpers';
import { atNoon, toHijri, hijriLabel, hijriOffset } from '../../utils/hijri';
import { Hero, Card, Icon } from '../../components/ui';
import SourceNote from '../../components/SourceNote';

export default function PrayerPage() {
  const { t } = useTranslation();
  const { lang } = useLang();
  const settings = usePrayerSettings();
  const now = useNow();
  const [locating, setLocating] = useState(false);
  const [offset, setOffset] = useState(0); // days away from today
  const [salah, setSalah] = useState(loadSalah);

  const { place } = settings;
  const cityName = place && (place.id === 'gps' ? t('My location') : CITIES.find((c) => c.id === place.id)?.[lang === 'ur' ? 'urdu' : 'name']);
  const shown = new Date(now.getTime() + offset * 86400000);
  const times = place && timesFor(settings, shown);
  const next = place && nextPrayer(settings, now);
  const hijri = hijriLabel(toHijri(atNoon(shown), hijriOffset()), lang);
  const day = salah.days[dayKey(now)];
  const togglePrayed = (id) => setSalah(setPrayer(id, day?.[id] === 'p' || day?.[id] === 'j' ? null : 'p'));
  const bearing = place && Math.round(qiblaBearing(place));

  const locate = async () => {
    setLocating(true);
    try {
      savePrayerSettings({ place: await currentPosition() });
    } catch {
      toast.error(t('Could not get your location. Choose your city instead.'));
    } finally {
      setLocating(false);
    }
  };

  const chooseCity = (id) => {
    const city = CITIES.find((c) => c.id === id);
    if (city) savePrayerSettings({ place: { id: city.id, lat: city.lat, lng: city.lng, tz: city.tz } });
  };

  const toggleNotify = async () => {
    if (!settings.notify && !(await requestReminderPermission())) {
      return toast.error(t('Notifications are blocked. Allow them in your settings.'));
    }
    savePrayerSettings({ notify: !settings.notify });
    // Android 12+ delays reminders by minutes unless exact alarms are allowed, so ask right away
    if (!settings.notify && isNative && !(await exactAlarmsAllowed())) {
      toast(t('Allow “exact time” on the next screen so the azan comes on time.'), { duration: 6000 });
      openExactAlarmSetting();
    }
  };

  return (
    <>
      <Hero title={t('Prayer Times')} subtitle={place ? `${t('Location')}: ${cityName || ''}` : undefined} />
      <div className="wrap section prayer-layout">
        <div className="stack">
        {times && <MakruhNow settings={settings} now={now} />}
        {times && (
          <div className="datebar">
            <button type="button" className="icon-btn" onClick={() => setOffset(offset - 1)} aria-label={t('Previous day')}><Icon name="back" size={18} className="flip" /></button>
            <div>
              <strong>{shown.toLocaleDateString(locale(), { weekday: 'long', day: 'numeric', month: 'short', timeZone: place.tz })}</strong>
              <small>{hijri}</small>
            </div>
            <button type="button" className="icon-btn" onClick={() => setOffset(offset + 1)} aria-label={t('Next day')}><Icon name="arrow" size={18} className="flip" /></button>
          </div>
        )}
        {times && (
          <div className="card flush list prayer-list">
            {PRAYERS.map((p) => {
              const isNext = offset === 0 && next?.id === p.id && next.time.getTime() === times[p.id].getTime();
              const prayed = day?.[p.id] === 'p' || day?.[p.id] === 'j';
              return (
                <div key={p.id} className={`item prayer-row${isNext ? ' next' : offset === 0 && times[p.id] < now ? ' past' : ''}`}>
                  <span className="grow"><strong className="pname">{t(p.label)}</strong>
                    {isNext && <small data-testid="next-left">{t('in {{h}}h {{m}}m', timeLeft(next.time, now))}</small>}
                    {settings.jamaat?.[p.id] && <small>{t('Jamaat')} <span dir="ltr">{settings.jamaat[p.id]}</span></small>}
                  </span>
                  <strong dir="ltr" className="ptime">{formatTime(times[p.id], place.tz)}</strong>
                  {!p.notPrayer && offset === 0
                    ? <button type="button" className={`chk${prayed ? ' on' : ''}`} aria-pressed={prayed} aria-label={t('Mark {{name}} as prayed', { name: t(p.label) })} onClick={() => togglePrayed(p.id)}>{prayed && <Icon name="check" size={14} />}</button>
                    : <span className="chk-gap" />}
                </div>
              );
            })}
          </div>
        )}
        {times && offset === 0 && <p className="small muted center">{t('{{n}} of 5 prayers', { n: prayedCount(day) })}</p>}
        {place && (
          <a className="card link-card" target="_blank" rel="noopener noreferrer"
            href={`https://www.google.com/maps/search/mosque/@${place.lat},${place.lng},15z`}>
            <span className="tile"><Icon name="pin" /></span>
            <strong className="grow">{t('Find a nearby mosque')}</strong>
            <Icon name="arrow" size={18} className="flip" />
          </a>
        )}
        <div className="two">
          <Link to="/qibla" className="mini"><span className="tile"><Icon name="compass" size={20} /></span><strong>{t('Qibla')}</strong><small dir="ltr">{place ? `${bearing}°` : t('Choose your location first')}</small></Link>
          <Link to="/calendar" className="mini"><span className="tile"><Icon name="calendar" size={20} /></span><strong>{t('Calendar')}</strong><small>{t('Hijri')}</small></Link>
        </div>
        </div>
        <div className="stack">
        <Card title={cityName ? `${t('Location')}: ${cityName}` : t('Choose your location')}>
          <div className="row">
            <select className="input grow" aria-label={t('City')} value={place && place.id !== 'gps' ? place.id : ''} onChange={(e) => chooseCity(e.target.value)}>
              <option value="">{t('Choose a city')}</option>
              {CITIES.map((c) => <option key={c.id} value={c.id}>{lang === 'ur' ? c.urdu : c.name}</option>)}
            </select>
            <button type="button" className="btn" onClick={locate} disabled={locating}>
              <Icon name="pin" size={18} />{locating ? t('Finding...') : t('Use my location')}
            </button>
          </div>
        </Card>

        <Card title={t('Calculation')}>
          <div className="stack">
            <label className="field">
              <span>{t('Method')}</span>
              <select className="input" value={settings.method} onChange={(e) => savePrayerSettings({ method: e.target.value })}>
                {Object.entries(METHODS).map(([key, label]) => <option key={key} value={key}>{label}</option>)}
              </select>
            </label>
            <label className="field">
              <span>{t('Asr time')}</span>
              <select className="input" value={settings.asr} onChange={(e) => savePrayerSettings({ asr: e.target.value })}>
                <option value="hanafi">{t('Hanafi')}</option>
                <option value="standard">{t('Shafi, Maliki, Hanbali')}</option>
              </select>
            </label>
            <p className="small muted">{t('Calculated times can differ by a few minutes from your local mosque.')}</p>
          </div>
        </Card>

        {place && <MakruhCard settings={settings} now={now} />}
        {place && <PrayerTuning settings={settings} />}
        {place && remindersSupported() && <AzanCard settings={settings} />}
        {place && <AlarmCheck />}

        {remindersSupported() && place && (
          <Card>
            <div className="row between">
              <div className="row grow">
                <span className="tile"><Icon name="bell" /></span>
                <div className="grow">
                  <strong>{t('Prayer reminders')}</strong>
                  <p className="small muted">{isNative ? t('Works even when the app is closed.') : t('Works while the app is open.')}</p>
                </div>
              </div>
              <button type="button" className={`btn${settings.notify ? ' danger' : ' primary'}`} onClick={toggleNotify}>
                {settings.notify ? t('Turn off') : t('Turn on')}
              </button>
            </div>
            {settings.notify && <ExactAlarmHint />}
          </Card>
        )}

        </div>
        <SourceNote ids={['prayer-times','hijri']} />
      </div>
    </>
  );
}
