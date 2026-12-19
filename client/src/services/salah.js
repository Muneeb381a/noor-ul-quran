import { dayKey } from './bedtime';

// Daily prayer tracker: {days: {'2026-12-19': {fajr: 'j' | 'p' | 'm'}}}
// j = prayed in jamaat, p = prayed alone, m = missed
const KEY = 'nq_salah';
export const FIVE = ['fajr', 'dhuhr', 'asr', 'maghrib', 'isha'];
const OK = new Set(['j', 'p', 'm']);

export function loadSalah() {
  try {
    const v = JSON.parse(localStorage.getItem(KEY));
    const days = {};
    for (const [k, day] of Object.entries(v?.days || {})) {
      const clean = {};
      for (const id of FIVE) if (OK.has(day?.[id])) clean[id] = day[id];
      if (Object.keys(clean).length) days[k] = clean;
    }
    return { days };
  } catch { return { days: {} }; }
}
// state: 'j' | 'p' | 'm' | null (clear)
export function setPrayer(id, state, date = new Date()) {
  const cur = loadSalah();
  const k = dayKey(date);
  const day = { ...(cur.days[k] || {}) };
  if (state && OK.has(state)) day[id] = state; else delete day[id];
  if (Object.keys(day).length) cur.days[k] = day; else delete cur.days[k];
  const keep = Object.keys(cur.days).sort().slice(-400);
  const days = Object.fromEntries(keep.map((d) => [d, cur.days[d]]));
  localStorage.setItem(KEY, JSON.stringify({ days }));
  return { days };
}
export const prayedCount = (day) => FIVE.filter((id) => day?.[id] === 'j' || day?.[id] === 'p').length;
const allPrayed = (state, d) => prayedCount(state.days[dayKey(d)]) === FIVE.length;

// Days in a row with all five prayed, ending today (or yesterday if today is not complete yet)
export function salahStreak(state, now = new Date()) {
  let n = 0;
  const d = new Date(now.getFullYear(), now.getMonth(), now.getDate(), 12);
  if (!allPrayed(state, d)) d.setDate(d.getDate() - 1);
  while (allPrayed(state, d)) { n++; d.setDate(d.getDate() - 1); }
  return n;
}
// The last `n` days, oldest first: [{key, date, prayed, jamaat, missed}]
export function lastDays(state, n = 30, now = new Date()) {
  const out = [];
  for (let i = n - 1; i >= 0; i--) {
    const date = new Date(now.getFullYear(), now.getMonth(), now.getDate() - i, 12);
    const day = state.days[dayKey(date)] || {};
    out.push({ key: dayKey(date), date, prayed: prayedCount(day), jamaat: FIVE.filter((id) => day[id] === 'j').length, missed: FIVE.filter((id) => day[id] === 'm').length });
  }
  return out;
}
