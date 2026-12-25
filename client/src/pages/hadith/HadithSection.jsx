import { useEffect, useState } from 'react';
import { Link, Navigate, useParams, useSearchParams } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';
import { getBook, loadSection } from '../../services/hadith';
import HadithCard from '../../components/hadith/HadithCard';
import { Hero, Empty } from '../../components/ui';
import SourceNote from '../../components/SourceNote';

const PAGE = 25;

export default function HadithSection() {
  const { book: id, section } = useParams();
  const book = getBook(id);
  const info = book?.sections.find((s) => s.n === Number(section));
  if (!book || !info) return <Navigate to={book ? `/hadith/${id}` : '/hadith'} replace />;
  return <Reader key={`${id}-${section}`} book={book} info={info} />;
}

function Reader({ book, info }) {
  const { t } = useTranslation();
  const [params] = useSearchParams();
  const target = Number(params.get('n')) || null;
  const [shown, setShown] = useState(PAGE);
  const [flash, setFlash] = useState(target);
  const { data, isLoading, isError, refetch } = useQuery({
    queryKey: ['hadith-section', book.id, info.n], queryFn: () => loadSection(book.id, info.n), staleTime: Infinity,
  });

  // a hadith asked for by number is shown even if it is past the first page
  const targetIndex = data && target ? data.findIndex((h) => h.n === target) : -1;
  const visible = Math.max(shown, targetIndex + 5);
  useEffect(() => {
    if (!data || !target) return;
    document.getElementById(`h${target}`)?.scrollIntoView({ block: 'center' });
    const timer = setTimeout(() => setFlash(null), 2500);
    return () => clearTimeout(timer);
  }, [data, target]);

  const prev = book.sections.find((s) => s.n === info.n - 1);
  const next = book.sections.find((s) => s.n === info.n + 1);

  return (
    <>
      <Hero back={{ to: `/hadith/${book.id}`, label: book.name }} title={info.name} subtitle={`${info.first}–${info.last}`} />
      <div className="wrap narrow section stack">
        {isLoading && <><div className="skeleton" style={{ height: 160 }} /><div className="skeleton" style={{ height: 160 }} /></>}
        {isError && (
          <Empty icon="alert" title={t('Could not load. Check your connection.')}>
            <button type="button" className="btn" onClick={() => refetch()}>{t('Try again')}</button>
          </Empty>
        )}
        {data?.slice(0, visible).map((h) => <HadithCard key={h.n} book={book.id} h={h} flash={flash === h.n} />)}
        {data && visible < data.length && (
          <button type="button" className="btn" onClick={() => setShown(visible + PAGE)}>{t('Show more')} ({data.length - visible})</button>
        )}
        <div className="row between" dir="ltr">
          {prev ? <Link to={`/hadith/${book.id}/${prev.n}`} className="btn">← {t('Previous chapter')}</Link> : <span />}
          {next && <Link to={`/hadith/${book.id}/${next.n}`} className="btn primary">{t('Next chapter')} →</Link>}
        </div>
        <SourceNote ids={['hadith-data','hadith-translators']} />
      </div>
    </>
  );
}
