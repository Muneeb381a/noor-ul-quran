import axios from 'axios';
import i18n from 'i18next';
import { timesFor } from './prayer';
import { refOfDay } from '../data/ayahOfDay';
import { SURAH_NAMES } from '../data/surahs';
import { stripBismillah } from '../utils/quranHelpers';

// An ayah sent a little after the Fajr prayer reminder. The reminders are queued ahead of time, so the text of the coming
// days' ayat is fetched and kept on the device first; a day whose text is missing still gets a reminder with the reference.
const KEY = 'nq_morning_ayah';
const AFTER_FAJR = 10 * 60 * 1000;
const DAY = 86400000;

export const morningAyahOn = (settings) => settings.fajrAyah !== false;

export function loadTexts() {
  try { const v = JSON.parse(localStorage.getItem(KEY)); return v && typeof v === 'object' ? v : {}; } catch { return {}; }
}
const refsFor = (now, days) => [...new Set(Array.from({ length: days }, (_, d) => refOfDay(new Date(now.getTime() + d * DAY))))];

// How many of the coming days still have no saved text
export const missingCount = (now = new Date(), days = 30) => { const saved = loadTexts(); return refsFor(now, days).filter((r) => !saved[r]).length; };

// Fetches the text of any ayah in the next `days` days that is not saved yet, and forgets the old ones
export async function ensureAyahTexts(now = new Date(), days = 30) {
  const refs = refsFor(now, days);
  const saved = loadTexts();
  const texts = Object.fromEntries(refs.filter((r) => saved[r]).map((r) => [r, saved[r]]));
  const missing = refs.filter((r) => !texts[r]);
  let at = 0;
  const deadline = Date.now() + 25000; // a slow connection must not hold up the reminders
  const worker = async () => {
    while (at < missing.length && Date.now() < deadline) {
      const ref = missing[at++];
      // the service answers 429 when asked too fast: wait a little and ask again
      for (let attempt = 1; attempt <= 4 && !texts[ref] && Date.now() < deadline; attempt++) {
        try {
          const res = await axios.get(`https://api.alquran.cloud/v1/ayah/${ref}/editions/quran-uthmani,en.sahih,ur.jalandhry`, { timeout: 8000 });
          const [ar, en, ur] = res.data.data;
          const surah = Number(ref.split(':')[0]);
          texts[ref] = { ar: Number(ref.split(':')[1]) === 1 ? stripBismillah(ar.text, surah) : ar.text, en: en.text, ur: ur.text };
        } catch (err) {
          const status = err.response?.status;
          if (status !== 429 && !(status >= 500)) break; // offline or not found: retrying will not help
          await new Promise((r) => setTimeout(r, 700 * attempt));
        }
      }
    }
  };
  await Promise.all([worker(), worker()]);
  localStorage.setItem(KEY, JSON.stringify(texts));
  return texts;
}

const short = (text, max = 120) => (text.length > max ? `${text.slice(0, max).trimEnd()}…` : text);

// The ayah reminders for the coming days: {id, at, title, body, largeBody, summaryText, url}
export function morningAyahs(settings, now = new Date(), days = 30, texts = loadTexts()) {
  if (!settings.place || !morningAyahOn(settings)) return [];
  const urdu = i18n.language === 'ur';
  const out = [];
  for (let day = 0; day < days; day++) {
    const date = new Date(now.getTime() + day * DAY);
    const at = new Date(timesFor(settings, date).fajr.getTime() + AFTER_FAJR);
    if (at <= now) continue;
    const ref = refOfDay(date);
    const [surah, ayah] = ref.split(':').map(Number);
    const name = `${SURAH_NAMES[surah - 1]} ${surah}:${ayah}`;
    const text = texts[ref];
    const meaning = text ? (urdu ? text.ur : text.en) : null;
    out.push({
      id: 6000 + day,
      at,
      title: i18n.t('Ayah of the morning'),
      body: meaning ? short(meaning) : `${name}. ${i18n.t('Open the app to read it.')}`,
      largeBody: text ? `${text.ar}\n\n${meaning}` : undefined,
      summaryText: name,
      url: `/quran/${surah}?ayah=${ayah}`,
    });
  }
  return out;
}
