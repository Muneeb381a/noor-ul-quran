// Prayers still owed: {owed: {fajr: n, ...}, prayed: total made up, start: total ever added}
const KEY = 'nq_qaza';
export const QAZA_PRAYERS = ['fajr', 'dhuhr', 'asr', 'maghrib', 'isha', 'witr'];
const empty = () => ({ owed: Object.fromEntries(QAZA_PRAYERS.map((p) => [p, 0])), prayed: 0, start: 0 });

export function loadQaza() {
  try {
    const v = JSON.parse(localStorage.getItem(KEY));
    if (!v || typeof v !== 'object') return empty();
    const base = empty();
    for (const p of QAZA_PRAYERS) base.owed[p] = Math.max(0, Math.floor(Number(v.owed?.[p]) || 0));
    base.prayed = Math.max(0, Math.floor(Number(v.prayed) || 0));
    base.start = Math.max(0, Math.floor(Number(v.start) || 0));
    return base;
  } catch { return empty(); }
}
const save = (state) => { localStorage.setItem(KEY, JSON.stringify(state)); return state; };

export const totalOwed = (state) => QAZA_PRAYERS.reduce((sum, p) => sum + state.owed[p], 0);

// Adds `days` days of missed prayers; witr is optional because not every school counts it as owed
export function addDays(state, days, withWitr = false) {
  const n = Math.min(36500, Math.max(0, Math.floor(days)));
  const owed = { ...state.owed };
  let added = 0;
  for (const p of QAZA_PRAYERS) {
    if (p === 'witr' && !withWitr) continue;
    owed[p] += n; added += n;
  }
  return save({ ...state, owed, start: state.start + added });
}
export function addOne(state, prayer) {
  return save({ ...state, owed: { ...state.owed, [prayer]: state.owed[prayer] + 1 }, start: state.start + 1 });
}
// Takes back a prayer that was added by mistake (it was not really owed)
export function dropOne(state, prayer) {
  if (state.owed[prayer] < 1) return state;
  return save({ ...state, owed: { ...state.owed, [prayer]: state.owed[prayer] - 1 }, start: Math.max(0, state.start - 1) });
}
export function prayOne(state, prayer) {
  if (state.owed[prayer] < 1) return state;
  return save({ ...state, owed: { ...state.owed, [prayer]: state.owed[prayer] - 1 }, prayed: state.prayed + 1 });
}
// Undo the last made-up prayer
export function undoOne(state, prayer) {
  if (state.prayed < 1) return state;
  return save({ ...state, owed: { ...state.owed, [prayer]: state.owed[prayer] + 1 }, prayed: state.prayed - 1 });
}
export const clearQaza = () => save(empty());
