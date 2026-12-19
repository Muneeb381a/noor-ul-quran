// Guides: which sections were read (nq_guides) and the fiqh view shown for rulings that differ (nq_madhab)
const KEY = 'nq_guides';
const MKEY = 'nq_madhab';
export function loadGuides() {
  try { const v = JSON.parse(localStorage.getItem(KEY)); return { read: Array.isArray(v?.read) ? v.read.filter((x) => typeof x === 'string') : [] }; }
  catch { return { read: [] }; }
}
export function toggleSection(key) {
  const cur = loadGuides();
  const read = cur.read.includes(key) ? cur.read.filter((x) => x !== key) : [...cur.read, key];
  localStorage.setItem(KEY, JSON.stringify({ read }));
  return { read };
}
export function loadMadhab() { return localStorage.getItem(MKEY) === 'other' ? 'other' : 'hanafi'; }
export function saveMadhab(m) { localStorage.setItem(MKEY, m === 'other' ? 'other' : 'hanafi'); return loadMadhab(); }
