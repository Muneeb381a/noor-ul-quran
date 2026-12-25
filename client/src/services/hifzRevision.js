// Revision plan for what the reader has memorised. Works on the device, no account needed, and is shared by sync.
// Each portion is a run of ayat in one surah. After every revision the reader says how it went
// and the next date is worked out from that (a simple spaced-repetition rule, like SM-2).
const KEY = 'nq_hifzrev';
export const MAX_PORTIONS = 200;

// What the reader can answer after reciting a portion
export const GRADES = ['again', 'hard', 'good', 'easy'];

const listeners = new Set();
let cache = null;

const pad = (n) => String(n).padStart(2, '0');
// Local calendar day as YYYY-MM-DD (the reader's own day, not UTC)
export const dayKey = (date = new Date()) => `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
export function addDays(key, days) {
  const [y, m, d] = key.split('-').map(Number);
  return dayKey(new Date(y, m - 1, d + days));
}
export function daysBetween(from, to) {
  const f = from.split('-').map(Number);
  const t = to.split('-').map(Number);
  return Math.round((Date.UTC(t[0], t[1] - 1, t[2]) - Date.UTC(f[0], f[1] - 1, f[2])) / 86400000);
}

// Pure: the portion after one revision
export function review(portion, grade, today = dayKey()) {
  let { ease = 2.5, interval = 0, reps = 0, lapses = 0 } = portion;
  if (grade === 'again') {
    lapses += 1; reps = 0; interval = 1; ease = Math.max(1.3, ease - 0.2);
  } else {
    reps += 1;
    if (reps === 1) interval = grade === 'easy' ? 3 : 1;
    else if (reps === 2) interval = grade === 'hard' ? 2 : grade === 'easy' ? 6 : 3;
    else if (grade === 'hard') { interval = Math.max(interval + 1, Math.round(interval * 1.2)); ease = Math.max(1.3, ease - 0.15); }
    else if (grade === 'good') interval = Math.max(interval + 1, Math.round(interval * ease));
    else { interval = Math.max(interval + 2, Math.round(interval * ease * 1.3)); ease += 0.15; }
  }
  interval = Math.min(interval, 180); // never further than about six months
  return { ...portion, ease: Math.round(ease * 100) / 100, interval, reps, lapses, last: today, due: addDays(today, interval) };
}

// What each answer would mean in days, to show on the buttons
export const previewDays = (portion, grade, today) => review(portion, grade, today).interval;

export const isDue = (portion, today = dayKey()) => portion.due <= today;
export const dueList = (list, today = dayKey()) => list.filter((p) => isDue(p, today)).sort((a, b) => a.due.localeCompare(b.due) || a.at - b.at);

function save(list) {
  cache = list;
  localStorage.setItem(KEY, JSON.stringify(list));
  listeners.forEach((l) => l());
}
export function getPortions() {
  if (cache) return cache;
  try { cache = JSON.parse(localStorage.getItem(KEY)) || []; } catch { cache = []; }
  return cache;
}
export const subscribePortions = (l) => { listeners.add(l); return () => listeners.delete(l); };

const same = (p, surah, from, to) => p.surah === surah && p.from === from && p.to === to;

// Adds a memorised portion, due today. Returns false when it is already there, invalid or the list is full.
export function addPortion(surah, from, to, today = dayKey()) {
  const list = getPortions();
  if (!(surah >= 1 && surah <= 114) || !(from >= 1) || !(to >= from) || list.length >= MAX_PORTIONS) return false;
  if (list.some((p) => same(p, surah, from, to))) return false;
  const id = `${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`;
  save([...list, { id, surah, from, to, ease: 2.5, interval: 0, reps: 0, lapses: 0, due: today, last: null, at: Date.now() }]);
  return true;
}
export function gradePortion(id, grade, today = dayKey()) {
  save(getPortions().map((p) => (p.id === id ? review(p, grade, today) : p)));
}
export const removePortion = (id) => save(getPortions().filter((p) => p.id !== id));
// Move a portion to a later day without grading it ("not today")
export function snoozePortion(id, days = 1, today = dayKey()) {
  save(getPortions().map((p) => (p.id === id ? { ...p, due: addDays(today, days) } : p)));
}

export const revisedToday = (list, today = dayKey()) => list.filter((p) => p.last === today).length;
