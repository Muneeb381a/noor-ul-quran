import i18n from 'i18next';
import { dailyDua } from '../utils/dailyDua';
import { getPrayerSettings, subscribePrayer, nextPrayer } from './prayer';

// Dua and prayer reminders. They live outside React so leaving a page does not cancel them.
// A browser can only fire them while the app is open.
const STORAGE_KEY = 'dua_notification_settings';
const LATE_LIMIT = 10 * 60 * 1000;
let duaTimer = null;
let prayerTimer = null;

export const remindersSupported = () => typeof window !== 'undefined' && 'Notification' in window;
const allowed = () => remindersSupported() && Notification.permission === 'granted';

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
  const next = nextPrayer(settings);
  if (!next) return;
  prayerTimer = at(next.time, (onTime) => {
    if (onTime) show(i18n.t('Time for {{prayer}}', { prayer: i18n.t(next.label) }), { tag: 'prayer', renotify: true, data: { url: '/prayer' } });
    schedulePrayer();
  });
}

export function scheduleReminders() {
  scheduleDua();
  schedulePrayer();
}

export function saveReminder(settings) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(settings));
  scheduleDua();
}

subscribePrayer(schedulePrayer);
document.addEventListener('visibilitychange', () => { if (!document.hidden) scheduleReminders(); });
