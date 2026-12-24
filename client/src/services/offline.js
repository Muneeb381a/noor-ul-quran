// Saves the whole Quran text (Arabic, English, Urdu) for reading without a connection.
// Entries are stored under the same URLs the reader requests, so the service worker serves them.
const BASE = 'https://api.alquran.cloud/v1';
export const QURAN_CACHE = 'nq-quran';
const FLAG = 'nq_offline_quran3'; // 3: pages for reading mode were added, so older saved copies need a fresh download
const EDITIONS = [
  { edition: 'quran-uthmani', suffix: '/quran-uthmani' }, // the Tanzil text the reader asks for
  { edition: 'en.sahih', suffix: '/en.sahih' },
  { edition: 'ur.jalandhry', suffix: '/ur.jalandhry' },
];

// Android's WebView runs the same service worker as the browser
export const offlineSupported = () => 'caches' in window && 'serviceWorker' in navigator;
export const isQuranSaved = () => localStorage.getItem(FLAG) === '1';

const json = (data) => new Response(JSON.stringify({ code: 200, status: 'OK', data }), { headers: { 'Content-Type': 'application/json' } });

// Builds each /page/{n} answer from the surahs that were just downloaded, so reading mode works offline without 604 more requests
async function savePages(cache, data) {
  const pages = new Map();
  data.surahs.forEach((surah) => {
    const meta = { number: surah.number, name: surah.name, englishName: surah.englishName, englishNameTranslation: surah.englishNameTranslation, numberOfAyahs: surah.ayahs.length, revelationType: surah.revelationType };
    surah.ayahs.forEach((ayah) => {
      if (!pages.has(ayah.page)) pages.set(ayah.page, []);
      pages.get(ayah.page).push({ ...ayah, surah: meta });
    });
  });
  await Promise.all([...pages].map(([number, ayahs]) => cache.put(`${BASE}/page/${number}/quran-uthmani`, json({ number, ayahs, surahs: {}, edition: data.edition }))));
}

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
    // the same text, cut into the 604 pages of the mushaf, for reading mode
    if (edition === 'quran-uthmani') await savePages(cache, data);
    await Promise.all(data.surahs.map((surah) => cache.put(
      `${BASE}/surah/${surah.number}${suffix}`,
      json({ ...surah, numberOfAyahs: surah.ayahs.length, edition: data.edition }),
    )));
    onProgress((i + 2) / total);
  }
  localStorage.setItem(FLAG, '1');
}
