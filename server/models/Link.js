const pool = require('../config/db');

// A streak only counts if the last log was today or yesterday
const LIVE_STREAK = `CASE WHEN s.last_log_date >= (NOW() AT TIME ZONE 'utc')::date - 1 THEN s.current_streak ELSE 0 END`;

const STATS = `
  u.id, u.name, u.email,
  COALESCE(${LIVE_STREAK}, 0) AS current_streak,
  COALESCE(s.longest_streak, 0) AS longest_streak,
  s.last_log_date,
  (SELECT COUNT(*)::int FROM hifz_logs l WHERE l.student_id = u.id) AS total_logs,
  (SELECT COUNT(*)::int FROM hifz_progress p WHERE p.student_id = u.id AND p.status = 'memorized') AS surahs_done
`;

const Link = {
  students: (teacherId) =>
    pool.query(
      `SELECT ${STATS} FROM teacher_students t
       JOIN users u ON u.id = t.student_id
       LEFT JOIN streaks s ON s.student_id = u.id
       WHERE t.teacher_id = $1 ORDER BY u.name`,
      [teacherId]
    ),
  children: (parentId) =>
    pool.query(
      `SELECT ${STATS} FROM parent_children pc
       JOIN users u ON u.id = pc.child_id
       LEFT JOIN streaks s ON s.student_id = u.id
       WHERE pc.parent_id = $1 ORDER BY u.name`,
      [parentId]
    ),
  isChild: (parentId, childId) =>
    pool.query('SELECT 1 FROM parent_children WHERE parent_id=$1 AND child_id=$2', [parentId, childId]),
  addChild: (parentId, childId) =>
    pool.query('INSERT INTO parent_children (parent_id,child_id) VALUES ($1,$2) ON CONFLICT DO NOTHING', [parentId, childId]),
  addStudent: (teacherId, studentId) =>
    pool.query('INSERT INTO teacher_students (teacher_id,student_id) VALUES ($1,$2) ON CONFLICT DO NOTHING', [teacherId, studentId]),
  // Everyone who can see this student's hifz data
  connections: (studentId) =>
    pool.query(
      `SELECT u.id, u.name, 'teacher' AS type FROM teacher_students t JOIN users u ON u.id = t.teacher_id WHERE t.student_id = $1
       UNION ALL
       SELECT u.id, u.name, 'parent' AS type FROM parent_children p JOIN users u ON u.id = p.parent_id WHERE p.child_id = $1`,
      [studentId]
    ),
  removeTeacher: (studentId, teacherId) =>
    pool.query('DELETE FROM teacher_students WHERE student_id=$1 AND teacher_id=$2', [studentId, teacherId]),
  removeParent: (studentId, parentId) =>
    pool.query('DELETE FROM parent_children WHERE child_id=$1 AND parent_id=$2', [studentId, parentId]),
};

module.exports = Link;
