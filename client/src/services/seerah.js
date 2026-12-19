// Seerah events marked as read: {read: [id,...]} in nq_seerah
const KEY = 'nq_seerah';
export function loadSeerah() {
  try { const v = JSON.parse(localStorage.getItem(KEY)); return { read: Array.isArray(v?.read) ? v.read.filter((x) => typeof x === 'string') : [] }; }
  catch { return { read: [] }; }
}
export function toggleRead(id) {
  const cur = loadSeerah();
  const read = cur.read.includes(id) ? cur.read.filter((x) => x !== id) : [...cur.read, id];
  localStorage.setItem(KEY, JSON.stringify({ read }));
  return { read };
}
