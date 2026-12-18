const pool = require('../config/db');
const { httpError } = require('../utils/httpError');
const { isSyncKey, MAX_VALUE, MAX_TOTAL } = require('../utils/syncKeys');

// Stored as { key: { v: string | null, at: milliseconds } }; null means the reader deleted it
const read = async (userId) => {
  const { rows } = await pool.query('SELECT data, version FROM user_sync WHERE user_id = $1', [userId]);
  return rows[0] || null;
};

exports.getSync = async (req, res, next) => {
  try {
    const row = await read(req.user.id);
    res.json({ data: row?.data || {} });
  } catch (err) { next(err); }
};

// Merge what the device sends with what is stored: for each key the newer write wins
exports.putSync = async (req, res, next) => {
  try {
    const items = req.body?.items;
    if (!items || typeof items !== 'object' || Array.isArray(items)) throw httpError(400, 'Invalid data');
    const limit = Date.now() + 86400000; // a clock a day ahead is tolerated
    const incoming = {};
    for (const [key, item] of Object.entries(items)) {
      if (!isSyncKey(key)) throw httpError(400, `Not allowed: ${key}`);
      if (!item || typeof item !== 'object') throw httpError(400, 'Invalid data');
      const { v, at } = item;
      if (!(typeof v === 'string' || v === null)) throw httpError(400, 'Invalid data');
      if (typeof v === 'string' && v.length > MAX_VALUE) throw httpError(413, 'Too much data');
      if (!Number.isFinite(at) || at < 0 || at > limit) throw httpError(400, 'Invalid time');
      incoming[key] = { v, at: Math.floor(at) };
    }

    for (let attempt = 0; attempt < 4; attempt++) {
      const row = await read(req.user.id);
      const merged = { ...(row?.data || {}) };
      for (const [key, item] of Object.entries(incoming)) {
        if (!merged[key] || item.at > merged[key].at) merged[key] = item;
      }
      const size = Object.values(merged).reduce((sum, i) => sum + (i.v ? i.v.length : 0), 0);
      if (size > MAX_TOTAL) throw httpError(413, 'Too much data');

      const json = JSON.stringify(merged);
      let done;
      if (!row) {
        done = await pool.query(
          'INSERT INTO user_sync (user_id, data) VALUES ($1, $2) ON CONFLICT (user_id) DO NOTHING RETURNING user_id',
          [req.user.id, json]);
      } else {
        // only if nobody wrote in between; otherwise read again and merge again
        done = await pool.query(
          'UPDATE user_sync SET data = $2, version = version + 1, updated_at = NOW() WHERE user_id = $1 AND version = $3 RETURNING user_id',
          [req.user.id, json, row.version]);
      }
      if (done.rows.length) return res.json({ data: merged });
    }
    throw httpError(409, 'Try again');
  } catch (err) { next(err); }
};

exports.deleteSync = async (req, res, next) => {
  try {
    await pool.query('DELETE FROM user_sync WHERE user_id = $1', [req.user.id]);
    res.status(204).end();
  } catch (err) { next(err); }
};
