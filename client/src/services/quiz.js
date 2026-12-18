// Best score for each level of the Quran quiz: {best: {easy: n, ...}, played: n}
const KEY = 'nq_quiz';
export function loadQuiz() {
  try {
    const v = JSON.parse(localStorage.getItem(KEY));
    return { best: { ...(v?.best || {}) }, played: Number(v?.played) || 0 };
  } catch { return { best: {}, played: 0 }; }
}
export function saveScore(level, score) {
  const cur = loadQuiz();
  const next = { best: { ...cur.best, [level]: Math.max(cur.best[level] || 0, score) }, played: cur.played + 1 };
  localStorage.setItem(KEY, JSON.stringify(next));
  return next;
}
