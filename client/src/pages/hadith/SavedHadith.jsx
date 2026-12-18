import { useSyncExternalStore } from 'react';
import { Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';
import { getSaved, subscribeSaved, loadHadith } from '../../services/hadith';
import HadithCard from '../../components/hadith/HadithCard';
import { Hero, Empty } from '../../components/ui';

function Saved({ book, n }) {
  const { data } = useQuery({ queryKey: ['hadith', book, n], queryFn: () => loadHadith(book, n), staleTime: Infinity });
  return data ? <HadithCard book={book} h={data} /> : <div className="skeleton" style={{ height: 140 }} />;
}

export default function SavedHadith() {
  const { t } = useTranslation();
  const saved = useSyncExternalStore(subscribeSaved, getSaved);
  return (
    <>
      <Hero back={{ to: '/hadith', label: t('Hadith') }} title={t('Saved hadith')} subtitle={t('Saved on this device.')} />
      <div className="wrap narrow section stack">
        {saved.length === 0 && (
          <Empty icon="bookmark" title={t('No saved hadith yet')} text={t('Tap the bookmark under a hadith to save it.')}>
            <Link to="/hadith" className="btn primary">{t('Read Hadith')}</Link>
          </Empty>
        )}
        {saved.map((s) => <Saved key={`${s.book}-${s.n}`} book={s.book} n={s.n} />)}
      </div>
    </>
  );
}
