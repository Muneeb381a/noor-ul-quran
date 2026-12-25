import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { useLang } from '../context/LanguageContext';
import { sourceById } from '../data/sources';

// A small line saying where the content on this page comes from, linking to the full list
export default function SourceNote({ ids, extra }) {
  const { t } = useTranslation();
  const { lang } = useLang();
  const items = ids.map(sourceById).filter(Boolean);
  return (
    <p className="source-note small muted">
      <strong>{t('Source')}:</strong>{' '}
      {items.map((s, i) => (
        <span key={s.id}>{i > 0 && ' · '}<Link to={`/sources#${s.id}`}>{s.title[lang] || s.title.en}</Link></span>
      ))}
      {extra && <> · <span dir="ltr">{extra}</span></>}
      {' '}<Link to="/sources" className="source-more">{t('Details')}</Link>
    </p>
  );
}
