import { useState } from 'react';
import { Link, Navigate, useNavigate, useParams } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { getBook, sectionOf } from '../../services/hadith';
import { Hero, Search, Empty } from '../../components/ui';
import SourceNote from '../../components/SourceNote';

export default function HadithBook() {
  const { book: id } = useParams();
  const book = getBook(id);
  const { t } = useTranslation();
  const navigate = useNavigate();
  const [filter, setFilter] = useState('');
  const [number, setNumber] = useState('');
  if (!book) return <Navigate to="/hadith" replace />;

  // The old name "hadith 1:1" style is not used; a hadith is found by its number in this book
  const go = (e) => {
    e.preventDefault();
    const n = Number(number);
    const section = Number.isInteger(n) && sectionOf(book.id, n);
    if (section) navigate(`/hadith/${book.id}/${section.n}?n=${n}`);
    else setNumber('');
  };
  const q = filter.trim().toLowerCase();
  const sections = book.sections.filter((s) => !q || s.name.toLowerCase().includes(q) || String(s.n) === q);

  return (
    <>
      <Hero back={{ to: '/hadith', label: t('Hadith') }} title={book.name} arabic={book.arabic}
        subtitle={t('{{n}} hadith', { n: book.total.toLocaleString('en-US') })} />
      <div className="wrap narrow section stack">
        <form className="row" onSubmit={go}>
          <label className="grow field"><span className="sr-only">{t('Go to hadith number')}</span>
            <input className="input" type="number" inputMode="numeric" min="1" max={book.total} dir="ltr" value={number}
              placeholder={t('Go to hadith number')} onChange={(e) => setNumber(e.target.value)} /></label>
          <button type="submit" className="btn primary">{t('Go')}</button>
        </form>
        {book.sections.length > 1 && <Search value={filter} onChange={setFilter} placeholder={t('Search the chapters')} />}
        <div className="card flush list">
          {sections.map((s) => (
            <Link key={s.n} to={`/hadith/${book.id}/${s.n}`} className="item row between" dir="ltr">
              <span className="medal">{s.n}</span>
              <strong className="grow" style={{ textAlign: 'start' }}>{s.name}</strong>
              <span className="small muted">{s.first}–{s.last}</span>
            </Link>
          ))}
        </div>
        {sections.length === 0 && <Empty title={t('No chapter found')} />}
        <SourceNote ids={['hadith-data','hadith-translators']} />
      </div>
    </>
  );
}
