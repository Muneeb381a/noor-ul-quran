import { useEffect, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import toast from 'react-hot-toast';
import letters from '../../data/arabic-letters.json';
import { useArabicSpeech } from '../../hooks/useArabicSpeech';
import { addStars } from '../../services/kids';
import { Hero, Card } from '../../components/ui';
import Mascot from '../../components/kids/Mascot';

const PAIRS = 6;
const FINISH_STARS = 3;
const shuffle = (a) => [...a].sort(() => Math.random() - 0.5);
const unique = letters.filter((l, i, all) => all.findIndex((x) => x.name === l.name) === i);

// Each letter appears twice: once as the letter, once as its name
function deal() {
  const pick = shuffle(unique).slice(0, PAIRS);
  return shuffle(pick.flatMap((l) => [{ id: `${l.name}-a`, key: l.name, kind: 'letter', l }, { id: `${l.name}-n`, key: l.name, kind: 'name', l }]));
}

export default function KidsMatch() {
  const { t } = useTranslation();
  const { speak } = useArabicSpeech();
  const [cards, setCards] = useState(deal);
  const [open, setOpen] = useState([]); // ids face up and not yet matched
  const [matched, setMatched] = useState([]); // keys
  const [moves, setMoves] = useState(0);
  const [feel, setFeel] = useState({ kind: 'cheer', n: 0 });
  const timer = useRef(null);
  const won = matched.length === PAIRS;

  useEffect(() => () => clearTimeout(timer.current), []);

  const flip = (c) => {
    if (open.length >= 2 || open.includes(c.id) || matched.includes(c.key)) return;
    const next = [...open, c.id];
    setOpen(next);
    if (c.kind === 'letter') speak(c.l.arabic_name);
    if (next.length < 2) return;
    setMoves((m) => m + 1);
    const [a, b] = next.map((id) => cards.find((x) => x.id === id));
    if (a.key === b.key) {
      setMatched((m) => [...m, a.key]); setOpen([]);
      setFeel((f) => ({ kind: 'cheer', n: f.n + 1 }));
      if (matched.length + 1 === PAIRS) { addStars(FINISH_STARS); toast(t('+{{n}} stars', { n: FINISH_STARS }), { icon: '★', duration: 1600 }); }
    } else {
      timer.current = setTimeout(() => setOpen([]), 950);
    }
  };
  const again = () => { clearTimeout(timer.current); setCards(deal()); setOpen([]); setMatched([]); setMoves(0); };

  return (
    <>
      <Hero back={{ to: '/kids', label: t('Kids corner') }} title={t('Match the pairs')} arabic="طابق الحروف"
        subtitle={t('Turn two cards. A letter and its name make a pair.')} />
      <div className="wrap narrow section stack">
        <div className="kids-mascot-row"><Mascot size={110} react={feel} /></div>
        <p className="small muted" data-testid="kids-match-info">{t('Pairs: {{n}} of {{total}} · Turns: {{m}}', { n: matched.length, total: PAIRS, m: moves })}</p>
        <div className="kids-memory" role="group" aria-label={t('Match the pairs')}>
          {cards.map((c) => {
            const up = open.includes(c.id) || matched.includes(c.key);
            return (
              <button key={c.id} type="button" className={`kids-card${up ? ' up' : ''}${matched.includes(c.key) ? ' done' : ''}`}
                data-key={c.key} data-kind={c.kind} aria-label={up ? (c.kind === 'letter' ? c.l.arabic : `${c.l.name}`) : t('Card')}
                aria-pressed={up} onClick={() => flip(c)}>
                {up
                  ? (c.kind === 'letter'
                    ? <span className="quran kids-face-ar" lang="ar">{c.l.arabic}</span>
                    : <span className="kids-face-name"><b>{c.l.name}</b><small>{c.l.urdu_name}</small></span>)
                  : <span className="kids-back" aria-hidden="true">★</span>}
              </button>
            );
          })}
        </div>
        {won && (
          <Card title={t('Well done!')}>
            <div className="stack">
              <p className="lead" data-testid="kids-match-won">{t('You found all pairs in {{m}} turns.', { m: moves })}</p>
              <button type="button" className="btn primary" onClick={again}>{t('Play again')}</button>
            </div>
          </Card>
        )}
      </div>
    </>
  );
}
