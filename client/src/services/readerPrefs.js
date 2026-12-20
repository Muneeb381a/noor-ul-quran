// How the Quran is shown: Arabic size, line spacing and which translation. Kept on the device and shared by sync.
const FONT_KEY = 'nq_reader_font'; // Arabic size in px (an older setting, kept so nothing is lost)
const PREFS_KEY = 'nq_reader_prefs';

export const SIZE_RANGE = { min: 22, max: 52, step: 2 };
export const LINE_HEIGHTS = { compact: 2, normal: 2.5, relaxed: 3.1 };
export const DEFAULTS = { size: 36, lineHeight: 'normal', lang: 'both', transSize: 'm', tajweed: false };

const listeners = new Set();
let cache = null;

function read() {
  let stored = {};
  try { stored = JSON.parse(localStorage.getItem(PREFS_KEY)) || {}; } catch { /* use the defaults */ }
  const size = Number(localStorage.getItem(FONT_KEY)) || DEFAULTS.size;
  const prefs = { ...DEFAULTS, ...stored, size: Math.min(SIZE_RANGE.max, Math.max(SIZE_RANGE.min, size)) };
  if (!(prefs.lineHeight in LINE_HEIGHTS)) prefs.lineHeight = DEFAULTS.lineHeight;
  if (!['both', 'en', 'ur'].includes(prefs.lang)) prefs.lang = DEFAULTS.lang;
  if (!['m', 'l', 'xl'].includes(prefs.transSize)) prefs.transSize = DEFAULTS.transSize;
  prefs.tajweed = prefs.tajweed === true;
  return prefs;
}

export const getReaderPrefs = () => (cache ||= read());
export const subscribeReaderPrefs = (listener) => { listeners.add(listener); return () => listeners.delete(listener); };

export function saveReaderPrefs(changes) {
  cache = { ...getReaderPrefs(), ...changes };
  const { size, ...rest } = cache;
  localStorage.setItem(FONT_KEY, String(size));
  localStorage.setItem(PREFS_KEY, JSON.stringify(rest));
  listeners.forEach((listener) => listener());
}

export const resetReaderPrefs = () => saveReaderPrefs({ ...DEFAULTS });
