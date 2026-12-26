import { useState, useRef, useEffect, useCallback, useSyncExternalStore } from 'react';
import { useParams, useSearchParams, Link, Navigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { useSurah, useSurahs, useTajweed } from '../../hooks/useQuran';
import { useAudio } from '../../hooks/useAudio';
import { stripBismillah, toArabicDigits } from '../../utils/quranHelpers';
import { getBookmarks, subscribeBookmarks, isBookmarked, toggleBookmark } from '../../services/bookmarks';
import { RECITERS, getReciter } from '../../data/reciters';
import { saveLastRead } from '../../services/lastRead';
import TafsirSheet from '../../components/quran/TafsirSheet';
import SurahTitle from '../../components/quran/SurahTitle';
import SurahSide from '../../components/quran/SurahSide';
import { shareAyah } from '../../utils/shareAyah';
import { useLang } from '../../context/LanguageContext';
import toast from 'react-hot-toast';
import AudioProgress from '../../components/quran/AudioProgress';
import TajweedLegend from '../../components/quran/TajweedLegend';
import NoteSheet from '../../components/quran/NoteSheet';
import { getNotes, subscribeNotes, findNote } from '../../services/notes';
import RepeatSheet from '../../components/quran/RepeatSheet';
import { getAudioPrefs, subscribeAudioPrefs, RATES } from '../../services/audioPrefs';
import ReaderSettings from '../../components/quran/ReaderSettings';
import { getReaderPrefs, subscribeReaderPrefs, LINE_HEIGHTS } from '../../services/readerPrefs';
import { Icon, Translations, Empty } from '../../components/ui';
import SourceNote from '../../components/SourceNote';
import SourceSheet from '../../components/SourceSheet';

const STORAGE_KEY = (num) => `quran_progress_${num}`;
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
  const { lang } = useLang();
  const { arabic, transEn, transUr } = useSurah(num);
  const { data: surahs } = useSurahs();
  const { play, playAll, playRange, stop, seek, setRate, playingAll, currentAyah, position } = useAudio();
  const audioPrefs = useSyncExternalStore(subscribeAudioPrefs, getAudioPrefs);
  const notes = useSyncExternalStore(subscribeNotes, getNotes);
  const [noteFor, setNoteFor] = useState(null); // { surah, ayah, ayahText } while a note is open
  const [repeat, setRepeat] = useState(null); // { from, to } while the practice sheet is open

  const [showTrans, setShowTrans] = useState(() => localStorage.getItem('nq_reader_trans') !== 'off');
  const prefs = useSyncExternalStore(subscribeReaderPrefs, getReaderPrefs);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const tajweed = useTajweed(num, prefs.tajweed);

  const ayahRefs = useRef({});
  const [resumeAyah] = useState(() => savedAyah(num));
  const lastVisibleRef = useRef(resumeAyah); // furthest ayah read, never lowered by scrolling
  const [resumeDismissed, setResumeDismissed] = useState(false);
  const [resumeFlash, setResumeFlash] = useState(null);
  const loaded = Boolean(arabic.data);
  const bookmarks = useSyncExternalStore(subscribeBookmarks, getBookmarks);
  const [tafsirAyah, setTafsirAyah] = useState(null);
  const [sel, setSel] = useState(null); // the ayah whose action bar is open
  const [sourceOpen, setSourceOpen] = useState(false);
  const [reciter, setReciter] = useState(() => getReciter().id);

  // Search results and bookmarks link straight to an ayah (?ayah=N)
  const [params] = useSearchParams();
  const target = Number(params.get('ayah')) || 0;
  // translations change the height of every ayah, so scroll only once they are in
  const settled = loaded && !transEn.isLoading && !transUr.isLoading;
  useEffect(() => {
    if (!settled || !target) return;
    // wait a frame so the page's own scroll-to-top has happened
    const id = setTimeout(() => {
      ayahRefs.current[target]?.scrollIntoView({ block: 'center' });
      setResumeFlash(target);
      setTimeout(() => setResumeFlash(null), 2500);
    }, 100);
    return () => clearTimeout(id);
  }, [settled, target]);

  const changeReciter = (id) => {
    stop();
    localStorage.setItem('nq_reciter', id);
    setReciter(id);
  };

  // Persist the furthest ayah once the text is on screen
  useEffect(() => {
    if (!loaded) return;
    const { englishName: name, numberOfAyahs: total } = arabic.data;
    saveLastRead({ surah: num, name, total, ayah: Math.max(lastVisibleRef.current, 1) });
    const obs = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          const ayahN = Number(entry.target.dataset.ayah);
          if (entry.isIntersecting && ayahN > lastVisibleRef.current) {
            lastVisibleRef.current = ayahN;
            localStorage.setItem(STORAGE_KEY(num), ayahN);
            saveLastRead({ surah: num, name, total, ayah: ayahN });
          }
        });
      },
      { threshold: 0.4 }
    );
    Object.values(ayahRefs.current).forEach((el) => el && obs.observe(el));
    return () => obs.disconnect();
  }, [num, loaded, arabic.data]);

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

  const share = async (ayah, i) => {
    const n = ayah.numberInSurah;
    const urdu = lang === 'ur';
    try {
      const result = await shareAyah({
        arabic: n === 1 ? stripBismillah(ayah.text, num) : ayah.text,
        translation: urdu ? urAyahs[i]?.text : enAyahs[i]?.text,
        rtlTranslation: urdu,
        reference: `${surah.englishName} ${num}:${n}`,
      });
      if (result === 'saved') toast.success(t('Image saved'));
    } catch (err) {
      if (err?.name !== 'AbortError' && !/cancel/i.test(err?.message || '')) toast.error(t('Could not share this ayah.'));
    }
  };

  const closeTafsir = useCallback(() => setTafsirAyah(null), []);
  const surah = arabic.data;
  const ayahs = surah?.ayahs || [];
  const selAyah = sel ? ayahs.find((a) => a.numberInSurah === sel) : null;
  const selText = selAyah ? (sel === 1 ? stripBismillah(selAyah.text, num) : selAyah.text) : '';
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
      <header className="reader-head">
        <Link to="/quran" className="back" aria-label={t('All Surahs')}><Icon name="back" size={20} className="flip" /></Link>
        <h1>{surah.englishName}</h1>
        <p>{surah.englishNameTranslation}</p>
      </header>

      <div className="reader">
        <SurahSide surahs={surahs} current={num} />

        <div className="mushaf" data-tsize={prefs.transSize} style={{ '--reader-lh': LINE_HEIGHTS[prefs.lineHeight] }}>
        <div className="mushaf-inner">
        <SurahTitle name={surah.name}
          caption={`${surah.revelationType === 'Meccan' ? t('Makki') : t('Madani')} · ${t('{{n}} Ayahs', { n: surah.numberOfAyahs })}`} />

        {!target && resumeAyah > 1 && !resumeDismissed && (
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
          <p className="quran bismillah" lang="ar">بِسۡمِ ٱللَّهِ ٱلرَّحۡمَٰنِ ٱلرَّحِيمِ</p>
        )}

        {prefs.tajweed && <TajweedLegend />}
        {prefs.tajweed && tajweed.isError && <p className="small muted center">{t('The colours could not be loaded. Check your connection.')}</p>}

        <div className="list">
          {ayahs.map((ayah, i) => {
            const n = ayah.numberInSurah;
            const playing = currentAyah === ayah.number;
            return (
              <article key={ayah.number} ref={(el) => { ayahRefs.current[n] = el; }} data-ayah={n}
                className={`ayah${playing ? ' playing' : resumeFlash === n ? ' flash' : ''}${sel === n ? ' selected' : ''}`}
                onClick={(e) => { if (!e.target.closest('button, a') && !window.getSelection()?.toString()) setSel(sel === n ? null : n); }}>
                <p className={`quran${prefs.tajweed && tajweed.data?.[n] ? ' tajweed' : ''}`} lang="ar" style={{ fontSize: prefs.size }}>
                  {prefs.tajweed && tajweed.data?.[n]
                    ? <span dangerouslySetInnerHTML={{ __html: tajweed.data[n] }} />
                    : (n === 1 ? stripBismillah(ayah.text, num) : ayah.text)} <span className="ayah-end">﴿{toArabicDigits(n)}﴾</span>
                </p>
                {findNote(notes, num, n) && (
                  <button type="button" className="ayah-note" dir="auto" onClick={() => setNoteFor({ surah: num, ayah: n, ayahText: n === 1 ? stripBismillah(ayah.text, num) : ayah.text })}>{findNote(notes, num, n).text}</button>
                )}
                {showTrans && <Translations en={prefs.lang !== 'ur' ? enAyahs[i]?.text : null} ur={prefs.lang !== 'en' ? urAyahs[i]?.text : null} />}
                <div className="ayah-meta">
                  <span className="ayah-no" dir="ltr">{num}:{n}</span>
                  {playing && <span className="ayah-now">{t('Playing')}</span>}
                  {showTrans && <button type="button" className="src-chip" onClick={() => setSourceOpen(true)}><Icon name="note" size={12} />{prefs.lang === 'ur' ? 'جالندھری' : 'Saheeh International'}</button>}
                </div>
              </article>
            );
          })}
        </div>

        {showTrans && <p className="small muted center" dir="ltr">{[prefs.lang !== 'ur' && 'Sahih International', prefs.lang !== 'en' && 'فتح محمد جالندھری'].filter(Boolean).join(' · ')}</p>}

        <div className="row between" dir="ltr">
          {num > 1 ? <Link to={`/quran/${num - 1}`} className="btn">← {t('Previous Surah')}</Link> : <span />}
          {num < 114 && <Link to={`/quran/${num + 1}`} className="btn primary">{t('Next Surah')} →</Link>}
        </div>
        </div>
        </div>

        {selAyah && !currentAyah && (
          <div className="action-bar" role="toolbar" aria-label={t('Ayah {{n}}', { n: sel })}>
            <button type="button" onClick={() => { setSel(null); play(selAyah.number); }} aria-label={t('Play ayah {{n}}', { n: sel })}><Icon name="play" size={18} />{t('Listen')}</button>
            <button type="button" onClick={() => setRepeat({ from: sel, to: sel })} aria-label={t('Repeat ayah {{n}}', { n: sel })}><Icon name="repeat" size={18} />{t('Repeat')}</button>
            <button type="button" className={isBookmarked(bookmarks, num, sel) ? 'on' : ''} aria-pressed={isBookmarked(bookmarks, num, sel)} aria-label={t('Bookmark ayah {{n}}', { n: sel })}
              onClick={() => toggleBookmark({ surah: num, ayah: sel, text: selText })}><Icon name="bookmark" size={18} />{t('Save')}</button>
            <button type="button" className={findNote(notes, num, sel) ? 'on' : ''} aria-label={t('Note on ayah {{n}}', { n: sel })}
              onClick={() => setNoteFor({ surah: num, ayah: sel, ayahText: selText })}><Icon name="note" size={18} />{t('Note')}</button>
            <button type="button" onClick={() => setTafsirAyah(sel)}><Icon name="book" size={18} />{t('Tafseer')}</button>
            <button type="button" onClick={() => share(selAyah, sel - 1)} aria-label={t('Share ayah {{n}}', { n: sel })}><Icon name="share" size={18} />{t('Share')}</button>
            <button type="button" className="ab-close" onClick={() => setSel(null)} aria-label={t('Close')}><Icon name="close" size={16} /></button>
          </div>
        )}

        <aside className={`player${selAyah && !currentAyah ? ' under-bar' : ''}`}>
          {currentAyah && (
            <AudioProgress position={position} playingAll={playingAll} onSeek={seek}
              ayahNumber={ayahs.find((a) => a.number === currentAyah)?.numberInSurah} />
          )}
          <button type="button" className="play" onClick={() => (playingAll || currentAyah ? stop() : playAll(ayahs.map((a) => a.number)))}>
            <Icon name={playingAll || currentAyah ? 'stop' : 'play'} size={18} /><span>{playingAll || currentAyah ? t('Stop') : t('Play All')}</span>
          </button>
          <label>
            <span className="sr-only">{t('Reciter')}</span>
            <select dir="ltr" value={reciter} onChange={(e) => changeReciter(e.target.value)}>
              {RECITERS.map((x) => <option key={x.id} value={x.id}>{x.name}</option>)}
            </select>
          </label>
          <button type="button" className="chip" dir="ltr" aria-label={t('Speed')} title={t('Speed')}
            onClick={() => setRate(RATES[(RATES.indexOf(audioPrefs.rate) + 1) % RATES.length])}>{audioPrefs.rate}×</button>
          {ayahs[0]?.page && <Link to={`/quran/page/${ayahs[0].page}`} className="chip">{t('Mushaf')}</Link>}
          <button type="button" className="icon-btn" onClick={() => { const n = ayahs.find((a) => a.number === currentAyah)?.numberInSurah || 1; setRepeat({ from: n, to: n }); }}
            aria-label={t('Repeat and practice')} title={t('Repeat and practice')}><Icon name="repeat" size={18} /></button>
          <button type="button" className={`chip${showTrans ? ' active' : ''}`} aria-pressed={showTrans} onClick={toggleTrans}>
            {t('Translation')}
          </button>
          <button type="button" className="icon-btn" onClick={() => setSettingsOpen(true)} aria-label={t('Reading settings')} title={t('Reading settings')}>
            <span dir="ltr">A<small>A</small></span>
          </button>
        </aside>

        {noteFor && <NoteSheet {...noteFor} onClose={() => setNoteFor(null)} />}
        {repeat && (
          <RepeatSheet count={ayahs.length} initialFrom={repeat.from} initialTo={repeat.to} onClose={() => setRepeat(null)}
            onStart={({ from, to, each, rounds, gap }) => {
              setRepeat(null);
              playRange(ayahs.slice(from - 1, to).map((a) => a.number), { each, rounds, gap });
            }} />
        )}
        <SourceNote ids={['quran-text','tr-sahih','tr-jalandhry','tajweed-colours','recitation']} />
        {settingsOpen && <ReaderSettings onClose={() => setSettingsOpen(false)} />}
        {sourceOpen && (
          <SourceSheet onClose={() => setSourceOpen(false)} rows={[
            ['Arabic text', 'quran-text'],
            ...(prefs.lang !== 'ur' ? [['English translation', 'tr-sahih']] : []),
            ...(prefs.lang !== 'en' ? [['Urdu translation', 'tr-jalandhry']] : []),
            ['Recitation', 'recitation', getReciter().name],
          ]} />
        )}
        {tafsirAyah && <TafsirSheet surah={num} ayah={tafsirAyah} onClose={closeTafsir} />}
      </div>
    </>
  );
}
