import { useState, useRef, useEffect } from 'react';
import { useParams, Link, Navigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { useSurah } from '../../hooks/useQuran';
import { useAudio } from '../../hooks/useAudio';
import { stripBismillah, toArabicDigits } from '../../utils/quranHelpers';
import { Hero, Icon, Translations, Empty } from '../../components/ui';

const STORAGE_KEY = (num) => `quran_progress_${num}`;
const FONT_SIZES = [24, 28, 32, 38];
const savedAyah = (num) => Number(localStorage.getItem(STORAGE_KEY(num))) || 0;

export default function SurahPage() {
  const { surahNum } = useParams();
  const num = Number(surahNum);
  if (!Number.isInteger(num) || num < 1 || num > 114) return <Navigate to="/quran" replace />;
  // A new surah gets a fresh reader: no leftover audio, banner or position
  return <SurahReader key={num} num={num} />;
}

function SurahReader({ num }) {
  const { t } = useTranslation();
  const { arabic, transEn, transUr } = useSurah(num);
  const { play, playAll, stop, playingAll, currentAyah } = useAudio();

  const [showTrans, setShowTrans] = useState(() => localStorage.getItem('nq_reader_trans') !== 'off');
  const [fontSize, setFontSize] = useState(() => Number(localStorage.getItem('nq_reader_font')) || 28);

  const ayahRefs = useRef({});
  const [resumeAyah] = useState(() => savedAyah(num));
  const lastVisibleRef = useRef(resumeAyah); // furthest ayah read, never lowered by scrolling
  const [resumeDismissed, setResumeDismissed] = useState(false);
  const [resumeFlash, setResumeFlash] = useState(null);
  const loaded = Boolean(arabic.data);

  // Persist the furthest ayah once the text is on screen
  useEffect(() => {
    if (!loaded) return;
    const obs = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          const ayahN = Number(entry.target.dataset.ayah);
          if (entry.isIntersecting && ayahN > lastVisibleRef.current) {
            lastVisibleRef.current = ayahN;
            localStorage.setItem(STORAGE_KEY(num), ayahN);
          }
        });
      },
      { threshold: 0.4 }
    );
    Object.values(ayahRefs.current).forEach((el) => el && obs.observe(el));
    return () => obs.disconnect();
  }, [num, loaded]);

  const resume = () => {
    ayahRefs.current[resumeAyah]?.scrollIntoView({ behavior: 'smooth', block: 'center' });
    setResumeFlash(resumeAyah);
    setTimeout(() => setResumeFlash(null), 2000);
    setResumeDismissed(true);
  };

  const toggleTrans = () => {
    localStorage.setItem('nq_reader_trans', showTrans ? 'off' : 'on');
    setShowTrans(!showTrans);
  };
  // One button that steps through the sizes, so the toolbar fits a phone
  const nextFont = () => {
    const size = FONT_SIZES[(FONT_SIZES.indexOf(fontSize) + 1) % FONT_SIZES.length];
    localStorage.setItem('nq_reader_font', size);
    setFontSize(size);
  };

  const surah = arabic.data;
  const ayahs = surah?.ayahs || [];
  const enAyahs = transEn.data?.ayahs || [];
  const urAyahs = transUr.data?.ayahs || [];

  if (arabic.isLoading) {
    return <div className="wrap narrow section stack"><div className="skeleton" /><div className="skeleton" style={{ height: 200 }} /></div>;
  }
  if (arabic.isError) {
    return (
      <Empty icon="alert" title={t('Could not load. Check your connection.')}>
        <button type="button" className="btn" onClick={() => arabic.refetch()}>{t('Try again')}</button>
      </Empty>
    );
  }

  return (
    <>
      <Hero center back={{ to: '/quran', label: t('All Surahs') }} arabic={surah.name} title={surah.englishName}
        subtitle={`${surah.englishNameTranslation} · ${surah.revelationType === 'Meccan' ? t('Makki') : t('Madani')} · ${t('{{n}} Ayahs', { n: surah.numberOfAyahs })}`} />

      <div className="toolbar">
        <div className="wrap narrow row">
          <button type="button" className={`btn${playingAll ? ' primary' : ''}`} onClick={() => (playingAll ? stop() : playAll(ayahs.map((a) => a.number)))}>
            <Icon name={playingAll ? 'stop' : 'play'} size={16} />{playingAll ? t('Stop') : t('Play All')}
          </button>
          <button type="button" className={`chip${showTrans ? ' active' : ''}`} aria-pressed={showTrans} onClick={toggleTrans}>
            {t('Translation')}
          </button>
          <button type="button" className="icon-btn" onClick={nextFont} style={{ marginInlineStart: 'auto', fontWeight: 700 }}
            aria-label={`${t('Font size')} ${fontSize}`} title={t('Font size')}>
            <span dir="ltr">A<small>A</small></span>
          </button>
        </div>
      </div>

      <div className="wrap narrow section stack">
        {resumeAyah > 1 && !resumeDismissed && (
          <div className="note green row between">
            <span>{t('You last read up to ayah {{n}}', { n: resumeAyah })}</span>
            <span className="row">
              <button type="button" className="btn primary" onClick={resume}>{t('Resume')}</button>
              <button type="button" className="icon-btn" onClick={() => setResumeDismissed(true)} aria-label={t('Close')}><Icon name="close" size={16} /></button>
            </span>
          </div>
        )}

        {/* Al-Fatiha counts it as its first ayah; At-Tawbah has none */}
        {num !== 1 && num !== 9 && (
          <p className="card quran center" lang="ar" style={{ fontSize: '1.7rem' }}>بِسۡمِ ٱللَّهِ ٱلرَّحۡمَٰنِ ٱلرَّحِيمِ</p>
        )}

        <div className="card flush list">
          {ayahs.map((ayah, i) => {
            const n = ayah.numberInSurah;
            const playing = currentAyah === ayah.number;
            return (
              <article key={ayah.number} ref={(el) => { ayahRefs.current[n] = el; }} data-ayah={n}
                className={`ayah${playing ? ' playing' : resumeFlash === n ? ' flash' : ''}`}>
                <p className="quran" lang="ar" style={{ fontSize }}>
                  {n === 1 ? stripBismillah(ayah.text, num) : ayah.text} <span className="ayah-end">﴿{toArabicDigits(n)}﴾</span>
                </p>
                {showTrans && <Translations en={enAyahs[i]?.text} ur={urAyahs[i]?.text} />}
                <button type="button" className={`icon-btn${playing ? ' on' : ''}`}
                  onClick={() => (playing ? stop() : play(ayah.number))}
                  aria-label={playing ? t('Stop') : t('Play ayah {{n}}', { n })}>
                  <Icon name={playing ? 'stop' : 'volume'} size={18} />
                </button>
              </article>
            );
          })}
        </div>

        {showTrans && <p className="small muted center" dir="ltr">Sahih International · فتح محمد جالندھری</p>}

        <div className="row between" dir="ltr">
          {num > 1 ? <Link to={`/quran/${num - 1}`} className="btn">← {t('Previous Surah')}</Link> : <span />}
          {num < 114 && <Link to={`/quran/${num + 1}`} className="btn primary">{t('Next Surah')} →</Link>}
        </div>
      </div>
    </>
  );
}
