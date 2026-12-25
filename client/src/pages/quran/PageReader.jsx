import { useState, useEffect, useMemo, useSyncExternalStore } from 'react';
import { useParams, Link, Navigate, useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { useQuery } from '@tanstack/react-query';
import { getPage } from '../../services/quranService';
import { useAudio } from '../../hooks/useAudio';
import { stripBismillah, toArabicDigits, PAGE_COUNT } from '../../utils/quranHelpers';
import { getBookmarks, subscribeBookmarks, isBookmarked, toggleBookmark } from '../../services/bookmarks';
import { getReaderPrefs, subscribeReaderPrefs } from '../../services/readerPrefs';
import { saveLastRead } from '../../services/lastRead';
import NoteSheet from '../../components/quran/NoteSheet';
import { getNotes, subscribeNotes, findNote } from '../../services/notes';
import SurahTitle from '../../components/quran/SurahTitle';
import { Icon, Empty } from '../../components/ui';

// The Quran read page by page, the way the printed Madinah mushaf is laid out
export default function PageReader() {
  const { n } = useParams();
  const page = Number(n);
  if (!Number.isInteger(page) || page < 1 || page > PAGE_COUNT) return <Navigate to="/quran" replace />;
  return <Page key={page} page={page} />;
}

function Page({ page }) {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const prefs = useSyncExternalStore(subscribeReaderPrefs, getReaderPrefs);
  const bookmarks = useSyncExternalStore(subscribeBookmarks, getBookmarks);
  const { play, playAll, stop, currentAyah, playingAll } = useAudio();
  const [selected, setSelected] = useState(null); // the ayah that was tapped
  const [jump, setJump] = useState('');
  const notes = useSyncExternalStore(subscribeNotes, getNotes);
  const [noting, setNoting] = useState(false);

  const { data, isLoading, isError, refetch } = useQuery({ queryKey: ['page', page], queryFn: () => getPage(page), staleTime: Infinity });

  // The ayat of the page, grouped by surah in reading order
  const groups = useMemo(() => {
    const out = [];
    (data?.ayahs || []).forEach((ayah) => {
      let g = out[out.length - 1];
      if (!g || g.surah.number !== ayah.surah.number) { g = { surah: ayah.surah, ayahs: [] }; out.push(g); }
      g.ayahs.push(ayah);
    });
    return out;
  }, [data]);

  const first = data?.ayahs?.[0];
  useEffect(() => {
    if (!first) return;
    saveLastRead({ surah: first.surah.number, name: first.surah.englishName, total: first.surah.numberOfAyahs, ayah: first.numberInSurah });
  }, [first]);

  // The mushaf turns right to left: the left arrow goes on
  useEffect(() => {
    const onKey = (e) => {
      if (e.target.closest?.('input, select, textarea')) return;
      if (e.key === 'ArrowLeft' && page < PAGE_COUNT) navigate(`/quran/page/${page + 1}`);
      if (e.key === 'ArrowRight' && page > 1) navigate(`/quran/page/${page - 1}`);
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [page, navigate]);

  const go = (e) => {
    e.preventDefault();
    const target = Number(jump);
    if (Number.isInteger(target) && target >= 1 && target <= PAGE_COUNT) navigate(`/quran/page/${target}`);
    setJump('');
  };

  const sel = selected && data?.ayahs?.find((a) => a.number === selected);
  const marked = sel && isBookmarked(bookmarks, sel.surah.number, sel.numberInSurah);
  const playing = sel && currentAyah === sel.number;

  return (
    <>
      <header className="page-head">
        <div className="wrap row between">
          <Link to="/quran" className="icon-btn" aria-label={t('All Surahs')}><Icon name="back" size={20} className="flip" /></Link>
          <div className="center">
            <strong>{t('Page {{n}} of {{c}}', { n: page, c: PAGE_COUNT })}</strong>
            {first && <div className="small muted">{t('Juz')} {first.juz} · {first.surah.englishName}</div>}
          </div>
          <form className="jump" onSubmit={go} dir="ltr">
            <input className="input" type="number" min="1" max={PAGE_COUNT} inputMode="numeric" value={jump}
              onChange={(e) => setJump(e.target.value)} placeholder={t('Page')} aria-label={t('Go to page')} />
          </form>
        </div>
      </header>

      <div className="wrap mushaf-wrap">
        {isLoading && <div className="skeleton" style={{ height: 420 }} />}
        {isError && (
          <Empty icon="alert" title={t('Could not load. Check your connection.')}>
            <button type="button" className="btn" onClick={() => refetch()}>{t('Try again')}</button>
          </Empty>
        )}

        {groups.length > 0 && (
          <article className="mushaf" dir="rtl">
            {groups.map((g) => (
              <section key={g.surah.number + '-' + g.ayahs[0].numberInSurah}>
                {g.ayahs[0].numberInSurah === 1 && (
                  <>
                    <SurahTitle name={g.surah.name} caption={`${g.surah.englishName} · ${g.surah.numberOfAyahs} ${t('Ayahs')}`} />
                    {g.surah.number !== 1 && g.surah.number !== 9 && <p className="quran bismillah" lang="ar">بِسۡمِ ٱللَّهِ ٱلرَّحۡمَٰنِ ٱلرَّحِيمِ</p>}
                  </>
                )}
                <p className="quran mushaf-text" lang="ar" style={{ fontSize: Math.max(22, prefs.size - 6) }}>
                  {g.ayahs.map((a) => (
                    <span key={a.number} data-ayah={a.numberInSurah} role="button" tabIndex={0}
                      className={`mv${selected === a.number ? ' picked' : ''}${currentAyah === a.number ? ' playing' : ''}`}
                      onClick={() => setSelected(selected === a.number ? null : a.number)}
                      onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); setSelected(a.number); } }}>
                      {a.numberInSurah === 1 ? stripBismillah(a.text, g.surah.number) : a.text}{' '}
                      <span className="ayah-end">﴿{toArabicDigits(a.numberInSurah)}﴾</span>{' '}
                    </span>
                  ))}
                </p>
              </section>
            ))}
          </article>
        )}

        <nav className="page-nav" dir="ltr" aria-label={t('Pages')}>
          {page > 1 ? <Link to={`/quran/page/${page - 1}`} className="btn">← {t('Previous page')}</Link> : <span />}
          {page < PAGE_COUNT ? <Link to={`/quran/page/${page + 1}`} className="btn primary">{t('Next page')} →</Link> : <span />}
        </nav>
      </div>

      {noting && sel && (
        <NoteSheet surah={sel.surah.number} ayah={sel.numberInSurah} onClose={() => setNoting(false)}
          ayahText={sel.numberInSurah === 1 ? stripBismillah(sel.text, sel.surah.number) : sel.text} />
      )}

      <aside className="page-bar" aria-live="polite">
        {sel ? (
          <>
            <span className="grow"><strong>{sel.surah.englishName} {sel.numberInSurah}</strong></span>
            <button type="button" className={`icon-btn${playing ? ' on' : ''}`} onClick={() => (playing ? stop() : play(sel.number))}
              aria-label={playing ? t('Stop') : t('Play ayah {{n}}', { n: sel.numberInSurah })}><Icon name={playing ? 'stop' : 'volume'} size={18} /></button>
            <button type="button" className={`icon-btn${marked ? ' on' : ''}`} aria-pressed={Boolean(marked)}
              aria-label={t('Bookmark ayah {{n}}', { n: sel.numberInSurah })}
              onClick={() => toggleBookmark({ surah: sel.surah.number, ayah: sel.numberInSurah, text: sel.numberInSurah === 1 ? stripBismillah(sel.text, sel.surah.number) : sel.text })}>
              <Icon name="bookmark" size={18} /></button>
            <button type="button" className={`icon-btn${findNote(notes, sel.surah.number, sel.numberInSurah) ? ' on' : ''}`} onClick={() => setNoting(true)}
              aria-label={t('Note on ayah {{n}}', { n: sel.numberInSurah })}><Icon name="note" size={18} /></button>
            <Link className="btn" to={`/quran/${sel.surah.number}?ayah=${sel.numberInSurah}`}><Icon name="book" size={16} />{t('Translation and tafsir')}</Link>
          </>
        ) : (
          <>
            <span className="grow small muted">{t('Tap an ayah')}</span>
            <button type="button" className="btn gold" disabled={!data}
              onClick={() => (playingAll ? stop() : playAll(data.ayahs.map((a) => a.number)))}>
              <Icon name={playingAll ? 'stop' : 'play'} size={16} />{playingAll ? t('Stop') : t('Play page')}
            </button>
          </>
        )}
      </aside>
    </>
  );
}
