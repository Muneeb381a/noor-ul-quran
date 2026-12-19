import i18n from 'i18next';
import { timesFor } from './prayer';
import { toHijri, atNoon, hijriOffset } from '../utils/hijri';

// Night and weekly worship reminders: the sleep routine, the last third of the night (tahajjud), and the weekly Sunnahs.
// Device-only settings, so each phone keeps its own times.
const KEY = 'nq_night';
const DAY = 86400000;
const DEFAULTS = { bedtime: false, bedtimeAt: '22:30', tahajjud: false, weekly: false };
const listeners = new Set();
let cache = null;

export function getNight() {
  if (cache) return cache;
  try { cache = { ...DEFAULTS, ...JSON.parse(localStorage.getItem(KEY)) }; } catch { cache = { ...DEFAULTS }; }
  return cache;
}
export function saveNight(changes) {
  cache = { ...getNight(), ...changes };
  localStorage.setItem(KEY, JSON.stringify(cache));
  listeners.forEach((l) => l());
}
export const subscribeNight = (l) => { listeners.add(l); return () => listeners.delete(l); };

// The last third of the night between Maghrib on `date` and Fajr the next morning: {start, end}
export function lastThird(settings, date = new Date()) {
  if (!settings.place) return null;
  const maghrib = timesFor(settings, date).maghrib;
  const fajr = timesFor(settings, new Date(date.getTime() + DAY)).fajr;
  return { start: new Date(maghrib.getTime() + ((fajr - maghrib) * 2) / 3), end: fajr };
}

// Reminders for the next `days` days: [{id, at, channel, title, body, url}]
export function nightAlerts(prayer, night, now = new Date(), days = 30, offset = hijriOffset()) {
  const t = i18n.t.bind(i18n);
  const out = [];
  for (let day = 0; day < days; day++) {
    const date = new Date(now.getFullYear(), now.getMonth(), now.getDate() + day, 12);

    if (night.bedtime) {
      const [h, m] = String(night.bedtimeAt).split(':').map(Number);
      const at = new Date(date); at.setHours(h || 0, m || 0, 0, 0);
      out.push({ id: 8000 + day, at, channel: 'night', url: '/night',
        title: t('Time to sleep with remembrance'), body: t('Ayat al-Kursi, the three Quls and the sleep dua. Tap for your checklist.') });
    }

    if (night.tahajjud && prayer.place) {
      const third = lastThird(prayer, new Date(now.getTime() + day * DAY));
      if (third) out.push({ id: 8100 + day, at: third.start, channel: 'night', url: '/night',
        title: t('The last third of the night has begun'), body: t('The Prophet ﷺ said this is a time when dua is answered (Bukhari and Muslim). Pray two rak‘ahs and ask Allah.') });
    }

    if (night.weekly) {
      const at = (hour) => { const d = new Date(date); d.setHours(hour, 0, 0, 0); return d; };
      const dow = date.getDay();
      if (dow === 5) out.push({ id: 8200 + day * 3, at: at(9), channel: 'weekly', url: '/guides/jumuah',
        title: t('Jumu‘ah Mubarak'), body: t('Read Surah al-Kahf today and send salawat on the Prophet ﷺ.') });
      if (dow === 0 || dow === 3) out.push({ id: 8201 + day * 3, at: at(20), channel: 'weekly', url: '/guides/fasting',
        title: dow === 0 ? t('Tomorrow is Monday') : t('Tomorrow is Thursday'), body: t('The Prophet ﷺ used to fast on Mondays and Thursdays. Make the intention tonight.') });
      const h = toHijri(atNoon(date), offset);
      let event = null;
      if (h.day === 12) event = ['The white days begin tomorrow', 'Fast the 13th, 14th and 15th of the month.'];
      if (h.month === 12 && h.day === 8) event = ['Tomorrow is the Day of Arafah', 'Fasting on it expiates the sins of two years for those not on Hajj (Sahih Muslim).'];
      if (h.month === 1 && h.day === 8) event = ['Ashura is in two days', 'Fast the 9th and 10th of Muharram (Sahih Muslim).'];
      if (event) out.push({ id: 8202 + day * 3, at: at(20), channel: 'weekly', url: '/guides/fasting', title: t(event[0]), body: t(event[1]) });
    }
  }
  return out.filter((a) => a.at > now);
}
