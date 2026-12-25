// Named lists for bookmarks ("Hifz", "For dua"). A bookmark points to its list with `collection`.
import { getBookmarks, setBookmarkCollection } from './bookmarks';

const KEY = 'nq_collections';
export const COLLECTION_MAX = 20;
export const NAME_MAX = 30;

const listeners = new Set();
let cache = null;

function save(list) {
  cache = list;
  localStorage.setItem(KEY, JSON.stringify(list));
  listeners.forEach((listener) => listener());
}

export function getCollections() {
  if (cache) return cache;
  try { cache = JSON.parse(localStorage.getItem(KEY)) || []; } catch { cache = []; }
  return cache;
}

export const subscribeCollections = (listener) => { listeners.add(listener); return () => listeners.delete(listener); };

// Returns the new list's id, or null when the name is empty or taken, or there are too many
export function addCollection(name) {
  const clean = name.trim().slice(0, NAME_MAX);
  const list = getCollections();
  if (!clean || list.length >= COLLECTION_MAX || list.some((c) => c.name.toLowerCase() === clean.toLowerCase())) return null;
  const id = `c${Date.now().toString(36)}${Math.random().toString(36).slice(2, 5)}`;
  save([...list, { id, name: clean }]);
  return id;
}

export function renameCollection(id, name) {
  const clean = name.trim().slice(0, NAME_MAX);
  const list = getCollections();
  if (!clean || list.some((c) => c.id !== id && c.name.toLowerCase() === clean.toLowerCase())) return false;
  save(list.map((c) => (c.id === id ? { ...c, name: clean } : c)));
  return true;
}

// The bookmarks stay; they just leave the list
export function removeCollection(id) {
  getBookmarks().filter((b) => b.collection === id).forEach((b) => setBookmarkCollection(b.surah, b.ayah, null));
  save(getCollections().filter((c) => c.id !== id));
}
