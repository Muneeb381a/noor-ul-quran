const pool = require('../config/db');

// The only columns a request may write. Column names never come from user input.
const COLUMNS = ['log_date', 'log_type', 'surah_start', 'ayah_start', 'surah_end', 'ayah_end', 'quality', 'duration_min', 'notes'];

const HifzLog = {
  findByStudent: (studentId, limit = 20, offset = 0) =>
    pool.query('SELECT * FROM hifz_logs WHERE student_id=$1 ORDER BY log_date DESC, id DESC LIMIT $2 OFFSET $3', [studentId, limit, offset]),
  countByStudent: (studentId) =>
    pool.query('SELECT COUNT(*)::int AS total FROM hifz_logs WHERE student_id=$1', [studentId]),
  findOne: (id, studentId) =>
    pool.query('SELECT * FROM hifz_logs WHERE id=$1 AND student_id=$2', [id, studentId]),
  dates: (studentId) =>
    pool.query('SELECT DISTINCT log_date FROM hifz_logs WHERE student_id=$1 ORDER BY log_date DESC', [studentId]),
  create: (studentId, data) => {
    const keys = COLUMNS.filter((k) => data[k] !== undefined);
    const names = ['student_id', ...keys].join(',');
    const marks = ['student_id', ...keys].map((_, i) => `$${i + 1}`).join(',');
    return pool.query(`INSERT INTO hifz_logs (${names}) VALUES (${marks}) RETURNING *`, [studentId, ...keys.map((k) => data[k])]);
  },
  update: (id, studentId, data) => {
    const keys = COLUMNS.filter((k) => data[k] !== undefined);
    const set = keys.map((k, i) => `${k}=$${i + 1}`).join(',');
    return pool.query(
      `UPDATE hifz_logs SET ${set} WHERE id=$${keys.length + 1} AND student_id=$${keys.length + 2} RETURNING *`,
      [...keys.map((k) => data[k]), id, studentId]
    );
  },
  delete: (id, studentId) => pool.query('DELETE FROM hifz_logs WHERE id=$1 AND student_id=$2', [id, studentId]),
};

HifzLog.COLUMNS = COLUMNS;

module.exports = HifzLog;
