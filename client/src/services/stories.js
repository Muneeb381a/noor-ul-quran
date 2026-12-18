// Quiz results for the children's stories: {id: {best, total}}
const KEY = 'nq_stories';
export function loadStories() {
  try { return JSON.parse(localStorage.getItem(KEY)) || {}; } catch { return {}; }
}
export function saveResult(id, score, total) {
  const all = loadStories();
  const best = Math.max(all[id]?.best || 0, score);
  const next = { ...all, [id]: { best, total } };
  localStorage.setItem(KEY, JSON.stringify(next));
  return next;
}
export const stars = (entry) => (entry ? entry.best : 0);
