import axios from 'axios';
import { getReciter } from '../data/reciters';

const BASE = 'https://api.alquran.cloud/v1';

export const getAllSurahs = () => axios.get(`${BASE}/surah`).then(r => r.data.data);

export const getSurahArabic = (num) => axios.get(`${BASE}/surah/${num}`).then(r => r.data.data);

export const getSurahTranslation = (num, edition = 'en.sahih') =>
  axios.get(`${BASE}/surah/${num}/${edition}`).then(r => r.data.data);

export const getAyah = (ref) => axios.get(`${BASE}/ayah/${ref}`).then(r => r.data.data);

export const getWordByWord = (surahNum) =>
  axios.get(`https://api.quran.com/api/v4/verses/by_chapter/${surahNum}?words=true`).then(r => r.data.verses);

export const audioUrl = (ayahNum) => {
  const { id, bitrate } = getReciter();
  return `https://cdn.islamic.network/quran/audio/${bitrate}/${id}/${ayahNum}.mp3`;
};

export const searchQuran = (keyword, edition) =>
  axios.get(`${BASE}/search/${encodeURIComponent(keyword)}/all/${edition}`)
    .then((r) => r.data.data.matches)
    // the API answers 404 when nothing matches
    .catch((err) => { if (err.response?.status === 404) return []; throw err; });

export const getTafsir = (tafsirId, surah, ayah) =>
  axios.get(`https://api.quran.com/api/v4/tafsirs/${tafsirId}/by_ayah/${surah}:${ayah}`).then((r) => r.data.tafsir);
