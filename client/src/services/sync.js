import api from './api';

// Keeps a signed-in reader's saved items and settings the same on every device.
// Each key carries the time of its last change; between two copies the newer one wins.
const KEYS = new Set([
  'nq_bookmarks', 'nq_notes', 'nq_collections', 'nq_tasbeeh', 'nq_tasbeeh_custom', 'nq_tasbeeh_days', 'nq_khatam', 'nq_azkaar',
  'nq_challenges', 'nq_ramadan', 'nq_stories', 'nq_names', 'nq_qaza', 'nq_quiz', 'nq_hifztest', 'nq_hifzrev', 'nq_kids', 'nq_myduas', 'nq_seerah', 'nq_guides', 'nq_bedtime', 'nq_salah', 'nq_madhab', 'nq_hadith_saved', 'nq_tafsir', 'nq_reciter', 'nq_reader_trans', 'nq_reader_font',
  'nq_reader_prefs', 'nq_hijri_offset', 'nq_last', 'nq_prayer', 'nq_lang',
]);
export const isSyncKey = (key) => KEYS.has(key) || /^quran_progress_\d{1,3}$/.test(key);
export const syncKeys = () => Object.keys(localStorage).filter(isSyncKey);

const META = 'nq_sync_meta'; // key -> time of the last local change
const PUSHED = 'nq_sync_pushed'; // key -> time already sent
const USER = 'nq_sync_user';
const LAST = 'nq_sync_last';
const PUSH_DELAY = 15000;
const MAX_VALUE = 90 * 1024;

const storage = window.localStorage;
const nativeSet = Storage.prototype.setItem;
const nativeRemove = Storage.prototype.removeItem;
const readJson = (key, fallback) => { try { return JSON.parse(storage.getItem(key)) ?? fallback; } catch { return fallback; } };
const writeJson = (key, value) => nativeSet.call(storage, key, JSON.stringify(value));

let applying = false;
let started = false;
let timer = null;
let status = { state: 'off', lastAt: Number(storage.getItem(LAST)) || null };
const listeners = new Set();
const setStatus = (changes) => { status = { ...status, ...changes }; listeners.forEach((l) => l()); };
export const getSyncStatus = () => status;
export const subscribeSync = (listener) => { listeners.add(listener); return () => listeners.delete(listener); };

// Device-only parts of a value stay out of the cloud: the place and the reminder switch
const outgoing = (key, raw) => {
  if (key !== 'nq_prayer') return raw;
  try { const { place, notify, ...rest } = JSON.parse(raw); void place; void notify; return JSON.stringify(rest); } catch { return raw; }
};
const incoming = (key, remoteRaw, localRaw) => {
  if (key !== 'nq_prayer') return remoteRaw;
  try {
    const local = JSON.parse(localRaw || '{}');
    return JSON.stringify({ ...JSON.parse(remoteRaw), place: local.place ?? null, notify: !!local.notify });
  } catch { return remoteRaw; }
};

// Lists that are joined, not replaced, when a device meets the cloud for the first time
const UNION = {
  nq_bookmarks: (b) => `${b.surah}:${b.ayah}`,
  nq_notes: (n) => `${n.surah}:${n.ayah}`,
  nq_hifzrev: (p) => `${p.surah}:${p.from}-${p.to}`,
  nq_collections: (c) => c.id,
  nq_hadith_saved: (s) => `${s.book}:${s.n}`,
  nq_tasbeeh_custom: (d) => d.id,
};
function union(key, localRaw, remoteRaw) {
  try {
    const seen = new Set();
    const merged = [...JSON.parse(localRaw), ...JSON.parse(remoteRaw)].filter((item) => {
      const id = UNION[key](item);
      return seen.has(id) ? false : seen.add(id);
    });
    return JSON.stringify(merged);
  } catch { return remoteRaw; }
}

const touch = (key) => {
  writeJson(META, { ...readJson(META, {}), [key]: Date.now() });
  schedulePush();
};

// Every write to a synced key from anywhere in the app is noted with its time
Storage.prototype.setItem = function setItem(key, value) {
  nativeSet.call(this, key, value);
  if (this === storage && !applying && isSyncKey(key)) touch(key);
};
Storage.prototype.removeItem = function removeItem(key) {
  nativeRemove.call(this, key);
  if (this === storage && !applying && isSyncKey(key)) touch(key);
};

function apply(fn) {
  applying = true;
  try { fn(); } finally { applying = false; }
}

function schedulePush() {
  if (!started) return;
  clearTimeout(timer);
  timer = setTimeout(() => sync({ quiet: true }), PUSH_DELAY);
}

// What the cloud has: newer items replace the local ones. Returns true if something changed here.
function applyRemote(remote, first) {
  const meta = readJson(META, {});
  const pushed = readJson(PUSHED, {});
  let changed = false;
  apply(() => {
    for (const [key, item] of Object.entries(remote)) {
      if (!isSyncKey(key)) continue;
      const localRaw = storage.getItem(key);
      if (first && localRaw !== null && item.v !== null && UNION[key]) {
        // a device that already holds data: keep both sides' entries and send the result back
        const joined = union(key, localRaw, item.v);
        if (joined !== localRaw) { nativeSet.call(storage, key, joined); changed = true; }
        meta[key] = Date.now();
        continue;
      }
      if (item.at <= (meta[key] || 0)) continue;
      if (item.v === null) {
        if (localRaw !== null) { nativeRemove.call(storage, key); changed = true; }
      } else {
        const next = incoming(key, item.v, localRaw);
        if (next !== localRaw) { nativeSet.call(storage, key, next); changed = true; }
      }
      meta[key] = item.at;
      pushed[key] = item.at;
    }
  });
  writeJson(META, meta);
  writeJson(PUSHED, pushed);
  return changed;
}

async function push() {
  const meta = readJson(META, {});
  const pushed = readJson(PUSHED, {});
  const items = {};
  for (const [key, at] of Object.entries(meta)) {
    if (!isSyncKey(key) || at <= (pushed[key] || 0)) continue;
    const raw = storage.getItem(key);
    const value = raw === null ? null : outgoing(key, raw);
    if (value !== null && value.length > MAX_VALUE) continue; // too big to share; stays on this device
    items[key] = { v: value, at };
  }
  if (!Object.keys(items).length) return null;
  const { data } = await api.put('/sync', { items });
  const done = readJson(PUSHED, {});
  for (const [key, item] of Object.entries(items)) done[key] = item.at;
  writeJson(PUSHED, done);
  return data.data;
}

// Data from before syncing existed has no time. If the cloud has no copy of it, it counts as changed
// now and is sent; if the cloud has one, the cloud's copy is the newer one (lists are joined instead).
function stampOldData(remote) {
  const meta = readJson(META, {});
  const now = Date.now();
  for (const key of syncKeys()) if (!meta[key] && !(remote[key] && remote[key].v !== null)) meta[key] = now;
  writeJson(META, meta);
}

function wipeLocal() {
  apply(() => { for (const key of syncKeys()) nativeRemove.call(storage, key); });
  for (const key of [META, PUSHED]) nativeRemove.call(storage, key);
}

function reloadOnce() {
  const last = Number(sessionStorage.getItem('nq_sync_reload')) || 0;
  if (Date.now() - last < 20000) return;
  sessionStorage.setItem('nq_sync_reload', String(Date.now()));
  window.location.reload();
}

let running = null;
let again = false; // something changed while a sync was running
let userId = null;

export function sync({ quiet = false } = {}) {
  if (!started || !storage.getItem('nq_token')) return Promise.resolve();
  if (running) { again = true; return running; }
  running = (async () => {
    if (!quiet) setStatus({ state: 'syncing', error: null });
    try {
      const known = storage.getItem(USER);
      const first = known === null;
      // someone else's data on this device must not flow into this account
      if (known !== null && known !== String(userId)) wipeLocal();
      nativeSet.call(storage, USER, String(userId));
      const { data } = await api.get('/sync');
      const remote = data.data || {};
      if (first) stampOldData(remote);
      const changed = applyRemote(remote, first);
      await push();
      const lastAt = Date.now();
      nativeSet.call(storage, LAST, String(lastAt));
      setStatus({ state: 'idle', lastAt, error: null });
      if (changed) reloadOnce();
    } catch (err) {
      setStatus({ state: 'error', error: err.response?.data?.error || err.message });
    } finally {
      running = null;
    }
  })();
  // a change made during the run is sent by one more run
  return running.then(() => { if (again) { again = false; return sync({ quiet: true }); } });
}

const onVisible = () => { if (document.visibilityState === 'visible') sync({ quiet: true }); else if (timer) { clearTimeout(timer); sync({ quiet: true }); } };

export function startSync(id) {
  userId = id;
  if (started) return;
  started = true;
  document.addEventListener('visibilitychange', onVisible);
  window.addEventListener('online', onVisible);
  sync();
}

export function stopSync() {
  started = false;
  clearTimeout(timer);
  document.removeEventListener('visibilitychange', onVisible);
  window.removeEventListener('online', onVisible);
  setStatus({ state: 'off' });
}

// Throws away the cloud copy and sends this device's data in its place
export async function replaceCloudCopy() {
  await api.delete('/sync');
  writeJson(PUSHED, {});
  const meta = readJson(META, {});
  const now = Date.now();
  for (const key of syncKeys()) meta[key] = now;
  writeJson(META, meta);
  await sync();
}
