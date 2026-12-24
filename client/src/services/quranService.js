import axios from 'axios';
import { tajweedHtml } from '../utils/tajweed';
import { localUrl, remoteUrl } from './offlineAudio';

const BASE = 'https://api.alquran.cloud/v1';

export const getAllSurahs = () => axios.get(`${BASE}/surah`).then(r => r.data.data);

export const getSurahArabic = (num) => axios.get(`${BASE}/surah/${num}/quran-uthmani`).then(r => r.data.data);

export const getSurahTranslation = (num, edition = 'en.sahih') =>
  axios.get(`${BASE}/surah/${num}/${edition}`).then(r => r.data.data);

// one page of the Madinah mushaf, with the surah of every ayah
export const getPage = (n) => axios.get(`${BASE}/page/${n}/quran-uthmani`).then(r => r.data.data);

export const getAyah = (ref) => axios.get(`${BASE}/ayah/${ref}`).then(r => r.data.data);

// Quran.com's coloured text for a whole surah, as { ayah number: html }
export const getSurahTajweed = (num) =>
  axios.get(`https://api.quran.com/api/v4/quran/verses/uthmani_tajweed?chapter_number=${num}`).then((r) =>
    Object.fromEntries(r.data.verses.map((v) => [Number(v.verse_key.split(':')[1]), tajweedHtml(v.text_uthmani_tajweed)])));

export const getWordByWord = (surahNum) =>
  axios.get(`https://api.quran.com/api/v4/verses/by_chapter/${surahNum}?words=true`).then(r => r.data.verses);

// a saved copy on the phone when there is one
export const audioUrl = (ayahNum) => localUrl(ayahNum) || remoteUrl(ayahNum);

export const searchQuran = (keyword, edition) =>
  axios.get(`${BASE}/search/${encodeURIComponent(keyword)}/all/${edition}`)
    .then((r) => r.data.data.matches)
    // the API answers 404 when nothing matches
    .catch((err) => { if (err.response?.status === 404) return []; throw err; });

export const getTafsir = (tafsirId, surah, ayah) =>
  axios.get(`https://api.quran.com/api/v4/tafsirs/${tafsirId}/by_ayah/${surah}:${ayah}`).then((r) => r.data.tafsir);
