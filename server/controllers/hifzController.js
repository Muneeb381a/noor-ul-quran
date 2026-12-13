const HifzLog = require('../models/HifzLog');
const { refreshStreak } = require('../utils/streak');
const { isAyah } = require('../utils/quran');
const { httpError, parseId } = require('../utils/httpError');

const LOG_TYPES = ['sabaq', 'sabaqi', 'manzil', 'dhor'];

// Rejects impossible dates such as 2026-02-30
const isDate = (v) => {
  if (typeof v !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(v)) return false;
  const time = Date.parse(`${v}T00:00:00Z`);
  return !Number.isNaN(time) && new Date(time).toISOString().startsWith(v);
};

const optionalInt = (value, min, max, name) => {
  if (value === '' || value === null) return null;
  const n = Number(value);
  if (!Number.isInteger(n) || n < min || n > max) throw httpError(400, `${name} must be between ${min} and ${max}`);
  return n;
};

// Turns a request body (merged over the existing row on update) into safe column values
const cleanLog = (body) => {
  const data = {};
  if (!LOG_TYPES.includes(body.log_type)) throw httpError(400, 'Invalid session type');
  data.log_type = body.log_type;

  if (body.log_date) {
    if (!isDate(body.log_date)) throw httpError(400, 'Invalid date');
    data.log_date = body.log_date;
  }

  for (const k of ['surah_start', 'ayah_start', 'surah_end', 'ayah_end']) data[k] = Number(body[k]);
  if (!isAyah(data.surah_start, data.ayah_start) || !isAyah(data.surah_end, data.ayah_end)) {
    throw httpError(400, 'Invalid surah or ayah');
  }
  if (data.surah_end < data.surah_start || (data.surah_end === data.surah_start && data.ayah_end < data.ayah_start)) {
    throw httpError(400, 'The range ends before it starts');
  }

  if (body.quality !== undefined) data.quality = optionalInt(body.quality, 1, 5, 'Quality');
  if (body.duration_min !== undefined) data.duration_min = optionalInt(body.duration_min, 1, 1440, 'Duration');
  if (body.notes !== undefined) data.notes = String(body.notes || '').trim().slice(0, 2000) || null;
  return data;
};

exports.getLogs = async (req, res, next) => {
  try {
    const page = Math.max(1, parseInt(req.query.page, 10) || 1);
    const limit = Math.min(100, Math.max(1, parseInt(req.query.limit, 10) || 20));
    const result = await HifzLog.findByStudent(req.user.id, limit, (page - 1) * limit);
    res.json(result.rows);
  } catch (err) { next(err); }
};

exports.getLogCount = async (req, res, next) => {
  try {
    const result = await HifzLog.countByStudent(req.user.id);
    res.json(result.rows[0]);
  } catch (err) { next(err); }
};

exports.createLog = async (req, res, next) => {
  try {
    const result = await HifzLog.create(req.user.id, cleanLog(req.body || {}));
    await refreshStreak(req.user.id);
    res.status(201).json(result.rows[0]);
  } catch (err) { next(err); }
};

exports.updateLog = async (req, res, next) => {
  try {
    const id = parseId(req.params.id);
    const existing = await HifzLog.findOne(id, req.user.id);
    if (!existing.rows.length) throw httpError(404, 'Log not found');
    const data = cleanLog({ ...existing.rows[0], ...(req.body || {}) });
    const result = await HifzLog.update(id, req.user.id, data);
    await refreshStreak(req.user.id);
    res.json(result.rows[0]);
  } catch (err) { next(err); }
};

exports.deleteLog = async (req, res, next) => {
  try {
    await HifzLog.delete(parseId(req.params.id), req.user.id);
    await refreshStreak(req.user.id);
    res.status(204).end();
  } catch (err) { next(err); }
};
