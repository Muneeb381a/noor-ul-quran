// The user's own dhikr and the counts, kept on the device
const CUSTOM = 'nq_tasbeeh_custom';
const COUNTS = 'nq_tasbeeh';
const DAYS = 'nq_tasbeeh_days';

const read = (key, fallback) => {
  try { return JSON.parse(localStorage.getItem(key)) ?? fallback; } catch { return fallback; }
};

export const loadCustom = () => read(CUSTOM, []);
export const loadCounts = () => read(COUNTS, {});
export const loadDays = () => read(DAYS, {});
export const today = () => new Date().toLocaleDateString('en-CA'); // YYYY-MM-DD

export const saveCustom = (list) => localStorage.setItem(CUSTOM, JSON.stringify(list));
export const saveCounts = (counts) => localStorage.setItem(COUNTS, JSON.stringify(counts));

// Adds one count to today's total; only the last 30 days are kept
export function addToday(by = 1) {
  const days = loadDays();
  days[today()] = (days[today()] || 0) + by;
  const keep = Object.keys(days).sort().slice(-30);
  localStorage.setItem(DAYS, JSON.stringify(Object.fromEntries(keep.map((k) => [k, days[k]]))));
  return days[today()];
}

export const makeDhikr = ({ name, arabic, target }) => ({
  id: `custom-${Date.now().toString(36)}`,
  name: name.trim(),
  arabic: arabic.trim(),
  target: Math.min(100000, Math.max(1, Math.round(Number(target)) || 33)),
  custom: true,
});
