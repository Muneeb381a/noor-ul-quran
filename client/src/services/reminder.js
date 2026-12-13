import { dailyDua } from '../utils/dailyDua';

// Daily dua reminder. It lives outside React so leaving the page does not cancel it.
// A browser can only fire it while the app is open.
const STORAGE_KEY = 'dua_notification_settings';
let timer = null;

export const remindersSupported = () => typeof window !== 'undefined' && 'Notification' in window;

export function getReminder() {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY)) || { enabled: false, time: '07:00' };
  } catch {
    return { enabled: false, time: '07:00' };
  }
}

async function show() {
  const dua = dailyDua();
  const title = 'نور القرآن — آج کی دعا';
  const options = { body: `${dua.title}\n${dua.arabic}`, tag: 'daily-dua', renotify: true };
  try {
    // Android only allows notifications through a service worker
    const registration = await navigator.serviceWorker?.getRegistration();
    if (registration) await registration.showNotification(title, options);
    else new Notification(title, options);
  } catch (err) {
    console.warn('Reminder could not be shown:', err);
  }
}

export function scheduleReminder() {
  clearTimeout(timer);
  const { enabled, time } = getReminder();
  if (!enabled || !remindersSupported() || Notification.permission !== 'granted') return;
  const [hours, minutes] = time.split(':').map(Number);
  const next = new Date();
  next.setHours(hours, minutes, 0, 0);
  if (next <= new Date()) next.setDate(next.getDate() + 1);
  timer = setTimeout(() => { show(); scheduleReminder(); }, next - new Date());
}

export function saveReminder(settings) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(settings));
  scheduleReminder();
}
