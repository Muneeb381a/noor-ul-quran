// Azan audio. The files are not part of the code: scripts/install-azan.js adds them with their licence credit.
const listeners = new Set();
let state = { info: null, playing: null };
let audio = null;
let loading = null;

const set = (changes) => { state = { ...state, ...changes }; listeners.forEach((listener) => listener()); };
export const getAzanState = () => state;
export const subscribeAzan = (listener) => { listeners.add(listener); return () => listeners.delete(listener); };

// { azan, fajr, credit }: file names, or null when nothing is installed
export function loadAzanInfo() {
  loading ||= fetch('/azan/azan.json')
    .then((r) => (r.ok ? r.json() : {}))
    .catch(() => ({}))
    .then((json) => {
      const info = { azan: json?.azan || null, fajr: json?.fajr || null, credit: json?.credit || null };
      set({ info });
      return info;
    });
  return loading;
}

export function stopAzan() {
  if (audio) { audio.pause(); audio.onended = null; audio = null; }
  if (state.playing) set({ playing: null });
}

// kind: 'azan' or 'fajr'. Resolves to false when there is no file or the browser refuses to play.
export async function playAzan(kind = 'azan') {
  const info = state.info || (await loadAzanInfo());
  const file = (kind === 'fajr' && info.fajr) || info.azan;
  if (!file) return false;
  stopAzan();
  audio = new Audio(`/azan/${file}`);
  audio.onended = stopAzan;
  set({ playing: kind });
  try {
    await audio.play();
    return true;
  } catch {
    stopAzan();
    return false;
  }
}

export const azanOn = (settings, id) => settings.azan?.[id] !== false;

// Android channels keep their sound for good, so each sound gets its own channel
export const AZAN_CHANNELS = { azan: 'prayer-azan', fajr: 'prayer-azan-fajr' };
export const rawName = (file) => file.replace(/^azan-fajr/, 'azan_fajr');

loadAzanInfo();
