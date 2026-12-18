import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { ramadanInfo } from '../services/ramadan';
import { Icon } from './ui';

// Home banner for the month before Ramadan and for Ramadan itself
export default function RamadanBanner() {
  const { t } = useTranslation();
  const info = ramadanInfo();
  let text = null;
  if (info.phase === 'during') text = t('Ramadan Mubarak. Day {{d}} of {{n}}', { d: info.day, n: info.length });
  else if (info.phase === 'before' && info.daysUntil != null && info.daysUntil <= 30) text = t('Ramadan begins in {{n}} days', { n: info.daysUntil });
  else if (info.phase === 'eid') text = t('Eid Mubarak!');
  if (!text) return null;
  return (
    <Link to="/ramadan" className="card link-card" data-testid="ramadan-banner">
      <span className="tile"><Icon name="moon" /></span>
      <div className="grow"><strong>{text}</strong><p className="small muted">{t('Fasts, taraweeh, sehri and iftar')}</p></div>
      <Icon name="arrow" className="flip" />
    </Link>
  );
}
