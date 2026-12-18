import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { generateQuiz, LEVELS } from '../../utils/quizGen';
import { loadQuiz, saveScore } from '../../services/quiz';
import { Hero, Card, Chips, Icon } from '../../components/ui';

const COUNT = 10;
const LEVEL_LABELS = { easy: 'Easy', medium: 'Medium', hard: 'Hard' };

export default function QuizPage() {
  const { t } = useTranslation();
  const [stats, setStats] = useState(loadQuiz);
  const [level, setLevel] = useState('easy');
  const [questions, setQuestions] = useState(null);
  const [index, setIndex] = useState(0);
  const [picked, setPicked] = useState(null);
  const [score, setScore] = useState(0);

  const start = () => { setQuestions(generateQuiz(level, COUNT)); setIndex(0); setPicked(null); setScore(0); };
  const finished = questions && index >= questions.length;
  const q = questions && !finished ? questions[index] : null;

  const choose = (i) => {
    if (picked !== null) return;
    setPicked(i);
    if (i === q.answer) setScore(score + 1);
  };
  const next = () => {
    if (index + 1 >= questions.length) setStats(saveScore(level, score));
    setIndex(index + 1); setPicked(null);
  };

  return (
    <>
      <Hero back={{ to: '/quran', label: t('The Noble Quran') }} title={t('Quran Quiz')} arabic="اختبار"
        subtitle={t('Test what you know about the surahs. Ten questions each time.')} />
      <div className="wrap narrow section stack">
        {!questions && (
          <Card>
            <div className="stack">
              <Chips items={LEVELS.map((l) => ({ id: l, label: t(LEVEL_LABELS[l]) }))} value={level} onChange={setLevel} />
              <p className="small muted" data-testid="quiz-best">
                {stats.best[level] != null ? t('Your best on this level: {{n}} of {{total}}', { n: stats.best[level], total: COUNT }) : t('You have not played this level yet.')}
              </p>
              <button type="button" className="btn primary" onClick={start}><Icon name="play" size={18} />{t('Start quiz')}</button>
            </div>
          </Card>
        )}

        {q && (
          <Card>
            <div className="stack" data-testid="quiz-question">
              <p className="small muted">{t('Question {{n}} of {{total}}', { n: index + 1, total: COUNT })}</p>
              <div className="bar" role="progressbar" aria-valuenow={index} aria-valuemin="0" aria-valuemax={COUNT} aria-label={t('Quran Quiz')}>
                <i style={{ width: `${(index / COUNT) * 100}%` }} />
              </div>
              <h2 style={{ fontSize: '1.15rem' }}>{t(q.key, q.params)}</h2>
              {q.options.map((o, i) => {
                const cls = picked === null ? '' : i === q.answer ? ' primary' : i === picked ? ' danger' : '';
                return <button key={i} type="button" className={`btn${cls}`} disabled={picked !== null} aria-pressed={picked === i} onClick={() => choose(i)}>{t(o)}</button>;
              })}
              {picked !== null && (
                <>
                  <p className={`note${picked === q.answer ? ' green' : ''}`} data-testid="quiz-feedback">
                    {picked === q.answer ? t('Correct. Mashaa Allah!') : t('Not quite. The answer is {{a}}.', { a: t(q.options[q.answer]) })}
                  </p>
                  <button type="button" className="btn primary" onClick={next}>{index + 1 >= COUNT ? t('See my score') : t('Next question')}</button>
                </>
              )}
            </div>
          </Card>
        )}

        {finished && (
          <Card title={t('Your score')}>
            <div className="stack">
              <p className="lead" data-testid="quiz-score">{t('{{n}} of {{total}} correct', { n: score, total: COUNT })}</p>
              <p className="note green">{score === COUNT ? t('Perfect! Mashaa Allah.') : score >= 7 ? t('Very good. Keep going.') : t('Keep reading the Quran and try again.')}</p>
              <div className="row">
                <button type="button" className="btn primary" onClick={start}>{t('Play again')}</button>
                <button type="button" className="btn" onClick={() => setQuestions(null)}>{t('Change level')}</button>
              </div>
            </div>
          </Card>
        )}
      </div>
    </>
  );
}
