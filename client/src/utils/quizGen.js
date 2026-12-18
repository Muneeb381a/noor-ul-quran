import { SURAH_NAMES, AYAH_COUNTS } from '../data/surahs';

// Questions about the Quran built from facts that scholars agree on. Surahs whose place of revelation is
// disputed are left out of the Makki/Madani questions. Each question: {key, params, options, answer}
const MEANINGS = {
  2: 'The Cow', 4: 'The Women', 6: 'The Cattle', 12: 'Joseph', 14: 'Abraham', 16: 'The Bee', 18: 'The Cave', 19: 'Mary',
  21: 'The Prophets', 24: 'The Light', 27: 'The Ant', 29: 'The Spider', 55: 'The Beneficent', 56: 'The Inevitable',
  67: 'The Sovereignty', 96: 'The Clot', 97: 'The Night of Decree', 99: 'The Earthquake', 105: 'The Elephant',
  106: 'Quraysh', 107: 'Small Kindnesses', 108: 'Abundance', 109: 'The Disbelievers', 111: 'The Palm Fibre',
  112: 'Sincerity', 113: 'The Daybreak', 114: 'Mankind',
};
const MADANI = [2, 3, 4, 5, 8, 9, 24, 33, 47, 48, 49, 57, 58, 59, 60, 61, 62, 63, 64, 65, 66, 110];
const MAKKI = [6, 7, 10, 11, 12, 14, 15, 16, 17, 18, 19, 20, 21, 23, 25, 26, 27, 28, 30, 31, 32, 34, 35, 36, 37, 38, 39, 40, 41, 42, 43, 44, 45, 46, 50, 51, 52, 53, 54, 56,
  67, 68, 69, 70, 71, 72, 73, 74, 75, 77, 78, 79, 80, 81, 82, 84, 85, 86, 87, 88, 89, 90, 91, 92, 93, 94, 95, 96, 97, 100, 101, 102, 103, 104, 105, 106, 107, 108, 109, 111, 112, 113, 114];

export const LEVELS = ['easy', 'medium', 'hard'];
const FAMOUS = [1, 2, 18, 36, 55, 56, 67, 112, 113, 114];
const pool = (level) => {
  if (level === 'easy') return [...FAMOUS, ...Array.from({ length: 20 }, (_, i) => 95 + i)];
  return Array.from({ length: 114 }, (_, i) => i + 1);
};

const pick = (list, rand) => list[Math.floor(rand() * list.length)];
function shuffle(list, rand) {
  const a = [...list];
  for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rand() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
  return a;
}
// the right answer plus distractors, in a random order; `options` must be unique
function build(key, params, right, wrongs, rand) {
  const unique = [...new Set(wrongs.filter((w) => w !== right))].slice(0, 3);
  const options = shuffle([right, ...unique], rand);
  return { key, params, options, answer: options.indexOf(right) };
}
const nameOf = (n) => SURAH_NAMES[n - 1];
const otherSurahs = (n, from, rand, count = 6) => shuffle(from.filter((x) => x !== n), rand).slice(0, count);

const MAKERS = {
  byNumber: (n, level, rand) => build('Which surah is number {{n}}?', { n }, nameOf(n), otherSurahs(n, pool(level), rand).map(nameOf), rand),
  numberOf: (n, level, rand) => build('What is the number of Surah {{name}}?', { name: nameOf(n) }, String(n),
    shuffle([n - 1, n + 1, n + 2, n - 2, n + 5, n - 5].filter((x) => x >= 1 && x <= 114), rand).map(String), rand),
  after: (n, level, rand) => (n >= 114 ? null : build('Which surah comes after Surah {{name}}?', { name: nameOf(n) }, nameOf(n + 1),
    otherSurahs(n + 1, pool(level), rand).map(nameOf), rand)),
  before: (n, level, rand) => (n <= 1 ? null : build('Which surah comes before Surah {{name}}?', { name: nameOf(n) }, nameOf(n - 1),
    otherSurahs(n - 1, pool(level), rand).map(nameOf), rand)),
  ayat: (n, level, rand) => {
    const c = AYAH_COUNTS[n - 1];
    const near = [c + 1, c - 1, c + 2, c - 2, c + 4, c - 3, c + 10].filter((x) => x >= 1);
    return build('How many ayat does Surah {{name}} have?', { name: nameOf(n) }, String(c), shuffle(near, rand).map(String), rand);
  },
  place: (n, level, rand) => {
    const madani = MADANI.includes(n);
    return build('Was Surah {{name}} revealed in Makkah or Madinah?', { name: nameOf(n) }, madani ? 'Madinah' : 'Makkah', [madani ? 'Makkah' : 'Madinah'], rand);
  },
  meaning: (n, level, rand) => build('What does the name of Surah {{name}} mean?', { name: nameOf(n) }, MEANINGS[n],
    shuffle(Object.values(MEANINGS).filter((m) => m !== MEANINGS[n]), rand), rand),
};

// questions that are always true, whatever the surah
const FIXED = [
  (rand) => build('How many surahs are in the Quran?', {}, '114', ['110', '120', '99', '124'], rand),
  (rand) => build('Which is the longest surah?', {}, 'Al-Baqarah', ['Al-Imran', 'An-Nisa', 'Al-Kahf', "Al-A'raf"], rand),
  (rand) => build('Which is the first surah of the Quran?', {}, 'Al-Fatihah', ['Al-Baqarah', 'Al-Ikhlas', 'An-Nas', 'Yasin'], rand),
  (rand) => build('Which is the last surah of the Quran?', {}, 'An-Nas', ['Al-Falaq', 'Al-Ikhlas', 'Al-Fatihah', 'Al-Masad'], rand),
  (rand) => build('Which surah does not begin with Bismillah?', {}, 'At-Tawbah', ['Al-Anfal', 'Al-Fatihah', 'Al-Ikhlas', 'Yunus'], rand),
  (rand) => build('Which surah has Bismillah twice?', {}, 'An-Naml', ['Al-Kahf', 'Maryam', 'Al-Ankabut', 'An-Nur'], rand),
];

// which kinds of question each level draws from
const KINDS = {
  easy: ['byNumber', 'numberOf', 'after', 'before', 'meaning', 'fixed'],
  medium: ['byNumber', 'numberOf', 'after', 'before', 'ayat', 'place', 'meaning', 'fixed'],
  hard: ['byNumber', 'numberOf', 'after', 'before', 'ayat', 'place', 'ayat', 'place', 'meaning'],
};

export function generateQuiz(level = 'easy', count = 10, rand = Math.random) {
  const out = [];
  const seen = new Set();
  let guard = 0;
  while (out.length < count && guard++ < 500) {
    const kind = pick(KINDS[level], rand);
    let q;
    if (kind === 'fixed') q = pick(FIXED, rand)(rand);
    else {
      let candidates = pool(level);
      if (kind === 'meaning') candidates = Object.keys(MEANINGS).map(Number);
      if (kind === 'place') candidates = [...MADANI, ...MAKKI];
      q = MAKERS[kind](pick(candidates, rand), level, rand);
    }
    if (!q || q.options.length < 2 || q.answer < 0) continue;
    const id = q.key + JSON.stringify(q.params);
    if (seen.has(id)) continue;
    seen.add(id);
    out.push(q);
  }
  return out;
}
