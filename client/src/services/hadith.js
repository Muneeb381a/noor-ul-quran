import axios from 'axios';
import BOOKS from '../data/hadithBooks.json';

// Hadith text from the open hadith-api data set (served by a free CDN)
const CDN = 'https://cdn.jsdelivr.net/gh/fawazahmed0/hadith-api@1/editions';
export { BOOKS };
export const getBook = (id) => BOOKS.find((b) => b.id === id);

const fetchEdition = (lang, book, path) =>
  axios.get(`${CDN}/${lang}-${book}/${path}.json`).then((r) => r.data.hadiths);

// One request per language; the translations may fail without losing the Arabic
async function load(book, path) {
  const langs = getBook(book).langs;
  const results = await Promise.allSettled(langs.map((lang) => fetchEdition(lang, book, path)));
  if (results[0].status === 'rejected') throw results[0].reason;
  const byLang = Object.fromEntries(langs.map((lang, i) => [lang, results[i].status === 'fulfilled' ? results[i].value : []]));
  const english = new Map((byLang.eng || []).map((h) => [h.hadithnumber, h]));
  const urdu = new Map((byLang.urd || []).map((h) => [h.hadithnumber, h]));
  return byLang.ara.map((h) => ({
    n: h.hadithnumber,
    arabic: h.text,
    eng: english.get(h.hadithnumber)?.text || '',
    urd: urdu.get(h.hadithnumber)?.text || '',
    grades: english.get(h.hadithnumber)?.grades || [],
  }));
}

export const loadSection = (book, section) => load(book, `sections/${section}`);
export const loadHadith = (book, number) => load(book, number).then((list) => list[0]);

export const sectionOf = (book, number) =>
  getBook(book).sections.find((s) => number >= s.first && number <= s.last);

// The text in the reader's language, falling back to English
export const translationOf = (h, lang) => (lang === 'ur' ? h.urd || h.eng : h.eng || h.urd);
export const translationLang = (h, lang) => (lang === 'ur' && h.urd ? 'ur' : 'en');

// Saved hadith are kept on the device, like bookmarks
const KEY = 'nq_hadith_saved';
const listeners = new Set();
let cache = null;
export const getSaved = () => {
  if (cache) return cache;
  try { cache = JSON.parse(localStorage.getItem(KEY)) || []; } catch { cache = []; }
  return cache;
};
export const subscribeSaved = (listener) => { listeners.add(listener); return () => listeners.delete(listener); };
export const isSaved = (list, book, n) => list.some((s) => s.book === book && s.n === n);
export function toggleSaved(book, n) {
  const list = getSaved();
  cache = isSaved(list, book, n) ? list.filter((s) => s.book !== book || s.n !== n) : [{ book, n, at: Date.now() }, ...list];
  localStorage.setItem(KEY, JSON.stringify(cache));
  listeners.forEach((listener) => listener());
}
