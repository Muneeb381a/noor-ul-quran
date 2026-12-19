import { BEDTIME } from '../data/bedtime';

// Sleep routine checklist: {days: {'2026-12-19': ['wudu', 'kursi']}}
const KEY = 'nq_bedtime';
export const dayKey = (d = new Date()) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
const known = new Set(BEDTIME.map((i) => i.id));

export function loadBedtime() {
  try {
    const v = JSON.parse(localStorage.getItem(KEY));
    const days = {};
    for (const [k, list] of Object.entries(v?.days || {})) if (Array.isArray(list)) days[k] = list.filter((id) => known.has(id));
    return { days };
  } catch { return { days: {} }; }
}
export function toggleItem(id, date = new Date()) {
  const cur = loadBedtime();
  const k = dayKey(date);
  const list = cur.days[k] || [];
  cur.days[k] = list.includes(id) ? list.filter((x) => x !== id) : [...list, id];
  // keep only the last 90 days
  const keep = Object.keys(cur.days).sort().slice(-90);
  const days = Object.fromEntries(keep.map((d) => [d, cur.days[d]]));
  localStorage.setItem(KEY, JSON.stringify({ days }));
  return { days };
}
export const isComplete = (state, date) => (state.days[dayKey(date)] || []).length >= BEDTIME.length;
// Nights in a row ending today (or yesterday, if tonight is not done yet)
export function bedtimeStreak(state, now = new Date()) {
  let n = 0;
  const d = new Date(now.getFullYear(), now.getMonth(), now.getDate(), 12);
  if (!isComplete(state, d)) d.setDate(d.getDate() - 1);
  while (isComplete(state, d)) { n++; d.setDate(d.getDate() - 1); }
  return n;
}
