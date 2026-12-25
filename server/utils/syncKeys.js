// What a signed-in reader's devices may share. Anything else is refused, so the table cannot be used as free storage.
const KEYS = new Set([
  'nq_bookmarks', 'nq_notes', 'nq_collections', 'nq_tasbeeh', 'nq_tasbeeh_custom', 'nq_tasbeeh_days', 'nq_khatam', 'nq_azkaar',
  'nq_challenges', 'nq_ramadan', 'nq_stories', 'nq_names', 'nq_qaza', 'nq_quiz', 'nq_hifztest', 'nq_hifzrev', 'nq_kids', 'nq_myduas', 'nq_seerah', 'nq_guides', 'nq_bedtime', 'nq_salah', 'nq_madhab', 'nq_hadith_saved', 'nq_tafsir', 'nq_reciter', 'nq_reader_trans', 'nq_reader_font',
  'nq_reader_prefs', 'nq_hijri_offset', 'nq_last', 'nq_prayer', 'nq_lang',
]);
const PATTERNS = [/^quran_progress_\d{1,3}$/];

const isSyncKey = (key) => KEYS.has(key) || PATTERNS.some((p) => p.test(key));

const MAX_VALUE = 100 * 1024; // one key
const MAX_TOTAL = 400 * 1024; // all keys of one reader

module.exports = { isSyncKey, MAX_VALUE, MAX_TOTAL };
