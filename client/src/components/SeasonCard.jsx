import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { seasonFor } from '../services/season';
import { Icon } from './ui';

// A Home card for Friday and the days around Eid
export default function SeasonCard() {
  const { t } = useTranslation();
  const s = seasonFor();
  if (!s) return null;
  return (
    <Link to={s.to} className="card link-card" data-testid="season-card">
      <span className="tile"><Icon name={s.icon} /></span>
      <div className="grow"><strong>{t(s.title)}</strong><p className="small muted">{t(s.sub)}</p></div>
      <Icon name="arrow" className="flip" />
    </Link>
  );
}
