import { Share } from '@capacitor/share';
import { Filesystem, Directory, Encoding } from '@capacitor/filesystem';
import { isNative } from './platform';
import { isSyncKey, syncKeys } from './sync';

// A file with everything the reader has saved, to keep or to move to another phone
const APP = 'noorulquran-backup';
const MAX_KEYS = 400;
const MAX_VALUE = 200 * 1024;

export function buildBackup() {
  const items = {};
  for (const key of syncKeys()) items[key] = localStorage.getItem(key);
  return { app: APP, version: 1, exportedAt: new Date().toISOString(), items };
}

const fileName = () => `noorulquran-backup-${new Date().toLocaleDateString('en-CA')}.json`;

export async function exportBackup() {
  const text = JSON.stringify(buildBackup(), null, 2);
  const name = fileName();
  if (isNative) {
    const { uri } = await Filesystem.writeFile({ path: name, data: text, directory: Directory.Cache, encoding: Encoding.UTF8 });
    await Share.share({ title: name, files: [uri], dialogTitle: name });
    return 'shared';
  }
  const link = document.createElement('a');
  link.href = URL.createObjectURL(new Blob([text], { type: 'application/json' }));
  link.download = name;
  link.click();
  setTimeout(() => URL.revokeObjectURL(link.href), 4000);
  return 'saved';
}

// Checks a parsed file and returns the entries that may be restored
export function readBackup(parsed) {
  if (!parsed || parsed.app !== APP || parsed.version !== 1 || typeof parsed.items !== 'object' || Array.isArray(parsed.items)) {
    throw new Error('This is not a NoorulQuran backup file.');
  }
  const entries = Object.entries(parsed.items);
  if (entries.length > MAX_KEYS) throw new Error('This backup file is too large.');
  return entries.filter(([key, value]) => isSyncKey(key) && typeof value === 'string' && value.length <= MAX_VALUE);
}

export async function importBackup(file) {
  if (file.size > 3 * 1024 * 1024) throw new Error('This backup file is too large.');
  let parsed;
  try { parsed = JSON.parse(await file.text()); } catch { throw new Error('This is not a NoorulQuran backup file.'); }
  const entries = readBackup(parsed);
  // a value must be valid JSON where the app expects it, or the page using it would break
  for (const [key, value] of entries) {
    if (key === 'nq_lang' || key === 'nq_tafsir' || key === 'nq_reciter' || key === 'nq_reader_trans' || key === 'nq_reader_font') continue;
    try { JSON.parse(value); } catch { throw new Error('This backup file is damaged.'); }
  }
  for (const [key, value] of entries) localStorage.setItem(key, value);
  return entries.length;
}
