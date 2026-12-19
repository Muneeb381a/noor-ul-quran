import i18n from 'i18next';
import { dailyDua } from '../utils/dailyDua';
import { getPrayerSettings, subscribePrayer, nextPrayer } from './prayer';
import { isNative } from './platform';
import { syncNative, requestNativePermission } from './notifications';
import { getRamadanAlerts, subscribeRamadanAlerts, ramadanAlerts } from './ramadan';
import { morningAyahs, ensureAyahTexts } from './morningAyah';
import { makruhAlerts, MAKRUH } from './makruh';
import { formatTime } from '../utils/time';
import { playAzan, getAzanState, azanOn } from './azan';
import { getNight, nightAlerts, subscribeNight } from './night';
import { getEventSettings, subscribeEvents, eventAlerts, eventText } from './events';

// Dua and prayer reminders. They live outside React so leaving a page does not cancel them.
// In a browser they only fire while the app is open; the Android app hands them to the system.
const STORAGE_KEY = 'dua_notification_settings';
const LATE_LIMIT = 10 * 60 * 1000;
let duaTimer = null;
let prayerTimer = null;
let eventTimer = null;
let ramadanTimer = null;
let ayahTimer = null;
let makruhTimer = null;
let nightTimer = null;
const MAX_TIMER = 2 ** 31 - 1;

export const remindersSupported = () => isNative || 'Notification' in window;
const allowed = () => 'Notification' in window && Notification.permission === 'granted';
export const requestReminderPermission = async () =>
  (isNative ? requestNativePermission() : (await Notification.requestPermission()) === 'granted');

export function getReminder() {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY)) || { enabled: false, time: '07:00' };
  } catch {
    return { enabled: false, time: '07:00' };
  }
}

async function show(title, options) {
  try {
    // Android only allows notifications through a service worker
    const registration = await navigator.serviceWorker?.getRegistration();
    if (registration) await registration.showNotification(title, options);
    else new Notification(title, options);
  } catch (err) {
    console.warn('Reminder could not be shown:', err);
  }
}

// Timers can fire long after a sleeping device wakes; a stale reminder is skipped
function at(date, run) {
  return setTimeout(() => run(Date.now() - date.getTime() < LATE_LIMIT), date.getTime() - Date.now());
}

function scheduleDua() {
  clearTimeout(duaTimer);
  const { enabled, time } = getReminder();
  if (!enabled || !allowed()) return;
  const [hours, minutes] = time.split(':').map(Number);
  const next = new Date();
  next.setHours(hours, minutes, 0, 0);
  if (next <= new Date()) next.setDate(next.getDate() + 1);
  duaTimer = at(next, (onTime) => {
    const dua = dailyDua();
    if (onTime) show('نور القرآن — آج کی دعا', { body: `${dua.title}\n${dua.arabic}`, tag: 'daily-dua', data: { url: '/learn/duas' } });
    scheduleDua();
  });
}

function schedulePrayer() {
  clearTimeout(prayerTimer);
  const settings = getPrayerSettings();
  if (!settings.notify || !settings.place || !allowed()) return;
  const next = nextPrayer(settings, new Date(), true);
  if (!next) return;
  prayerTimer = at(next.time, (onTime) => {
    if (onTime) {
      show(i18n.t('Time for {{prayer}}', { prayer: i18n.t(next.label) }), { tag: 'prayer', renotify: true, data: { url: '/prayer' } });
      // a browser may refuse sound the user has not asked for; the notification still shows
      if (azanOn(settings, next.id) && getAzanState().info?.azan) playAzan(next.id === 'fajr' ? 'fajr' : 'azan');
    }
    schedulePrayer();
  });
}

function scheduleEvent() {
  clearTimeout(eventTimer);
  if (!getEventSettings().enabled || !allowed()) return;
  const next = eventAlerts()[0];
  // a timer cannot wait longer than about 24 days; it is set again when the app is opened
  if (!next || next.at - Date.now() > MAX_TIMER) return;
  eventTimer = at(next.at, (onTime) => {
    if (onTime) show('نور القرآن', { body: eventText(i18n.t.bind(i18n), next.label, next.kind), tag: 'event', data: { url: '/calendar' } });
    scheduleEvent();
  });
}

function scheduleAyah() {
  clearTimeout(ayahTimer);
  const settings = getPrayerSettings();
  if (!settings.notify || !settings.place || !allowed()) return;
  ensureAyahTexts(new Date(), 2).then((texts) => {
    const next = morningAyahs(settings, new Date(), 2, texts)[0];
    if (!next || next.at - Date.now() > MAX_TIMER) return;
    clearTimeout(ayahTimer);
    ayahTimer = at(next.at, (onTime) => {
      if (onTime) show(next.title, { body: next.largeBody || next.body, tag: 'ayah', data: { url: next.url } });
      scheduleAyah();
    });
  }).catch(() => {});
}

function scheduleMakruh() {
  clearTimeout(makruhTimer);
  const settings = getPrayerSettings();
  if (!settings.makruhAlert || !allowed() || !settings.place) return;
  const next = makruhAlerts(settings, new Date(), 2)[0];
  if (!next || next.at - Date.now() > MAX_TIMER) return;
  makruhTimer = at(next.at, (onTime) => {
    if (onTime) {
      const label = i18n.t(MAKRUH.find((m) => m.id === next.window.id).label);
      show(i18n.t('{{name}} time has begun', { name: label }), {
        body: i18n.t('Voluntary prayer is not allowed until {{time}}.', { time: formatTime(next.window.end, settings.place.tz) }),
        tag: 'makruh', data: { url: '/prayer' },
      });
    }
    scheduleMakruh();
  });
}

function scheduleNight() {
  clearTimeout(nightTimer);
  if (!allowed()) return;
  const next = nightAlerts(getPrayerSettings(), getNight(), new Date(), 2).sort((a, b) => a.at - b.at)[0];
  if (!next || next.at - Date.now() > MAX_TIMER) return;
  nightTimer = at(next.at, (onTime) => {
    if (onTime) show(next.title, { body: next.body, tag: 'night-' + next.id, data: { url: next.url } });
    scheduleNight();
  });
}

function scheduleRamadan() {
  clearTimeout(ramadanTimer);
  const settings = getPrayerSettings();
  if (!getRamadanAlerts().enabled || !allowed() || !settings.place) return;
  const next = ramadanAlerts(settings, new Date(), 2)[0];
  if (!next || next.at - Date.now() > MAX_TIMER) return;
  ramadanTimer = at(next.at, (onTime) => {
    if (onTime) {
      show(next.kind === 'sehri' ? i18n.t('Sehri ends in 30 minutes') : i18n.t('Time for iftar'), { tag: 'ramadan', renotify: true, data: { url: '/ramadan' } });
    }
    scheduleRamadan();
  });
}

export function scheduleReminders() {
  if (isNative) return syncNative(getPrayerSettings(), getReminder(), getEventSettings(), getRamadanAlerts());
  scheduleDua();
  schedulePrayer();
  scheduleEvent();
  scheduleRamadan();
  scheduleAyah();
  scheduleMakruh();
  scheduleNight();
}

export function saveReminder(settings) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(settings));
  scheduleReminders();
}

subscribePrayer(scheduleReminders);
subscribeEvents(scheduleReminders);
subscribeNight(scheduleReminders);
subscribeRamadanAlerts(scheduleReminders);
i18n.on('languageChanged', scheduleReminders);
document.addEventListener('visibilitychange', () => { if (!document.hidden) scheduleReminders(); });
