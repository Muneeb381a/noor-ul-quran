// Names the reader has learned, kept as a list of numbers
const KEY = 'nq_names';
export function loadLearned() {
  try { const v = JSON.parse(localStorage.getItem(KEY)); return Array.isArray(v) ? v.filter((n) => Number.isInteger(n)) : []; } catch { return []; }
}
export function toggleLearned(n) {
  const cur = loadLearned();
  const next = cur.includes(n) ? cur.filter((x) => x !== n) : [...cur, n].sort((a, b) => a - b);
  localStorage.setItem(KEY, JSON.stringify(next));
  return next;
}
