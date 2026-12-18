import { useQuery } from '@tanstack/react-query';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { loadHadith, getBook } from '../services/hadith';

const DAY = 86400000;
// Forty Hadith of Imam Nawawi (42 in this collection), one a day in turn
const numberOfDay = (date = new Date()) => 1 + (Math.floor(Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()) / DAY) % 42);

export default function HadithOfDay() {
  const { t } = useTranslation();
  const n = numberOfDay();
  const { data } = useQuery({ queryKey: ['hadith', 'nawawi', n], queryFn: () => loadHadith('nawawi', n), staleTime: Infinity, retry: 1 });
  if (!data) return null;
  const clip = (s, max) => (s.length > max ? `${s.slice(0, max).trim()}…` : s);
  return (
    <Link to={`/hadith/nawawi/1?n=${n}`} className="card hadith-day">
      <span className="eyebrow">{t('Hadith of the day')}</span>
      <p className="ar" lang="ar" dir="rtl">{clip(data.arabic, 260)}</p>
      <p className="en" lang="en" dir="ltr">{clip(data.eng, 320)}</p>
      <span className="small muted" dir="ltr">{getBook('nawawi').name} · {n}</span>
    </Link>
  );
}
