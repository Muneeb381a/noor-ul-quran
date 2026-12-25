import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import toast from 'react-hot-toast';
import { useArabicSpeech } from '../../hooks/useArabicSpeech';
import { addStars } from '../../services/kids';
import { Hero, Card, Icon } from '../../components/ui';
import Mascot from '../../components/kids/Mascot';

const ROUND = 5;
// 1 to 10: the Arabic word, said when the child gets it right. NEEDS CHECKING by a teacher of Arabic.
const WORDS = ['', 'وَاحِد', 'اثْنَان', 'ثَلَاثَة', 'أَرْبَعَة', 'خَمْسَة', 'سِتَّة', 'سَبْعَة', 'ثَمَانِيَة', 'تِسْعَة', 'عَشَرَة'];
const urduNames = ['', 'ایک', 'دو', 'تین', 'چار', 'پانچ', 'چھ', 'سات', 'آٹھ', 'نو', 'دس'];
const enNames = ['', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten'];
const shuffle = (a) => [...a].sort(() => Math.random() - 0.5);
const indic = (n) => String(n).replace(/\d/g, (d) => '٠١٢٣٤٥٦٧٨٩'[d]);
const rand = (a, b) => a + Math.floor(Math.random() * (b - a + 1));

function makeRound() {
  const used = new Set();
  return Array.from({ length: ROUND }, () => {
    let n; do { n = rand(1, 10); } while (used.has(n) && used.size < 10);
    used.add(n);
    const wrong = shuffle([...Array(10)].map((_, i) => i + 1).filter((x) => x !== n && Math.abs(x - n) <= 3)).slice(0, 3);
    return { n, options: shuffle([n, ...wrong]) };
  });
}

export default function KidsCount() {
  const { t } = useTranslation();
  const { speak } = useArabicSpeech();
  const [round, setRound] = useState(makeRound);
  const [i, setI] = useState(0);
  const [score, setScore] = useState(0);
  const [wrong, setWrong] = useState([]);
  const [right, setRight] = useState(false);
  const [feel, setFeel] = useState({ kind: 'cheer', n: 0 });
  const q = round[i];
  const finished = i >= round.length;
  useEffect(() => () => window.speechSynthesis?.cancel?.(), []);

  const pick = (n) => {
    if (right || wrong.includes(n)) return;
    if (n === q.n) {
      setRight(true); speak(WORDS[q.n]);
      setFeel((f) => ({ kind: 'cheer', n: f.n + 1 }));
      if (!wrong.length) { setScore((s) => s + 1); addStars(1); toast(t('+1 star'), { icon: '★', duration: 1200 }); }
      setTimeout(() => { setI((x) => x + 1); setWrong([]); setRight(false); }, 1400);
    } else { setWrong((w) => [...w, n]); setFeel((f) => ({ kind: 'oops', n: f.n + 1 })); }
  };
  const again = () => { setRound(makeRound()); setI(0); setScore(0); setWrong([]); setRight(false); };

  return (
    <>
      <Hero back={{ to: '/kids', label: t('Kids corner') }} title={t('Count with Noor')} arabic="عُدّ مع نور" subtitle={t('Count the stars and tap the number.')} />
      <div className="wrap narrow section stack">
        <div className="kids-mascot-row"><Mascot size={110} react={feel} /></div>
        {!finished && (
          <Card>
            <div className="stack" data-testid="kids-count-q" data-answer={q.n}>
              <p className="small muted">{t('{{n}} of {{total}}', { n: i + 1, total: ROUND })}</p>
              <div className="kids-things" role="img" aria-label={t('Stars to count')}>
                {Array.from({ length: q.n }, (_, k) => <Icon key={k} name="star" size={38} />)}
              </div>
              {right && <p className="lead kids-said" data-testid="kids-count-word"><span className="quran" lang="ar">{WORDS[q.n]}</span> · {enNames[q.n]} · {urduNames[q.n]}</p>}
              <div className="kids-numbers">
                {q.options.map((n) => (
                  <button key={n} type="button" data-n={n} aria-label={String(n)}
                    className={`kids-number${right && n === q.n ? ' good' : ''}${wrong.includes(n) ? ' bad' : ''}`} onClick={() => pick(n)}>
                    <b>{n}</b><span className="kids-indic" lang="ar">{indic(n)}</span>
                  </button>
                ))}
              </div>
            </div>
          </Card>
        )}
        {finished && (
          <Card title={t('Well done!')}>
            <div className="stack">
              <p className="lead" data-testid="kids-count-score">{t('{{n}} of {{total}} on the first try', { n: score, total: ROUND })}</p>
              <button type="button" className="btn primary" onClick={again}>{t('Play again')}</button>
            </div>
          </Card>
        )}
      </div>
    </>
  );
}
