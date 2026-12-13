const Mistake = require('../models/Mistake');
const { isAyah } = require('../utils/quran');
const { httpError, parseId } = require('../utils/httpError');

const TYPES = ['word', 'tashkeel', 'tajweed', 'sequence', 'skip'];

exports.getMistakes = async (req, res, next) => {
  try {
    const { surah, resolved } = req.query;
    const filters = {};
    if (surah) filters.surah = parseId(surah);
    if (resolved !== undefined) filters.resolved = resolved === 'true';
    const result = await Mistake.findByStudent(req.user.id, filters);
    res.json(result.rows);
  } catch (err) { next(err); }
};

exports.createMistake = async (req, res, next) => {
  try {
    const body = req.body || {};
    const surah_num = Number(body.surah_num);
    const ayah_num = Number(body.ayah_num);
    if (!isAyah(surah_num, ayah_num)) throw httpError(400, 'Invalid surah or ayah');
    if (!TYPES.includes(body.mistake_type)) throw httpError(400, 'Invalid mistake type');
    const description = String(body.description || '').trim().slice(0, 1000) || null;

    const result = await Mistake.create({ student_id: req.user.id, surah_num, ayah_num, mistake_type: body.mistake_type, description });
    res.status(201).json(result.rows[0]);
  } catch (err) { next(err); }
};

exports.resolveMistake = async (req, res, next) => {
  try {
    const result = await Mistake.resolve(parseId(req.params.id), req.user.id);
    if (!result.rows.length) throw httpError(404, 'Mistake not found');
    res.json(result.rows[0]);
  } catch (err) { next(err); }
};
