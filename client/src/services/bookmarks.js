// Bookmarked ayat, kept on the device
const KEY = 'nq_bookmarks';
const listeners = new Set();
let cache = null;

export function getBookmarks() {
  if (cache) return cache;
  try {
    cache = JSON.parse(localStorage.getItem(KEY)) || [];
  } catch {
    cache = [];
  }
  return cache;
}

export function subscribeBookmarks(listener) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

export const isBookmarked = (list, surah, ayah) => list.some((b) => b.surah === surah && b.ayah === ayah);

export function toggleBookmark(entry) {
  const list = getBookmarks();
  cache = isBookmarked(list, entry.surah, entry.ayah)
    ? list.filter((b) => b.surah !== entry.surah || b.ayah !== entry.ayah)
    : [{ ...entry, savedAt: Date.now() }, ...list];
  localStorage.setItem(KEY, JSON.stringify(cache));
  listeners.forEach((listener) => listener());
}

// A short note the reader keeps with a saved ayah
export function setBookmarkNote(surah, ayah, note) {
  cache = getBookmarks().map((b) => (b.surah === surah && b.ayah === ayah ? { ...b, note: note.slice(0, 500) } : b));
  localStorage.setItem(KEY, JSON.stringify(cache));
  listeners.forEach((listener) => listener());
}
