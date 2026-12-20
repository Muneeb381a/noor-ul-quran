// Saves the whole Quran text (Arabic, English, Urdu) for reading without a connection.
// Entries are stored under the same URLs the reader requests, so the service worker serves them.
const BASE = 'https://api.alquran.cloud/v1';
export const QURAN_CACHE = 'nq-quran';
const FLAG = 'nq_offline_quran2'; // 2: the reader moved to the Tanzil text, so older saved copies need a fresh download
const EDITIONS = [
  { edition: 'quran-uthmani', suffix: '/quran-uthmani' }, // the Tanzil text the reader asks for
  { edition: 'en.sahih', suffix: '/en.sahih' },
  { edition: 'ur.jalandhry', suffix: '/ur.jalandhry' },
];

// Android's WebView runs the same service worker as the browser
export const offlineSupported = () => 'caches' in window && 'serviceWorker' in navigator;
export const isQuranSaved = () => localStorage.getItem(FLAG) === '1';

const json = (data) => new Response(JSON.stringify({ code: 200, status: 'OK', data }), { headers: { 'Content-Type': 'application/json' } });

export async function saveQuran(onProgress) {
  const cache = await caches.open(QURAN_CACHE);
  const total = EDITIONS.length + 1;

  const list = await fetch(`${BASE}/surah`);
  if (!list.ok) throw new Error('download failed');
  await cache.put(`${BASE}/surah`, list);
  onProgress(1 / total);

  for (const [i, { edition, suffix }] of EDITIONS.entries()) {
    const response = await fetch(`${BASE}/quran/${edition}`);
    if (!response.ok) throw new Error('download failed');
    const { data } = await response.json();
    await Promise.all(data.surahs.map((surah) => cache.put(
      `${BASE}/surah/${surah.number}${suffix}`,
      json({ ...surah, numberOfAyahs: surah.ayahs.length, edition: data.edition }),
    )));
    onProgress((i + 2) / total);
  }
  localStorage.setItem(FLAG, '1');
}
