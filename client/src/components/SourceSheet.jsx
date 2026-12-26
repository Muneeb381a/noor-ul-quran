import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { useLang } from '../context/LanguageContext';
import { Sheet } from './ui';
import { sourceById, STATUS } from '../data/sources';

// "Who wrote this?" for the content on screen. rows: [label, source id, optional name to show instead of the registry's]
export default function SourceSheet({ rows, onClose }) {
  const { t } = useTranslation();
  const { lang } = useLang();
  const pick = (o) => (o && (o[lang] || o.en)) || '';
  return (
    <Sheet title={t('Source')} onClose={onClose}>
      <div className="source-rows">
        {rows.map(([label, id, name]) => {
          const s = sourceById(id);
          if (!s) return null;
          return (
            <div key={`${label}-${id}`} className="source-row">
              <div className="grow">
                <small>{t(label)}</small>
                <strong>{name || pick(s.by)}</strong>
              </div>
              <span className={`source-status ${s.status}`}>{pick(STATUS[s.status])}</span>
            </div>
          );
        })}
      </div>
      <Link to="/sources" className="btn primary block" onClick={onClose}>{t('Open all sources')}</Link>
    </Sheet>
  );
}
