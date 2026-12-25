// Progress of a child in the Kids corner: stars, the daily goal, little surahs and daily duas.
// Kept on the device only; nothing is sent anywhere unless the reader signs in and sync is on.
const KEY = 'nq_kids';
export const DAILY_GOAL = 5; // stars a day

const listeners = new Set();
let cache = null;

const pad = (n) => String(n).padStart(2, '0');
export const dayKey = (d = new Date()) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
const blank = () => ({ stars: 0, days: {}, surahs: {}, duas: {}, badges: [] });

export function getKids() {
  if (cache) return cache;
  let v = null;
  try { v = JSON.parse(localStorage.getItem(KEY)); } catch { /* start fresh */ }
  cache = { ...blank(), ...(v && typeof v === 'object' ? v : {}) };
  return cache;
}
export const subscribeKids = (l) => { listeners.add(l); return () => listeners.delete(l); };
function save(next) {
  cache = next;
  localStorage.setItem(KEY, JSON.stringify(next));
  listeners.forEach((l) => l());
}

export function addStars(n = 1, today = dayKey()) {
  const k = getKids();
  const days = { ...k.days, [today]: (k.days[today] || 0) + n };
  // only the last 60 days are kept
  const keep = Object.keys(days).sort().slice(-60);
  save({ ...k, stars: k.stars + n, days: Object.fromEntries(keep.map((d) => [d, days[d]])) });
}
export const starsToday = (k, today = dayKey()) => k.days[today] || 0;

// Days in a row (ending today or yesterday) on which the child earned a star
export function kidsStreak(k, today = dayKey()) {
  const back = (key) => { const [y, m, d] = key.split('-').map(Number); return dayKey(new Date(y, m - 1, d - 1)); };
  let day = k.days[today] ? today : back(today);
  let n = 0;
  while (k.days[day]) { n += 1; day = back(day); }
  return n;
}

// A little surah: the child says each ayah and taps "I said it". Returns true when this finishes the surah.
export function markAyah(surah, ayah, total) {
  const k = getKids();
  const done = new Set(k.surahs[surah] || []);
  if (done.has(ayah)) return false;
  done.add(ayah);
  const list = [...done].sort((a, b) => a - b);
  const complete = list.length >= total;
  const badges = complete && !k.badges.includes(`surah-${surah}`) ? [...k.badges, `surah-${surah}`] : k.badges;
  save({ ...k, surahs: { ...k.surahs, [surah]: list }, badges });
  return complete;
}
export const resetSurah = (surah) => { const k = getKids(); const { [surah]: gone, ...rest } = k.surahs; void gone; save({ ...k, surahs: rest }); };

// Daily duas: ticked once a day
export const duaDoneToday = (k, id, today = dayKey()) => k.duas[id] === today;
export function tickDua(id, today = dayKey()) {
  const k = getKids();
  if (k.duas[id] === today) return false;
  save({ ...k, duas: { ...k.duas, [id]: today } });
  return true;
}
