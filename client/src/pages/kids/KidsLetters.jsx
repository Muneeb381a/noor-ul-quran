import { useEffect, useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import toast from 'react-hot-toast';
import letters from '../../data/arabic-letters.json';
import { useArabicSpeech } from '../../hooks/useArabicSpeech';
import { addStars } from '../../services/kids';
import { Hero, Card, Icon } from '../../components/ui';
import Mascot from '../../components/kids/Mascot';

const ROUND = 5;
const shuffle = (a) => [...a].sort(() => Math.random() - 0.5);
// Letters that share a name (ha, ha) would make two right answers, so questions use one letter per name
const unique = letters.filter((l, i, all) => all.findIndex((x) => x.name === l.name) === i);

function makeRound() {
  return shuffle(unique).slice(0, ROUND).map((answer) => ({
    answer,
    options: shuffle([answer, ...shuffle(unique.filter((l) => l.name !== answer.name)).slice(0, 3)]),
  }));
}

export default function KidsLetters() {
  const { t } = useTranslation();
  const { speak } = useArabicSpeech();
  const [round, setRound] = useState(makeRound);
  const [i, setI] = useState(0);
  const [score, setScore] = useState(0);
  const [wrong, setWrong] = useState([]); // letters already tried wrong on this question
  const [right, setRight] = useState(false);
  const [feel, setFeel] = useState({ kind: 'cheer', n: 0 });
  const q = round[i];
  const finished = i >= round.length;
  const ask = useMemo(() => q?.answer.arabic_name, [q]);

  useEffect(() => { if (ask) speak(ask); }, [ask, speak]);

  const pick = (l) => {
    if (right || wrong.includes(l.name)) return;
    if (l.name === q.answer.name) {
      setRight(true);
      setFeel((f) => ({ kind: 'cheer', n: f.n + 1 }));
      speak(q.answer.arabic_name);
      if (!wrong.length) { setScore((s) => s + 1); addStars(1); toast(t('+1 star'), { icon: '★', duration: 1200 }); }
      setTimeout(() => { setI((n) => n + 1); setWrong([]); setRight(false); }, 1100);
    } else { setWrong((w) => [...w, l.name]); setFeel((f) => ({ kind: 'oops', n: f.n + 1 })); }
  };
  const again = () => { setRound(makeRound()); setI(0); setScore(0); setWrong([]); setRight(false); };

  return (
    <>
      <Hero back={{ to: '/kids', label: t('Kids corner') }} title={t('Find the letter')} arabic="أين الحرف؟" />
      <div className="wrap narrow section stack">
        <div className="kids-mascot-row"><Mascot size={130} react={feel} /></div>
        {!finished && (
          <Card>
            <div className="stack" data-testid="kids-letter-q">
              <p className="small muted">{t('{{n}} of {{total}}', { n: i + 1, total: ROUND })}</p>
              <div className="kids-ask">
                <button type="button" className="btn gold" onClick={() => speak(q.answer.arabic_name)} aria-label={t('Hear again')}><Icon name="play" size={20} />{t('Hear again')}</button>
                <p className="lead" data-testid="kids-letter-name">{q.answer.name} · {q.answer.urdu_name}</p>
                <p className="muted">{t('Tap the letter you hear.')}</p>
              </div>
              <div className="kids-letters">
                {q.options.map((l) => (
                  <button key={l.name} type="button" lang="ar"
                    className={`kids-letter quran${right && l.name === q.answer.name ? ' good' : ''}${wrong.includes(l.name) ? ' bad' : ''}`}
                    aria-label={l.arabic} data-letter={l.name} onClick={() => pick(l)}>{l.arabic}</button>
                ))}
              </div>
            </div>
          </Card>
        )}
        {finished && (
          <Card title={t('Well done!')}>
            <div className="stack">
              <p className="lead" data-testid="kids-letter-score">{t('{{n}} of {{total}} on the first try', { n: score, total: ROUND })}</p>
              <button type="button" className="btn primary" onClick={again}>{t('Play again')}</button>
            </div>
          </Card>
        )}
      </div>
    </>
  );
}
