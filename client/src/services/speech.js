// Reads text aloud with the phone's own voices. Urdu voices exist only on some phones.
const synth = typeof window !== 'undefined' ? window.speechSynthesis : null;
export const speechSupported = () => !!synth && typeof SpeechSynthesisUtterance !== 'undefined';

const LANGS = { en: ['en-US', 'en-GB', 'en'], ur: ['ur-PK', 'ur-IN', 'ur'] };

export function pickVoice(lang) {
  if (!synth) return null;
  const voices = synth.getVoices();
  for (const code of LANGS[lang]) {
    const found = voices.find((v) => v.lang.replace('_', '-').toLowerCase().startsWith(code.toLowerCase()));
    if (found) return found;
  }
  return null;
}

// Voices load late on some browsers; resolves once the list is available (or after a moment)
export function voicesReady() {
  if (!synth) return Promise.resolve();
  if (synth.getVoices().length) return Promise.resolve();
  return new Promise((resolve) => {
    const done = () => { synth.removeEventListener('voiceschanged', done); resolve(); };
    synth.addEventListener('voiceschanged', done);
    setTimeout(done, 1500);
  });
}

let token = 0;
// Reads the paragraphs one after another. onPart(i) says which one is playing; onEnd() when finished or stopped.
export async function speakAll(paragraphs, lang, { from = 0, onPart, onEnd } = {}) {
  if (!speechSupported()) return false;
  stopSpeaking();
  await voicesReady();
  const mine = ++token;
  const voice = pickVoice(lang);
  const next = (i) => {
    if (mine !== token) return;
    if (i >= paragraphs.length) { onEnd?.(); return; }
    onPart?.(i);
    const u = new SpeechSynthesisUtterance(paragraphs[i]);
    u.lang = voice ? voice.lang : LANGS[lang][0];
    if (voice) u.voice = voice;
    u.rate = 0.9;
    u.onend = () => next(i + 1);
    u.onerror = () => { if (mine === token) onEnd?.(); };
    synth.speak(u);
  };
  next(from);
  return true;
}

export function stopSpeaking() {
  token++;
  synth?.cancel();
}
