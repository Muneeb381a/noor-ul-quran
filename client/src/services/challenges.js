// Joined challenges and the days ticked off, kept on the device
const KEY = 'nq_challenges';
const DAY = 86400000;
export const dateKey = (date = new Date()) => date.toLocaleDateString('en-CA');

export const load = () => {
  try { return JSON.parse(localStorage.getItem(KEY)) || {}; } catch { return {}; }
};
const save = (state) => { localStorage.setItem(KEY, JSON.stringify(state)); return state; };

export const join = (state, id, now = new Date()) => save({ ...state, [id]: { start: dateKey(now), done: [] } });
export const leave = (state, id) => { const next = { ...state }; delete next[id]; return save(next); };

export function toggleToday(state, id, now = new Date()) {
  const entry = state[id];
  const key = dateKey(now);
  const done = entry.done.includes(key) ? entry.done.filter((d) => d !== key) : [...entry.done, key];
  return save({ ...state, [id]: { ...entry, done } });
}

// 1-based day of the challenge for `now`, counted by calendar date
export function dayNumber(entry, now = new Date()) {
  const midnight = (value) => { const d = new Date(value); d.setHours(0, 0, 0, 0); return d.getTime(); };
  return Math.round((midnight(now) - midnight(`${entry.start}T00:00:00`)) / DAY) + 1;
}

// Status of each day: done, missed, today or later
export function cells(entry, days, now = new Date()) {
  const today = dayNumber(entry, now);
  const start = new Date(`${entry.start}T12:00:00`);
  return Array.from({ length: days }, (_, i) => {
    const date = new Date(start.getTime() + i * DAY);
    const done = entry.done.includes(dateKey(date));
    const state = done ? 'done' : i + 1 < today ? 'missed' : i + 1 === today ? 'today' : 'later';
    return { n: i + 1, state };
  });
}

export const progress = (entry, days) => Math.min(days, entry.done.length);
export const isComplete = (entry, days) => entry.done.length >= days;
// Still within its days, or finished
export const isActive = (entry, days, now = new Date()) => isComplete(entry, days) || dayNumber(entry, now) <= days;
