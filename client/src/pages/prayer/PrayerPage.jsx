import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import toast from 'react-hot-toast';
import { usePrayerSettings, useNow } from '../../hooks/usePrayer';
import { PRAYERS, METHODS, timesFor, nextPrayer, savePrayerSettings, currentPosition } from '../../services/prayer';
import { remindersSupported, requestReminderPermission } from '../../services/reminder';
import { isNative } from '../../services/platform';
import { exactAlarmsAllowed, openExactAlarmSetting } from '../../services/notifications';
import PrayerHero from '../../components/PrayerHero';
import MakruhCard, { MakruhNow } from '../../components/MakruhCard';
import { makruhWindows } from '../../services/makruh';
import AzanCard from '../../components/AzanCard';
import AlarmCheck from '../../components/AlarmCheck';
import PrayerTuning from '../../components/PrayerTuning';
import ExactAlarmHint from '../../components/ExactAlarmHint';
import { CITIES } from '../../data/cities';
import { useLang } from '../../context/LanguageContext';
import { formatTime } from '../../utils/time';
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

  const { place } = settings;
  const cityName = place && (place.id === 'gps' ? t('My location') : CITIES.find((c) => c.id === place.id)?.[lang === 'ur' ? 'urdu' : 'name']);
  const times = place && timesFor(settings, now);
  const next = place && nextPrayer(settings, now);
  const hijri = hijriLabel(toHijri(atNoon(now), hijriOffset()), lang);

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
      {times
        ? <PrayerHero settings={settings} times={times} next={next} now={now} windows={makruhWindows(settings, now)}
            dateLine={`${now.toLocaleDateString(locale(), { weekday: 'long', day: 'numeric', month: 'long', timeZone: place?.tz })} · ${hijri}`} />
        : <Hero title={t('Prayer Times')} arabic="أوقات الصلاة"
            subtitle={`${now.toLocaleDateString(locale(), { weekday: 'long', day: 'numeric', month: 'long', timeZone: place?.tz })} · ${hijri}`} />}

      <div className="wrap section prayer-layout">
        <div className="stack">
        {times && <MakruhNow settings={settings} now={now} />}
        {times && (
          <div className="card flush list">
            {PRAYERS.map((p) => (
              <div key={p.id} className={`item prayer-row${next?.id === p.id && next.time.getTime() === times[p.id].getTime() ? ' next' : times[p.id] < now ? ' past' : ''}`}>
                <Icon name={['fajr', 'maghrib', 'isha'].includes(p.id) ? 'moon' : 'sun'} size={20} />
                <span className="grow">{t(p.label)}
                  {settings.jamaat?.[p.id] && <small className="muted"> · {t('Jamaat')} <span dir="ltr">{settings.jamaat[p.id]}</span></small>}
                </span>
                <strong dir="ltr">{formatTime(times[p.id], place.tz)}</strong>
              </div>
            ))}
          </div>
        )}
        {place && (
          <a className="card link-card" target="_blank" rel="noopener noreferrer"
            href={`https://www.google.com/maps/search/mosque/@${place.lat},${place.lng},15z`}>
            <span className="tile"><Icon name="pin" /></span>
            <strong className="grow">{t('Find a nearby mosque')}</strong>
            <Icon name="arrow" size={18} className="flip" />
          </a>
        )}
        <div className="grid small-cells">
          {[['/qibla', 'compass', 'Qibla'], ['/calendar', 'calendar', 'Calendar'], ['/tasbeeh', 'beads', 'Tasbeeh']].map(([to, icon, label]) => (
            <Link key={to} to={to} className="card" style={{ textAlign: 'center' }}>
              <Icon name={icon} size={26} />
              <div>{t(label)}</div>
            </Link>
          ))}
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
