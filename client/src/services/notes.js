// Notes the reader writes under any ayah, kept on the device and shared by sync.
// Each note keeps a short copy of the ayah so the list can show it without a connection.
const KEY = 'nq_notes';
const MIGRATED = 'nq_notes_migrated';
export const NOTE_MAX = 1000;

const listeners = new Set();
let cache = null;

function save(list) {
  cache = list;
  localStorage.setItem(KEY, JSON.stringify(list));
  listeners.forEach((listener) => listener());
}

// Notes that used to live inside a bookmark move here, once
function migrate(list) {
  if (localStorage.getItem(MIGRATED)) return list;
  localStorage.setItem(MIGRATED, '1');
  let bookmarks = [];
  try { bookmarks = JSON.parse(localStorage.getItem('nq_bookmarks')) || []; } catch { /* nothing saved */ }
  const moved = bookmarks.filter((b) => b.note && !list.some((n) => n.surah === b.surah && n.ayah === b.ayah));
  if (!moved.length) return list;
  const merged = [...moved.map((b) => ({ surah: b.surah, ayah: b.ayah, text: b.note, ayahText: (b.text || '').slice(0, 300), at: b.savedAt || Date.now() })), ...list];
  localStorage.setItem(KEY, JSON.stringify(merged));
  localStorage.setItem('nq_bookmarks', JSON.stringify(bookmarks.map(({ note, ...rest }) => { void note; return rest; })));
  return merged;
}

export function getNotes() {
  if (cache) return cache;
  let list = [];
  try { list = JSON.parse(localStorage.getItem(KEY)) || []; } catch { /* start empty */ }
  cache = migrate(list);
  return cache;
}

export const subscribeNotes = (listener) => { listeners.add(listener); return () => listeners.delete(listener); };
export const findNote = (list, surah, ayah) => list.find((n) => n.surah === surah && n.ayah === ayah);

// An empty text removes the note
export function saveNote(surah, ayah, text, ayahText = '') {
  const rest = getNotes().filter((n) => n.surah !== surah || n.ayah !== ayah);
  const clean = text.trim().slice(0, NOTE_MAX);
  if (!clean) { save(rest); return; }
  const old = findNote(getNotes(), surah, ayah);
  save([{ surah, ayah, text: clean, ayahText: (ayahText || old?.ayahText || '').slice(0, 300), at: Date.now() }, ...rest]);
}
