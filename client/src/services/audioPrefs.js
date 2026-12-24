// How the Quran audio is played: speed, and for practice the repeats and the pause between ayat.
// Kept on this device only.
const KEY = 'nq_audio_prefs';

export const RATES = [0.75, 1, 1.25, 1.5];
export const REPEATS = [1, 2, 3, 5, 10, 0]; // 0 means without end
export const GAPS = [0, 1, 2, 4]; // seconds of silence after an ayah, to repeat it yourself
export const DEFAULTS = { rate: 1, each: 1, rounds: 1, gap: 0 };

const listeners = new Set();
let cache = null;

function read() {
  let stored = {};
  try { stored = JSON.parse(localStorage.getItem(KEY)) || {}; } catch { /* use the defaults */ }
  const prefs = { ...DEFAULTS, ...stored };
  if (!RATES.includes(prefs.rate)) prefs.rate = DEFAULTS.rate;
  if (!REPEATS.includes(prefs.each)) prefs.each = DEFAULTS.each;
  if (!REPEATS.includes(prefs.rounds)) prefs.rounds = DEFAULTS.rounds;
  if (!GAPS.includes(prefs.gap)) prefs.gap = DEFAULTS.gap;
  return prefs;
}

export const getAudioPrefs = () => (cache ||= read());
export const subscribeAudioPrefs = (listener) => { listeners.add(listener); return () => listeners.delete(listener); };

export function saveAudioPrefs(changes) {
  cache = { ...getAudioPrefs(), ...changes };
  localStorage.setItem(KEY, JSON.stringify(cache));
  listeners.forEach((listener) => listener());
}
