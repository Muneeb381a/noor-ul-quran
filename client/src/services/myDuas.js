// Personal dua journal: [{id, title, text, createdAt, answered}] in nq_myduas
const KEY = 'nq_myduas';
export const MAX_DUAS = 200;
export const MAX_TEXT = 1000;
export function loadMyDuas() {
  try {
    const v = JSON.parse(localStorage.getItem(KEY));
    return Array.isArray(v) ? v.filter((d) => d && d.id && typeof d.text === 'string') : [];
  } catch { return []; }
}
function save(list) { localStorage.setItem(KEY, JSON.stringify(list)); return list; }
export function addMyDua(title, text, now = Date.now()) {
  const cleanText = String(text || '').trim().slice(0, MAX_TEXT);
  if (!cleanText) return loadMyDuas();
  const list = loadMyDuas();
  if (list.length >= MAX_DUAS) return list;
  const dua = { id: `${now.toString(36)}${Math.random().toString(36).slice(2, 6)}`, title: String(title || '').trim().slice(0, 80), text: cleanText, createdAt: now, answered: false };
  return save([dua, ...list]);
}
export function toggleAnswered(id) {
  return save(loadMyDuas().map((d) => (d.id === id ? { ...d, answered: !d.answered } : d)));
}
export function removeMyDua(id) { return save(loadMyDuas().filter((d) => d.id !== id)); }
