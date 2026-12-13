const HifzLog = require('../models/HifzLog');
const Streak = require('../models/Streak');

const dayNumber = (date) => Math.round(Date.parse(`${date}T00:00:00Z`) / 86400000);

// dates: distinct 'YYYY-MM-DD' strings, newest first
const computeStreak = (dates) => {
  let current = 0, longest = 0, run = 0, inLatestRun = true;
  dates.forEach((date, i) => {
    const consecutive = i > 0 && dayNumber(dates[i - 1]) - dayNumber(date) === 1;
    if (i > 0 && !consecutive) inLatestRun = false;
    run = consecutive ? run + 1 : 1;
    if (inLatestRun) current = run;
    longest = Math.max(longest, run);
  });
  return { current, longest, last: dates[0] || null };
};

// Recomputed from the logs, so back-dated and deleted entries stay correct
const refreshStreak = async (studentId) => {
  const result = await HifzLog.dates(studentId);
  const { current, longest, last } = computeStreak(result.rows.map((r) => r.log_date));
  await Streak.upsert(studentId, current, longest, last);
};

// A streak is over once a full day has been missed
const liveStreak = (row) => {
  const yesterday = dayNumber(new Date().toISOString().slice(0, 10)) - 1;
  const alive = row.last_log_date && dayNumber(row.last_log_date) >= yesterday;
  return { ...row, current_streak: alive ? row.current_streak : 0 };
};

module.exports = { computeStreak, refreshStreak, liveStreak };
