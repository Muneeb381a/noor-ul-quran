import { useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';

// Every surah beside the reader on wide screens
export default function SurahSide({ surahs, current }) {
  const { t } = useTranslation();
  const list = useRef(null);

  // bring the open surah into view without moving the page itself
  useEffect(() => {
    const active = list.current?.querySelector('.active');
    if (active) list.current.scrollTop = active.offsetTop - list.current.offsetTop - 80;
  }, [surahs, current]);

  return (
    <nav className="surah-side" ref={list} aria-label={t('All Surahs')} dir="ltr">
      {surahs?.map((s) => (
        <Link key={s.number} to={`/quran/${s.number}`} className={s.number === current ? 'active' : undefined}>
          <span className="medal">{s.number}</span>
          <span className="grow">{s.englishName}</span>
          <span className="ar" lang="ar">{s.name.replace(/^\S+\s/, '')}</span>
        </Link>
      ))}
    </nav>
  );
}
