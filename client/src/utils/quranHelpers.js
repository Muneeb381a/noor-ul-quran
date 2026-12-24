export const SURAH_COUNT = 114;
export const PAGE_COUNT = 604; // pages of the Madinah mushaf

export function formatSurahAyah(surah, ayah) {
  return `${surah}:${ayah}`;
}

export function parseSurahAyah(str) {
  const [surah, ayah] = str.split(':').map(Number);
  return { surah, ayah };
}

export function getGlobalAyahNumber(surahNum, ayahNum, surahMeta) {
  const offset = surahMeta.slice(0, surahNum - 1).reduce((acc, s) => acc + s.numberOfAyahs, 0);
  return offset + ayahNum;
}

// The API puts the Bismillah inside ayah 1 of every surah except 1 (where it is the ayah) and 9.
// Spelling of its marks varies between surahs, so compare letters only and drop four words.
export function stripBismillah(text, surahNum) {
  if (surahNum === 1 || surahNum === 9) return text;
  const words = text.trim().split(/\s+/);
  const first = words[0].replace(/[^\u0621-\u064A]/g, '');
  return first === 'بسم' && words.length > 4 ? words.slice(4).join(' ') : text;
}

export const toArabicDigits = (n) => String(n).replace(/\d/g, (d) => '٠١٢٣٤٥٦٧٨٩'[d]);
