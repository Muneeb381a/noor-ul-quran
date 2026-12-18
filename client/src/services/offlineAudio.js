import { Filesystem, Directory } from '@capacitor/filesystem';
import { Capacitor } from '@capacitor/core';
import { isNative } from './platform';
import { AYAH_COUNTS } from '../data/surahs';
import { getReciter } from '../data/reciters';

// Recitations saved on the phone so they play without internet. Only in the Android app: the audio host does not allow
// the website to read its files. What is saved is remembered per reciter in this device's storage (not synced).
const KEY = 'nq_offline';
const DIR = 'quran-audio';
const REMOTE = 'https://cdn.islamic.network/quran/audio';
export const OFFLINE_AVAILABLE = isNative;

const listeners = new Set();
let cache = null;
let baseUri = null;

export function getOffline() {
  if (cache) return cache;
  try {
    const v = JSON.parse(localStorage.getItem(KEY));
    cache = v && typeof v === 'object' && !Array.isArray(v) ? v : {};
  } catch { cache = {}; }
  return cache;
}
const setOffline = (next) => {
  cache = next;
  localStorage.setItem(KEY, JSON.stringify(next));
  listeners.forEach((l) => l());
};
export const subscribeOffline = (listener) => { listeners.add(listener); return () => listeners.delete(listener); };
export const savedSurahs = (reciterId = getReciter().id) => getOffline()[reciterId] || [];

// first global ayah number of a surah, and the surah a global ayah number belongs to
export const firstAyah = (surah) => AYAH_COUNTS.slice(0, surah - 1).reduce((a, b) => a + b, 0) + 1;
export function surahOfAyah(n) {
  let left = n;
  for (let i = 0; i < AYAH_COUNTS.length; i++) {
    if (left <= AYAH_COUNTS[i]) return i + 1;
    left -= AYAH_COUNTS[i];
  }
  return 114;
}
// Rough size: about 0.1 MB for each ayah at 128 kbps
export const approxMB = (surah, reciter = getReciter()) => Math.max(1, Math.round(AYAH_COUNTS[surah - 1] * 0.1 * (reciter.bitrate / 128)));

export const remoteUrl = (ayahNum, reciter = getReciter()) => `${REMOTE}/${reciter.bitrate}/${reciter.id}/${ayahNum}.mp3`;

// Where the saved files live, so a saved ayah can be played straight from storage
if (isNative) {
  Filesystem.getUri({ path: DIR, directory: Directory.Data }).then((r) => { baseUri = r.uri; }).catch(() => {});
}
export function localUrl(ayahNum, reciter = getReciter()) {
  if (!isNative || !baseUri) return null;
  if (!savedSurahs(reciter.id).includes(surahOfAyah(ayahNum))) return null;
  return Capacitor.convertFileSrc(`${baseUri}/${reciter.id}/${ayahNum}.mp3`);
}

const exists = (path) => Filesystem.stat({ path, directory: Directory.Data }).then(() => true, () => false);

// Saves every ayah of a surah. onProgress(done, total); cancel with `control.cancelled = true`.
export async function downloadSurah(surah, { reciter = getReciter(), onProgress, control = {} } = {}) {
  if (!isNative) throw new Error('offline audio needs the app');
  const first = firstAyah(surah);
  const total = AYAH_COUNTS[surah - 1];
  const nums = Array.from({ length: total }, (_, i) => first + i);
  let done = 0, failed = null, cursor = 0;
  const worker = async () => {
    while (cursor < nums.length && !failed && !control.cancelled) {
      const n = nums[cursor++];
      const path = `${DIR}/${reciter.id}/${n}.mp3`;
      let okay = await exists(path);
      for (let attempt = 0; !okay && attempt < 3 && !control.cancelled; attempt++) {
        try {
          await Filesystem.downloadFile({ url: remoteUrl(n, reciter), path, directory: Directory.Data, recursive: true });
          okay = true;
        } catch { /* try again */ }
      }
      if (!okay && !control.cancelled) { failed = new Error(`ayah ${n} could not be saved`); break; }
      done++;
      onProgress?.(done, total);
    }
  };
  await Promise.all([worker(), worker(), worker()]);
  if (failed) throw failed;
  if (control.cancelled) return false;
  const cur = getOffline();
  setOffline({ ...cur, [reciter.id]: [...new Set([...(cur[reciter.id] || []), surah])].sort((a, b) => a - b) });
  return true;
}

export async function deleteSurah(surah, reciter = getReciter()) {
  const first = firstAyah(surah);
  const total = AYAH_COUNTS[surah - 1];
  const cur = getOffline();
  // forget it first, so nothing tries to play a file that is going away
  setOffline({ ...cur, [reciter.id]: (cur[reciter.id] || []).filter((s) => s !== surah) });
  for (let i = 0; i < total; i++) {
    await Filesystem.deleteFile({ path: `${DIR}/${reciter.id}/${first + i}.mp3`, directory: Directory.Data }).catch(() => {});
  }
}

export async function deleteAll() {
  setOffline({});
  await Filesystem.rmdir({ path: DIR, directory: Directory.Data, recursive: true }).catch(() => {});
}
