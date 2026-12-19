// Hifz self-test results per surah: {surahs: {n: {tried, knew, weak: [ayah,...]}}}
const KEY = 'nq_hifztest';
export function loadHifzTest() {
  try {
    const v = JSON.parse(localStorage.getItem(KEY));
    return { surahs: { ...(v?.surahs || {}) } };
  } catch { return { surahs: {} }; }
}
// results: [{ayah, knew}] — the ayah that was asked for (the one after the cue)
export function saveHifzTest(surah, results) {
  const cur = loadHifzTest();
  const old = cur.surahs[surah] || { tried: 0, knew: 0, weak: [] };
  const weak = new Set(old.weak);
  for (const r of results) { if (r.knew) weak.delete(r.ayah); else weak.add(r.ayah); }
  const next = { surahs: { ...cur.surahs, [surah]: {
    tried: old.tried + results.length,
    knew: old.knew + results.filter((r) => r.knew).length,
    weak: [...weak].sort((a, b) => a - b),
  } } };
  localStorage.setItem(KEY, JSON.stringify(next));
  return next;
}
// picks `count` distinct ayat to ask for, from..to inclusive (the cue is the ayah before; ayah 1 has none so start at 2)
export function pickAyat(from, to, count, weak = [], rand = Math.random) {
  const pool = [];
  for (let a = Math.max(2, from); a <= to; a++) pool.push(a);
  const w = pool.filter((a) => weak.includes(a));
  const rest = pool.filter((a) => !weak.includes(a));
  const shuffle = (arr) => { for (let i = arr.length - 1; i > 0; i--) { const j = Math.floor(rand() * (i + 1)); [arr[i], arr[j]] = [arr[j], arr[i]]; } return arr; };
  return [...shuffle(w), ...shuffle(rest)].slice(0, count);
}
