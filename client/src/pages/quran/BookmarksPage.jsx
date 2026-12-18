import { useSyncExternalStore } from 'react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { getBookmarks, subscribeBookmarks, toggleBookmark, setBookmarkNote } from '../../services/bookmarks';
import { SURAH_NAMES } from '../../data/surahs';
import { Hero, Icon, Empty } from '../../components/ui';

export default function BookmarksPage() {
  const { t } = useTranslation();
  const bookmarks = useSyncExternalStore(subscribeBookmarks, getBookmarks);

  return (
    <>
      <Hero back={{ to: '/quran', label: t('All Surahs') }} title={t('Bookmarks')} subtitle={t('Saved on this device.')} />
      <div className="wrap narrow section stack">
        {bookmarks.length === 0 && (
          <Empty icon="bookmark" title={t('No bookmarks yet')} text={t('Tap the bookmark icon under any ayah to save it.')}>
            <Link to="/quran" className="btn primary">{t('Read Quran')}</Link>
          </Empty>
        )}
        {bookmarks.map((b) => (
          <article key={`${b.surah}:${b.ayah}`} className="card stack" style={{ gap: '.5rem' }}>
            <div className="row between">
              <Link to={`/quran/${b.surah}?ayah=${b.ayah}`} className="badge green" dir="ltr">{SURAH_NAMES[b.surah - 1]} {b.surah}:{b.ayah}</Link>
              <button type="button" className="icon-btn on" onClick={() => toggleBookmark(b)} aria-label={t('Remove')}><Icon name="bookmark" size={18} /></button>
            </div>
            <Link to={`/quran/${b.surah}?ayah=${b.ayah}`}><p className="quran" lang="ar" style={{ fontSize: '1.5rem' }}>{b.text}</p></Link>
            <textarea className="input" rows={2} dir="auto" maxLength={500} aria-label={t('Your note')} placeholder={t('Add a note')}
              defaultValue={b.note || ''} onBlur={(e) => e.target.value !== (b.note || '') && setBookmarkNote(b.surah, b.ayah, e.target.value)} />
          </article>
        ))}
      </div>
    </>
  );
}
