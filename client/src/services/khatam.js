import { AYAH_COUNTS } from '../data/surahs';

// A plan to finish the Quran in a chosen number of days, counted in ayat (6236 in all)
const KEY = 'nq_khatam';
export const TOTAL = AYAH_COUNTS.reduce((a, b) => a + b, 0);
const DAY = 86400000;

export const loadPlan = () => {
  try { return JSON.parse(localStorage.getItem(KEY)); } catch { return null; }
};
export const savePlan = (plan) => (plan ? localStorage.setItem(KEY, JSON.stringify(plan)) : localStorage.removeItem(KEY));

export const startPlan = (days) => ({ days: Math.min(365, Math.max(1, Math.round(days))), start: Date.now(), done: 0 });

// Whole calendar days since the plan began, counted by the date on the device
export const dayIndex = (plan, now = Date.now()) => {
  const midnight = (ms) => { const d = new Date(ms); d.setHours(0, 0, 0, 0); return d.getTime(); };
  return Math.max(0, Math.round((midnight(now) - midnight(plan.start)) / DAY));
};

// Ayat that should be read by the end of today (1-based days)
export const goalToday = (plan, now) =>
  Math.min(TOTAL, Math.ceil((TOTAL * Math.min(plan.days, dayIndex(plan, now) + 1)) / plan.days));

// Position after reading `count` ayat from the start: where the next ayah is
export function locate(count) {
  let left = Math.max(0, Math.min(TOTAL - 1, count));
  for (let i = 0; i < AYAH_COUNTS.length; i++) {
    if (left < AYAH_COUNTS[i]) return { surah: i + 1, ayah: left + 1 };
    left -= AYAH_COUNTS[i];
  }
  return { surah: 114, ayah: 6 };
}

// The last ayah of a reading that ends after `count` ayat
export const lastAyah = (count) => locate(Math.max(0, count - 1));
