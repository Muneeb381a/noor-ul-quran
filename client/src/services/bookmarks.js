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

// Puts a bookmark in a named list, or takes it out of one (id = null)
export function setBookmarkCollection(surah, ayah, id) {
  cache = getBookmarks().map((b) => {
    if (b.surah !== surah || b.ayah !== ayah) return b;
    const { collection, ...rest } = b;
    void collection;
    return id ? { ...rest, collection: id } : rest;
  });
  localStorage.setItem(KEY, JSON.stringify(cache));
  listeners.forEach((listener) => listener());
}
