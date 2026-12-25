import { useState, useSyncExternalStore } from 'react';
import { Link, useParams, Navigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import toast from 'react-hot-toast';
import { useSurah, useSurahs } from '../../hooks/useQuran';
import { useAudio } from '../../hooks/useAudio';
import { useLang } from '../../context/LanguageContext';
import { getKids, subscribeKids, markAyah, resetSurah, addStars } from '../../services/kids';
import { KIDS_SURAHS } from '../../data/kids';
import { SURAH_NAMES } from '../../data/surahs';
import { stripBismillah, toArabicDigits } from '../../utils/quranHelpers';
import { Hero, Card, Icon } from '../../components/ui';
import Mascot from '../../components/kids/Mascot';

const COMPLETE_STARS = 5;

function Learner({ num }) {
  const { t } = useTranslation();
  const { lang } = useLang();
  const k = useSyncExternalStore(subscribeKids, getKids);
  const { arabic, transEn, transUr } = useSurah(num);
  const { play, playRange, stop, currentAyah } = useAudio();
  const [loopFor, setLoopFor] = useState(null);
  const [feel, setFeel] = useState({ kind: 'cheer', n: 0 });
  const ayahs = arabic.data?.ayahs || [];
  const done = new Set(k.surahs[num] || []);
  const finished = ayahs.length > 0 && done.size >= ayahs.length;
  const trans = (lang === 'ur' ? transUr : transEn).data?.ayahs || [];

  const say = (a) => { stop(); setLoopFor(null); play(a.number); };
  const three = (a) => { stop(); setLoopFor(a.numberInSurah); playRange([a.number], { each: 3, rounds: 1, gap: 1 }); };
  const iSaid = (a) => {
    stop(); setLoopFor(null);
    const complete = markAyah(num, a.numberInSurah, ayahs.length);
    addStars(1); toast(t('+1 star'), { icon: '★', duration: 1200 });
    setFeel((f) => ({ kind: 'cheer', n: f.n + 1 }));
    if (complete) { addStars(COMPLETE_STARS); toast.success(t('Badge won! +{{n}} stars', { n: COMPLETE_STARS })); }
  };

  if (arabic.isLoading) return <div className="skeleton" />;
  if (arabic.isError) return <p className="note" role="alert">{t('Could not load this surah. Check your internet and try again.')}</p>;

  return (
    <div className="stack">
      <div className="kids-mascot-row"><Mascot size={120} react={feel} /></div>
      <p className="small muted" data-testid="kids-surah-progress">{t('{{n}} of {{total}} ayat said', { n: done.size, total: ayahs.length })}</p>
      {ayahs.map((a, i) => {
        const n = a.numberInSurah;
        const ok = done.has(n);
        return (
          <Card key={a.number} className={ok ? 'kids-ayah done' : 'kids-ayah'}>
            <div className="stack">
              <p className="quran" lang="ar" dir="rtl">{n === 1 ? stripBismillah(a.text, num) : a.text} <span className="ayah-end">﴿{toArabicDigits(n)}﴾</span></p>
              {trans[i]?.text && <p className="muted small" dir="auto">{trans[i].text}</p>}
              <div className="row">
                <button type="button" className={`btn${currentAyah === a.number && loopFor == null ? ' primary' : ''}`} onClick={() => say(a)}><Icon name="play" size={18} />{t('Listen')}</button>
                <button type="button" className={`btn${loopFor === n ? ' primary' : ''}`} onClick={() => three(a)}><Icon name="repeat" size={18} />{t('Listen 3 times')}</button>
                <button type="button" className={`btn${ok ? '' : ' gold'}`} onClick={() => iSaid(a)} disabled={ok} data-testid={`said-${n}`}>
                  <Icon name="check" size={18} />{ok ? t('Said') : t('I said it')}
                </button>
              </div>
            </div>
          </Card>
        );
      })}
      {finished && (
        <Card title={t('Masha Allah! You finished this surah.')}>
          <div className="row">
            <Link to="/kids/surahs" className="btn primary">{t('Choose another surah')}</Link>
            <button type="button" className="btn" onClick={() => resetSurah(num)}>{t('Start again')}</button>
          </div>
        </Card>
      )}
    </div>
  );
}

export default function KidsSurahs() {
  const { t } = useTranslation();
  const { n } = useParams();
  const k = useSyncExternalStore(subscribeKids, getKids);
  const { data: surahs } = useSurahs();
  if (n) {
    const num = Number(n);
    if (!KIDS_SURAHS.some((s) => s.n === num)) return <Navigate to="/kids/surahs" replace />;
    return (
      <>
        <Hero back={{ to: '/kids/surahs', label: t('Little surahs') }} title={SURAH_NAMES[num - 1]} arabic={surahs?.find((s) => s.number === num)?.name} />
        <div className="wrap narrow section"><Learner num={num} /></div>
      </>
    );
  }
  return (
    <>
      <Hero back={{ to: '/kids', label: t('Kids corner') }} title={t('Little surahs')} arabic="سور صغيرة" subtitle={t('Listen to each ayah, say it, then tap "I said it".')} />
      <div className="wrap narrow section stack">
        {KIDS_SURAHS.map((s) => {
          const total = surahs?.find((x) => x.number === s.n)?.numberOfAyahs;
          const done = (k.surahs[s.n] || []).length;
          const complete = total && done >= total;
          return (
            <Link key={s.n} to={`/kids/surahs/${s.n}`} className="card kids-row" style={{ '--tone': s.tone }}>
              <span className="kids-num">{s.n}</span>
              <span className="grow"><strong>{SURAH_NAMES[s.n - 1]}</strong>
                <span className="small muted" style={{ display: 'block' }}>{total ? t('{{n}} of {{total}} ayat said', { n: done, total }) : ''}</span></span>
              {complete ? <Icon name="star" size={22} /> : <Icon name="play" size={20} />}
            </Link>
          );
        })}
      </div>
    </>
  );
}
