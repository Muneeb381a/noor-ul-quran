import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import lessons from '../../data/qaida-lessons.json';
import allLetters from '../../data/arabic-letters.json';
import MakhrajDiagram from '../../components/learn/qaida/MakhrajDiagram';
import { useArabicSpeech } from '../../hooks/useArabicSpeech';
import { useLang } from '../../context/LanguageContext';
import { Hero, Chips, Sheet, Card, Icon, En } from '../../components/ui';
import SourceNote from '../../components/SourceNote';

const STORAGE_KEY = 'nq_qaida_progress';
function loadProgress() {
  try { return JSON.parse(localStorage.getItem(STORAGE_KEY)) || {}; } catch { return {}; }
}
function saveProgress(lessonId, score) {
  const progress = loadProgress();
  progress[lessonId] = { score, completedAt: new Date().toISOString() };
  localStorage.setItem(STORAGE_KEY, JSON.stringify(progress));
  return progress;
}

const shuffle = (arr) => [...arr].sort(() => Math.random() - 0.5);

// Up to four distinct answers: some letters share a name (both ح and ه are "Ha")
function choices(correct, names) {
  const wrongs = shuffle([...new Set(names)].filter((name) => name !== correct)).slice(0, 3);
  return shuffle([correct, ...wrongs]);
}

function buildQuizQuestions(lesson) {
  const question = (arabic, correct, names) => ({ arabic, correct, options: choices(correct, names) });
  if (lesson.type === 'alphabet') {
    const names = allLetters.map((l) => l.name);
    return shuffle(allLetters).slice(0, 10).map((q) => question(q.arabic, q.name, names));
  }
  const pool = lesson.examples || [];
  if (lesson.type === 'forms') {
    const short = (e) => e.name.split(' — ')[0];
    return shuffle(pool).slice(0, 8).map((q) => question(q.form || q.isolated, short(q), pool.map(short)));
  }
  if (lesson.type === 'harakat' || lesson.type === 'madd') {
    return pool.map((q) => question(q.arabic, q.name, pool.map((e) => e.name)));
  }
  return [];
}

function Quiz({ lesson, speak, onClose, onFinish }) {
  const { t } = useTranslation();
  const [questions] = useState(() => buildQuizQuestions(lesson));
  const [current, setCurrent] = useState(0);
  const [selected, setSelected] = useState(null);
  const [score, setScore] = useState(0);
  const [finished, setFinished] = useState(false);
  const q = questions[current];

  const answer = (option) => {
    if (selected !== null) return;
    setSelected(option);
    const newScore = score + (option === q.correct ? 1 : 0);
    setScore(newScore);
    speak(q.arabic);
    setTimeout(() => {
      if (current + 1 >= questions.length) {
        onFinish(Math.round((newScore / questions.length) * 100));
        setFinished(true);
      } else {
        setCurrent(current + 1);
        setSelected(null);
      }
    }, 1000);
  };

  if (!questions.length) {
    return <Sheet title={t('Quiz')} onClose={onClose}><p>{t('Quiz not available for this lesson yet.')}</p></Sheet>;
  }

  if (finished) {
    const pct = Math.round((score / questions.length) * 100);
    return (
      <Sheet title={pct >= 70 ? t('Well done!') : t('Keep practicing!')} onClose={onClose}>
        <div className="center stack">
          <strong style={{ fontSize: '2.6rem' }} dir="ltr">{score}/{questions.length}</strong>
          <span className="muted">{t('{{n}}% correct', { n: pct })}</span>
          <button type="button" className="btn primary block" onClick={onClose}>{t('Done')}</button>
        </div>
      </Sheet>
    );
  }

  return (
    <Sheet title={t('Question {{n}} of {{total}}', { n: current + 1, total: questions.length })} onClose={onClose}>
      <div className="stack">
        <div className="progress"><i style={{ width: `${(current / questions.length) * 100}%` }} /></div>
        <p className="center muted small">{t('Which letter or rule is this?')}</p>
        <button type="button" className="arabic-box ar" style={{ fontSize: '4rem' }} onClick={() => speak(q.arabic)} title={t('Tap to hear')}>{q.arabic}</button>
        <div className="form-grid" dir="ltr">
          {q.options.map((option) => {
            const state = selected === null ? '' : option === q.correct ? ' note green' : option === selected ? ' note red' : '';
            return (
              <button key={option} type="button" className={`choice center${state}`} onClick={() => answer(option)}>{option}</button>
            );
          })}
        </div>
      </div>
    </Sheet>
  );
}

function PracticeList({ items, speak }) {
  return (
    <div className="card flush list">
      {items.map((p) => (
        <button key={p.arabic} type="button" className="item row between" style={{ width: '100%' }} onClick={() => speak(p.arabic)}>
          <span className="ar" style={{ fontSize: '1.5rem' }}>{p.arabic}</span>
          <span className="small muted" dir="ltr">{p.label}</span>
        </button>
      ))}
    </div>
  );
}

function LessonContent({ lesson, speak }) {
  const { t } = useTranslation();
  const { lang } = useLang();
  const [activeLetter, setActiveLetter] = useState(null);
  const meta = allLetters.find((l) => l.arabic === activeLetter);

  if (lesson.type === 'alphabet') {
    return (
      <>
        <p className="muted small">{t('Tap any letter to hear it and see where it is articulated.')}</p>
        <div className="letters">
          {lesson.letters.map((letter) => {
            const info = allLetters.find((l) => l.arabic === letter);
            return (
              <button key={letter} type="button" className={`letter${activeLetter === letter ? ' active' : ''}`}
                onClick={() => { setActiveLetter(letter); if (info) speak(info.arabic_name); }}>
                <b>{letter}</b>
                <span dir="ltr">{info?.name}</span>
              </button>
            );
          })}
        </div>
        {meta && (
          <Sheet title={lang === 'ur' ? meta.urdu_name : meta.name} onClose={() => setActiveLetter(null)}>
            <div className="stack">
              <div className="row between">
                <span className="ar" style={{ fontSize: '4rem', lineHeight: 1.6 }}>{meta.arabic}</span>
                <div className="center">
                  <p className="ar" style={{ fontSize: '1.4rem' }}>{meta.arabic_name}</p>
                  <p className="small muted" dir="ltr">{meta.name} · &quot;{meta.sound}&quot;</p>
                </div>
                <button type="button" className="btn" onClick={() => speak(meta.arabic_name)}><Icon name="volume" size={18} />{t('Hear again')}</button>
              </div>
              <En className="note">{meta.makhraj_desc}</En>
              <div className="diagram"><MakhrajDiagram makhraj={meta.makhraj} /></div>
            </div>
          </Sheet>
        )}
      </>
    );
  }

  if (lesson.type === 'forms') {
    return (
      <>
        {lesson.non_connecting && (
          <div className="note">
            <strong>{t('Non-connecting letters (never join the next letter)')}</strong>
            <p className="ar" style={{ fontSize: '1.5rem' }}>{lesson.non_connecting.join('  ')}</p>
          </div>
        )}
        <div className="grid">
          {lesson.examples?.map((ex) => (
            <button key={ex.name} type="button" className="card" onClick={() => speak(ex.form || ex.isolated)}>
              <div className="row between">
                <span className="ar" style={{ fontSize: '1.8rem', color: 'var(--primary)' }}>{ex.form || ex.isolated}</span>
                {ex.word && <span className="ar" style={{ fontSize: '1.3rem', color: 'var(--accent)' }}>{ex.word}</span>}
              </div>
              <div dir="ltr" lang="en" className="en">
                <strong className="small">{ex.name}</strong>
                {ex.meaning && <p className="small muted">{ex.meaning}</p>}
                {ex.note && <p className="small muted"><em>{ex.note}</em></p>}
              </div>
            </button>
          ))}
        </div>
      </>
    );
  }

  if (lesson.type === 'harakat' || lesson.type === 'madd') {
    return (
      <>
        <div className="grid">
          {lesson.examples?.map((ex) => (
            <button key={ex.arabic} type="button" className="card toned" style={{ '--tone': ex.color }} onClick={() => speak(ex.arabic)}>
              <p className="ar center tone-text" style={{ fontSize: '2.8rem' }}>{ex.arabic}</p>
              <strong className="tone-text">{ex.name}</strong>
              {ex.urdu && <p className="ar muted">{ex.urdu}</p>}
              <En className="small muted">{ex.desc}</En>
            </button>
          ))}
        </div>
        {lesson.practice?.length > 0 && (
          <>
            <h3 className="section-title">{t('Practice (tap to hear)')}</h3>
            <PracticeList items={lesson.practice} speak={speak} />
          </>
        )}
      </>
    );
  }

  if (lesson.type === 'words') {
    return (
      <>
        <p className="muted small">{t('The words of Surah Al-Fatiha. Tap a word to hear it.')}</p>
        <div className="grid small-cells" dir="rtl">
          {lesson.examples?.map((ex, i) => (
            <button key={i} type="button" className="card center" style={{ textAlign: 'center' }} onClick={() => speak(ex.arabic)}>
              <p className="ar" style={{ fontSize: '1.9rem', color: 'var(--primary)' }}>{ex.arabic}</p>
              <p className="small muted" dir="ltr"><em>{ex.transliteration}</em></p>
              <p className="small" dir="ltr">{ex.meaning}</p>
            </button>
          ))}
        </div>
      </>
    );
  }

  return <p className="muted">{t('Content coming soon.')}</p>;
}

export default function QaidaPage() {
  const { t } = useTranslation();
  const { lang } = useLang();
  const { speak } = useArabicSpeech();
  const [activeId, setActiveId] = useState(1);
  const [showQuiz, setShowQuiz] = useState(false);
  const [progress, setProgress] = useState(loadProgress);
  const lesson = lessons.find((l) => l.id === activeId);

  const open = (id) => { setActiveId(id); window.scrollTo(0, 0); };
  const done = Object.keys(progress).length;

  return (
    <>
      <Hero back={{ to: '/learn', label: t('Learn') }} title={t('Noorani Qaida')} arabic="القاعدة النورانية"
        subtitle={t('{{n}} of {{total}} lessons done', { n: done, total: lessons.length })} />
      <div className="toolbar">
        <div className="wrap">
          <Chips value={activeId} onChange={open}
            items={lessons.map((l) => ({ id: l.id, label: `${progress[l.id] ? '✓' : l.id} · ${lang === 'ur' ? l.urdu_title : l.title.split(' — ')[0]}` }))} />
        </div>
      </div>

      <div className="wrap section stack">
        <Card>
          <div className="row between">
            <span className="badge green">{t('Lesson {{n}}', { n: lesson.id })}</span>
            {progress[lesson.id] && <span className="badge gold">{t('Score: {{n}}%', { n: progress[lesson.id].score })}</span>}
          </div>
          <h2>{lang === 'ur' ? lesson.urdu_title : lesson.title}</h2>
          {lang !== 'ur' && <p className="ur muted" lang="ur" style={{ textAlign: 'start' }}>{lesson.urdu_title}</p>}
          <En className="muted small">{lesson.description}</En>
          {lesson.quiz && <button type="button" className="btn primary" onClick={() => setShowQuiz(true)}>{t('Take Quiz')}</button>}
        </Card>

        <LessonContent key={lesson.id} lesson={lesson} speak={speak} />

        <div className="row between">
          {activeId > 1 ? <button type="button" className="btn" onClick={() => open(activeId - 1)}>{t('Previous')}</button> : <span />}
          {activeId < lessons.length && <button type="button" className="btn primary" onClick={() => open(activeId + 1)}>{t('Next Lesson')}</button>}
        </div>
        <SourceNote ids={['written']} />
      </div>

      {showQuiz && (
        <Quiz lesson={lesson} speak={speak} onClose={() => setShowQuiz(false)}
          onFinish={(score) => setProgress(saveProgress(lesson.id, score))} />
      )}
    </>
  );
}
