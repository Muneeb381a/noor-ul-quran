import { registerPlugin } from '@capacitor/core';
import axios from 'axios';
import i18n from 'i18next';
import { isNative } from './platform';
import { getPrayerSettings, subscribePrayer, timesFor, PRAYERS } from './prayer';
import { refOfDay } from '../data/ayahOfDay';
import { QUOTES } from '../data/verses';
import { SURAH_NAMES } from '../data/surahs';
import { stripBismillah } from '../utils/quranHelpers';

// Tells the Android home screen widget what to show: the coming prayer times and the ayah of the day.
// The widget works out for itself which prayer is next, so it stays right between updates.
const Widget = registerPlugin('WidgetBridge');
const AYAH_KEY = 'nq_widget_ayah';
const DAY = 86400000;

export function upcomingTimes(settings, now = new Date(), days = 7) {
  if (!settings.place) return [];
  const out = [];
  for (let d = 0; d < days; d++) {
    const times = timesFor(settings, new Date(now.getTime() + d * DAY));
    for (const p of PRAYERS) {
      if (p.notPrayer) continue;
      const at = times[p.id].getTime();
      if (at > now.getTime()) out.push({ id: p.id, label: i18n.t(p.label), at });
    }
  }
  return out;
}

const today = () => new Date().toDateString();
function savedAyah() {
  try { const v = JSON.parse(localStorage.getItem(AYAH_KEY)); return v && v.day === today() ? v : null; } catch { return null; }
}
async function fetchAyah() {
  const ref = refOfDay();
  const [surah, ayah] = ref.split(':').map(Number);
  const r = await axios.get(`https://api.alquran.cloud/v1/ayah/${ref}/quran-uthmani`, { timeout: 8000 });
  const text = ayah === 1 ? stripBismillah(r.data.data.text, surah) : r.data.data.text;
  const v = { day: today(), text, ref: `${SURAH_NAMES[surah - 1]} ${surah}:${ayah}` };
  localStorage.setItem(AYAH_KEY, JSON.stringify(v));
  return v;
}

let pushing = false;
export async function pushWidget() {
  if (!isNative || pushing) return;
  pushing = true;
  try {
    const settings = getPrayerSettings();
    let ayah = savedAyah();
    const send = () => Widget.update({
      times: upcomingTimes(settings),
      title: i18n.t('Next prayer'),
      leftTemplate: i18n.t('in {{h}}h {{m}}m', { h: '@H@', m: '@M@' }).replace('@H@', '{{h}}').replace('@M@', '{{m}}'),
      openApp: i18n.t('Open the app'),
      ayah: ayah ? ayah.text : QUOTES.recite.arabic,
      ref: ayah ? ayah.ref : QUOTES.recite.ref,
    });
    await send();
    if (!ayah) {
      try { ayah = await fetchAyah(); await send(); } catch { /* the saved verse stays on the widget */ }
    }
  } catch { /* the widget is optional */ } finally { pushing = false; }
}

if (isNative) {
  pushWidget();
  subscribePrayer(pushWidget);
  i18n.on('languageChanged', pushWidget);
  document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') pushWidget(); });
}
