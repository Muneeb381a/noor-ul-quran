import { useState, useSyncExternalStore } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import toast from 'react-hot-toast';
import { getBookmarks, subscribeBookmarks, toggleBookmark, setBookmarkCollection } from '../../services/bookmarks';
import { getCollections, subscribeCollections, addCollection, renameCollection, removeCollection, NAME_MAX } from '../../services/collections';
import { getNotes, subscribeNotes, findNote } from '../../services/notes';
import NoteSheet from '../../components/quran/NoteSheet';
import { SURAH_NAMES } from '../../data/surahs';
import { Hero, Chips, Icon, Empty } from '../../components/ui';

export default function BookmarksPage() {
  const { t } = useTranslation();
  const bookmarks = useSyncExternalStore(subscribeBookmarks, getBookmarks);
  const collections = useSyncExternalStore(subscribeCollections, getCollections);
  const notes = useSyncExternalStore(subscribeNotes, getNotes);
  const [params] = useSearchParams();
  const [tab, setTab] = useState(params.get('tab') === 'notes' ? 'notes' : 'bookmarks');
  const [filter, setFilter] = useState('all'); // 'all' | 'none' | a collection id
  const [editing, setEditing] = useState(null); // { surah, ayah, ayahText } while a note is open
  const [adding, setAdding] = useState(false);
  const [name, setName] = useState('');

  const current = collections.find((c) => c.id === filter);
  const shown = bookmarks.filter((b) => filter === 'all' || (filter === 'none' ? !b.collection : b.collection === filter));

  const create = (e) => {
    e.preventDefault();
    const id = addCollection(name);
    if (!id) { toast.error(t('Pick a new name for the list.')); return; }
    setName(''); setAdding(false); setFilter(id);
  };
  const rename = () => {
    const next = window.prompt(t('New name for this list'), current.name);
    if (next !== null && !renameCollection(current.id, next)) toast.error(t('Pick a new name for the list.'));
  };
  const remove = () => {
    if (!window.confirm(t('Delete this list? The bookmarks in it stay saved.'))) return;
    removeCollection(current.id);
    setFilter('all');
  };

  const note = (surah, ayah, ayahText) => setEditing({ surah, ayah, ayahText });

  return (
    <>
      <Hero back={{ to: '/quran', label: t('All Surahs') }} title={t('Bookmarks and notes')} subtitle={t('Saved on this device.')} />
      <div className="wrap narrow section stack">
        <Chips value={tab} onChange={setTab} items={[
          { id: 'bookmarks', label: `${t('Bookmarks')} (${bookmarks.length})` },
          { id: 'notes', label: `${t('Notes')} (${notes.length})` },
        ]} />

        {tab === 'bookmarks' && (
          <>
            {bookmarks.length > 0 && (
              <div className="stack" style={{ gap: '.6rem' }}>
                <div className="row" style={{ gap: '.4rem' }}>
                  <Chips value={filter} onChange={setFilter} items={[
                    { id: 'all', label: t('All') },
                    ...collections.map((c) => ({ id: c.id, label: `${c.name} (${bookmarks.filter((b) => b.collection === c.id).length})` })),
                    ...(collections.length ? [{ id: 'none', label: t('No list') }] : []),
                  ]} />
                  <button type="button" className="chip" onClick={() => setAdding(!adding)} aria-expanded={adding}><Icon name="plus" size={14} /> {t('New list')}</button>
                </div>
                {adding && (
                  <form className="row" onSubmit={create}>
                    <input className="input" value={name} maxLength={NAME_MAX} autoFocus dir="auto" aria-label={t('Name of the list')}
                      placeholder={t('For example: Hifz, For dua')} onChange={(e) => setName(e.target.value)} />
                    <button type="submit" className="btn primary" disabled={!name.trim()}>{t('Create')}</button>
                  </form>
                )}
                {current && (
                  <div className="row small">
                    <button type="button" className="btn" onClick={rename}>{t('Rename')}</button>
                    <button type="button" className="btn" onClick={remove}>{t('Delete list')}</button>
                  </div>
                )}
              </div>
            )}

            {bookmarks.length === 0 && (
              <Empty icon="bookmark" title={t('No bookmarks yet')} text={t('Tap the bookmark icon under any ayah to save it.')}>
                <Link to="/quran" className="btn primary">{t('Read Quran')}</Link>
              </Empty>
            )}
            {bookmarks.length > 0 && shown.length === 0 && <p className="muted center">{t('Nothing in this list yet.')}</p>}

            {shown.map((b) => {
              const n = findNote(notes, b.surah, b.ayah);
              return (
                <article key={`${b.surah}:${b.ayah}`} className="card stack" style={{ gap: '.5rem' }}>
                  <div className="row between">
                    <Link to={`/quran/${b.surah}?ayah=${b.ayah}`} className="badge green" dir="ltr">{SURAH_NAMES[b.surah - 1]} {b.surah}:{b.ayah}</Link>
                    <div className="row" style={{ gap: '.2rem' }}>
                      <button type="button" className={`icon-btn${n ? ' on' : ''}`} onClick={() => note(b.surah, b.ayah, b.text)} aria-label={t('Note')}><Icon name="note" size={18} /></button>
                      <button type="button" className="icon-btn on" onClick={() => toggleBookmark(b)} aria-label={t('Remove')}><Icon name="bookmark" size={18} /></button>
                    </div>
                  </div>
                  <Link to={`/quran/${b.surah}?ayah=${b.ayah}`}><p className="quran" lang="ar" style={{ fontSize: '1.5rem' }}>{b.text}</p></Link>
                  {n && <button type="button" className="ayah-note" onClick={() => note(b.surah, b.ayah, b.text)} dir="auto">{n.text}</button>}
                  {collections.length > 0 && (
                    <label className="field">
                      <span className="small muted">{t('List')}</span>
                      <select className="input" value={b.collection || ''} aria-label={t('List')}
                        onChange={(e) => setBookmarkCollection(b.surah, b.ayah, e.target.value || null)}>
                        <option value="">{t('No list')}</option>
                        {collections.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
                      </select>
                    </label>
                  )}
                </article>
              );
            })}
          </>
        )}

        {tab === 'notes' && (
          <>
            {notes.length === 0 && (
              <Empty icon="note" title={t('No notes yet')} text={t('Tap the note icon under any ayah to write what you learned.')}>
                <Link to="/quran" className="btn primary">{t('Read Quran')}</Link>
              </Empty>
            )}
            {notes.map((n) => (
              <article key={`${n.surah}:${n.ayah}`} className="card stack" style={{ gap: '.5rem' }}>
                <div className="row between">
                  <Link to={`/quran/${n.surah}?ayah=${n.ayah}`} className="badge green" dir="ltr">{SURAH_NAMES[n.surah - 1]} {n.surah}:{n.ayah}</Link>
                  <button type="button" className="icon-btn on" onClick={() => note(n.surah, n.ayah, n.ayahText)} aria-label={t('Edit note')}><Icon name="note" size={18} /></button>
                </div>
                {n.ayahText && <Link to={`/quran/${n.surah}?ayah=${n.ayah}`}><p className="quran" lang="ar" style={{ fontSize: '1.4rem' }}>{n.ayahText}</p></Link>}
                <button type="button" className="ayah-note" onClick={() => note(n.surah, n.ayah, n.ayahText)} dir="auto">{n.text}</button>
                <span className="small muted" dir="ltr">{new Date(n.at).toLocaleDateString()}</span>
              </article>
            ))}
          </>
        )}
      </div>
      {editing && <NoteSheet {...editing} onClose={() => setEditing(null)} />}
    </>
  );
}
