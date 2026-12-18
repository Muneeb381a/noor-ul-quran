// Which morning and evening adhkar were read, kept on the device
const KEY = 'nq_azkaar';
export const SETS = {
  morning: ['dua_waking', 'dua_morning_dhikr', 'dua_morning_protection'],
  evening: ['dua_evening_dhikr', 'dua_sleep_ayatul_kursi', 'dua_sleeping'],
};

export const load = () => {
  try { return JSON.parse(localStorage.getItem(KEY)) || {}; } catch { return {}; }
};
const dayKey = (date) => date.toLocaleDateString('en-CA');
export const todayKey = () => dayKey(new Date());

export function toggle(state, set, id, key = todayKey()) {
  const day = state[key] || {};
  const list = new Set(day[set] || []);
  if (list.has(id)) list.delete(id); else list.add(id);
  // only the last 60 days are kept
  const next = { ...state, [key]: { ...day, [set]: [...list] } };
  const keep = Object.keys(next).sort().slice(-60);
  const trimmed = Object.fromEntries(keep.map((k) => [k, next[k]]));
  localStorage.setItem(KEY, JSON.stringify(trimmed));
  return trimmed;
}

export const isDone = (state, set, key = todayKey()) => SETS[set].every((id) => state[key]?.[set]?.includes(id));

// Days in a row, ending today or yesterday, on which both sets were finished
export function streak(state, now = new Date()) {
  const date = new Date(now);
  const both = (d) => isDone(state, 'morning', dayKey(d)) && isDone(state, 'evening', dayKey(d));
  if (!both(date)) date.setDate(date.getDate() - 1);
  let n = 0;
  while (both(date)) { n++; date.setDate(date.getDate() - 1); }
  return n;
}
