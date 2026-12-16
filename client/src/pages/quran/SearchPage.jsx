import { useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';
import { searchQuran } from '../../services/quranService';
import { SURAH_NAMES } from '../../data/surahs';
import { Hero, Icon, Empty } from '../../components/ui';

const LIMIT = 50;

// The script of the query decides what is searched: Urdu letters, Arabic or English
function editionFor(query) {
  if (!/[؀-ۿ]/.test(query)) return { id: 'en.sahih', className: 'en', dir: 'ltr' };
  if (/[ٹپچڈڑژکگںھہۃیے]/.test(query)) return { id: 'ur.jalandhry', className: 'ur', dir: 'rtl' };
  return { id: 'quran-simple-clean', className: 'ar', dir: 'rtl' };
}

export default function SearchPage() {
  const { t } = useTranslation();
  const [params, setParams] = useSearchParams();
  const query = params.get('q') || '';
  const [input, setInput] = useState(query);
  const edition = editionFor(query);

  const { data: matches, isFetching, isError, refetch } = useQuery({
    queryKey: ['search', edition.id, query],
    queryFn: () => searchQuran(query, edition.id),
    enabled: query.length > 1,
    staleTime: Infinity,
  });

  const submit = (e) => {
    e.preventDefault();
    const q = input.trim();
    if (q.length > 1) setParams({ q }, { replace: true });
  };

  return (
    <>
      <Hero back={{ to: '/quran', label: t('All Surahs') }} title={t('Search the Quran')} />
      <div className="wrap narrow section stack">
        <form className="row" onSubmit={submit} role="search">
          <label className="search">
            <Icon name="search" size={18} />
            <input className="input" type="search" dir="auto" value={input} aria-label={t('Search the Quran')}
              placeholder={t('A word in English, Urdu or Arabic')} onChange={(e) => setInput(e.target.value)} />
          </label>
          <button type="submit" className="btn primary">{t('Search')}</button>
        </form>

        {isFetching && <div className="skeleton" />}
        {isError && (
          <Empty icon="alert" title={t('Could not load. Check your connection.')}>
            <button type="button" className="btn" onClick={() => refetch()}>{t('Try again')}</button>
          </Empty>
        )}
        {matches && !matches.length && <Empty title={t('No ayah found')} />}
        {matches?.length > 0 && (
          <p className="small muted">
            {t('{{n}} ayahs found', { n: matches.length })}
            {matches.length > LIMIT && ` · ${t('showing the first {{n}}', { n: LIMIT })}`}
          </p>
        )}
        {matches?.slice(0, LIMIT).map((m) => (
          <Link key={m.number} to={`/quran/${m.surah.number}?ayah=${m.numberInSurah}`} className="card">
            <span className="badge green" dir="ltr">{SURAH_NAMES[m.surah.number - 1]} {m.surah.number}:{m.numberInSurah}</span>
            <p className={edition.className} dir={edition.dir}>{m.text}</p>
          </Link>
        ))}
      </div>
    </>
  );
}
