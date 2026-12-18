import { useState, useSyncExternalStore } from 'react';
import { useTranslation } from 'react-i18next';
import toast from 'react-hot-toast';
import { getBook, getSaved, subscribeSaved, isSaved, toggleSaved, translationOf, translationLang } from '../../services/hadith';
import { shareAyah } from '../../utils/shareAyah';
import { useLang } from '../../context/LanguageContext';
import { Icon } from '../ui';

const clip = (text, max) => (text.length > max ? `${text.slice(0, max).trim()}…` : text);

export default function HadithCard({ book, h, flash }) {
  const { t } = useTranslation();
  const { lang } = useLang();
  const saved = useSyncExternalStore(subscribeSaved, getSaved);
  const [full, setFull] = useState(false);
  const info = getBook(book);
  const text = translationOf(h, lang);
  const textLang = translationLang(h, lang);
  const reference = `${info.name} ${h.n}`;
  const long = h.arabic.length > 420;
  const grades = h.grades.filter((g) => g.grade);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(`${h.arabic}\n\n${text}\n\n${reference}`);
      toast.success(t('Copied'));
    } catch { toast.error(t('Could not copy.')); }
  };
  const share = async () => {
    try {
      const result = await shareAyah({ arabic: clip(h.arabic, 800), translation: clip(text, 700), rtlTranslation: textLang === 'ur', reference });
      if (result === 'saved') toast.success(t('Image saved'));
    } catch (err) {
      if (err?.name !== 'AbortError' && !/cancel/i.test(err?.message || '')) toast.error(t('Could not share.'));
    }
  };

  return (
    <article className={`hadith${flash ? ' flash' : ''}`} data-hadith={h.n} id={`h${h.n}`}>
      <div className="row between">
        <span className="badge green" dir="ltr">{info.name} · {h.n}</span>
        {grades.length > 0 && <span className="badge gold" dir="ltr" title={grades.map((g) => `${g.name}: ${g.grade}`).join('\n')}>{grades[0].grade} ({grades[0].name})</span>}
      </div>
      <p className={`ar hadith-ar${long && !full ? ' clamp' : ''}`} lang="ar" dir="rtl">{h.arabic}</p>
      {long && <button type="button" className="chip" onClick={() => setFull(!full)}>{full ? t('Show less') : t('Read more')}</button>}
      {text && <p className={textLang === 'ur' ? 'ur' : 'en'} lang={textLang} dir={textLang === 'ur' ? 'rtl' : 'ltr'}>{text}</p>}
      {grades.length > 1 && (
        <p className="small muted" dir="ltr">{grades.map((g) => `${g.name}: ${g.grade}`).join(' · ')}</p>
      )}
      <div className="ayah-tools">
        <button type="button" className={`icon-btn${isSaved(saved, book, h.n) ? ' on' : ''}`} aria-pressed={isSaved(saved, book, h.n)}
          aria-label={`${t('Save hadith')} ${h.n}`} onClick={() => toggleSaved(book, h.n)}><Icon name="bookmark" size={18} /></button>
        <button type="button" className="icon-btn" aria-label={`${t('Copy hadith')} ${h.n}`} onClick={copy}><Icon name="copy" size={18} /></button>
        <button type="button" className="icon-btn" aria-label={`${t('Share hadith')} ${h.n}`} onClick={share}><Icon name="share" size={18} /></button>
      </div>
    </article>
  );
}
