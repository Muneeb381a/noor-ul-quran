const Progress = require('../models/Progress');
const Streak = require('../models/Streak');
const { liveStreak } = require('../utils/streak');
const { httpError } = require('../utils/httpError');

const STATUSES = ['not_started', 'in_progress', 'memorized', 'needs_revision'];

const parseSurah = (value) => {
  const n = Number(value);
  if (!Number.isInteger(n) || n < 1 || n > 114) throw httpError(400, 'Invalid surah');
  return n;
};

exports.getProgress = async (req, res, next) => {
  try {
    const result = await Progress.findByStudent(req.user.id);
    res.json(result.rows);
  } catch (err) { next(err); }
};

exports.getSurahProgress = async (req, res, next) => {
  try {
    const surah = parseSurah(req.params.surahNum);
    const result = await Progress.findBySurah(req.user.id, surah);
    res.json(result.rows[0] || { surah_num: surah, status: 'not_started', memorized_pct: 0 });
  } catch (err) { next(err); }
};

exports.updateSurahProgress = async (req, res, next) => {
  try {
    const surah = parseSurah(req.params.surahNum);
    const { status, memorized_pct } = req.body || {};
    if (!STATUSES.includes(status)) throw httpError(400, 'Invalid status');
    const pct = memorized_pct === undefined ? (status === 'memorized' ? 100 : 0) : Number(memorized_pct);
    if (!Number.isInteger(pct) || pct < 0 || pct > 100) throw httpError(400, 'Invalid percentage');

    const last_revised = status === 'not_started' ? null : new Date().toISOString().slice(0, 10);
    const result = await Progress.upsert(req.user.id, surah, { status, memorized_pct: pct, last_revised });
    res.json(result.rows[0]);
  } catch (err) { next(err); }
};

exports.getStreak = async (req, res, next) => {
  try {
    const result = await Streak.findByStudent(req.user.id);
    res.json(result.rows[0] ? liveStreak(result.rows[0]) : { current_streak: 0, longest_streak: 0 });
  } catch (err) { next(err); }
};
