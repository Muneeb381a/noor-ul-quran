import { useTranslation } from 'react-i18next';
import { Link } from 'react-router-dom';
import { TAJWEED_RULES } from '../../data/tajweedColors';

// What each colour in the coloured text means
export default function TajweedLegend() {
  const { t } = useTranslation();
  return (
    <details className="tj-legend card">
      <summary>{t('Tajweed colour key')}</summary>
      <ul className="tj-list">
        {TAJWEED_RULES.map((r) => (
          <li key={r.id}>
            <i className={`tj tj-${r.id} tj-dot`} aria-hidden="true" />
            <div><strong>{t(r.name)}</strong><p className="small muted">{t(r.body)}</p></div>
          </li>
        ))}
      </ul>
      <p className="small muted">{t('Colours come from the Quran.com text. Learn the rules properly with a teacher.')} <Link to="/learn/tajweed">{t('Tajweed lessons')}</Link></p>
    </details>
  );
}
