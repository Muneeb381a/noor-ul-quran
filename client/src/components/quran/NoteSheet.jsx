import { useState, useSyncExternalStore } from 'react';
import { useTranslation } from 'react-i18next';
import { getNotes, subscribeNotes, findNote, saveNote, NOTE_MAX } from '../../services/notes';
import { SURAH_NAMES } from '../../data/surahs';
import { Sheet } from '../ui';

// Write, change or delete the note under one ayah
export default function NoteSheet({ surah, ayah, ayahText, onClose }) {
  const { t } = useTranslation();
  const notes = useSyncExternalStore(subscribeNotes, getNotes);
  const old = findNote(notes, surah, ayah);
  const [text, setText] = useState(old?.text || '');

  const save = () => { saveNote(surah, ayah, text, ayahText); onClose(); };
  const remove = () => { saveNote(surah, ayah, ''); onClose(); };

  return (
    <Sheet title={`${t('Note')} · ${SURAH_NAMES[surah - 1]} ${surah}:${ayah}`} onClose={onClose}>
      <div className="stack">
        {ayahText && <p className="quran" lang="ar" style={{ fontSize: '1.4rem' }}>{ayahText}</p>}
        <textarea className="input" rows={5} dir="auto" maxLength={NOTE_MAX} autoFocus value={text}
          aria-label={t('Your note')} placeholder={t('What did you learn or feel from this ayah?')} onChange={(e) => setText(e.target.value)} />
        <p className="small muted" dir="ltr">{text.length}/{NOTE_MAX}</p>
        <div className="row">
          <button type="button" className="btn primary" onClick={save} disabled={!text.trim() && !old}>{t('Save')}</button>
          {old && <button type="button" className="btn" onClick={remove}>{t('Delete')}</button>}
        </div>
      </div>
    </Sheet>
  );
}
