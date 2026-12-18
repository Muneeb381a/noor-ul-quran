import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { useSurahs } from '../../hooks/useQuran';
import { JUZ_STARTS } from '../../data/reference';
import { toArabicDigits } from '../../utils/quranHelpers';
import OfflineCard from '../../components/quran/OfflineCard';
import { SURAH_NAMES } from '../../data/surahs';
import { Hero, Chips, Search, Empty, Icon } from '../../components/ui';

// Juz in which the first ayah of a surah falls
function juzOfSurah(n) {
  let juz = 1;
  JUZ_STARTS.forEach(([surah, ayah], i) => {
    if (surah < n || (surah === n && ayah === 1)) juz = i + 1;
  });
  return juz;
}

export default function QuranHome() {
  const { data: surahs, isLoading, isError, refetch } = useSurahs();
  const { t } = useTranslation();
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState('all');

  const q = search.trim().toLowerCase();
  const filtered = surahs?.filter((s) =>
    (filter === 'all' || filter === 'juz' || s.revelationType === filter) &&
    (!q || s.englishName.toLowerCase().includes(q) || s.name.includes(q) || String(s.number) === q)
  ) ?? [];

  return (
    <>
      <Hero arabic="القرآن الكريم" title={t('The Noble Quran')} subtitle={t('114 Surahs · 6,236 Ayahs · 30 Juz')}>
        <div className="row">
          <Link to="/quran/search" className="btn gold"><Icon name="search" size={18} />{t('Search the Quran')}</Link>
          <Link to="/quran/bookmarks" className="btn on-hero"><Icon name="bookmark" size={18} />{t('Bookmarks')}</Link>
        </div>
      </Hero>
      <div className="toolbar">
        <div className="wrap row">
          <Search value={search} onChange={setSearch} placeholder={t('Search by name or number...')} />
          <Chips value={filter} onChange={setFilter} items={[
            { id: 'all', label: t('All Surahs') },
            { id: 'Meccan', label: t('Makki') },
            { id: 'Medinan', label: t('Madani') },
            { id: 'juz', label: t('Juz') },
          ]} />
        </div>
      </div>

      <div className="wrap section stack">
        <OfflineCard />

        {isLoading && <div className="grid">{Array.from({ length: 9 }, (_, i) => <div key={i} className="skeleton" />)}</div>}

        {isError && (
          <Empty icon="alert" title={t('Could not load. Check your connection.')}>
            <button type="button" className="btn" onClick={() => refetch()}>{t('Try again')}</button>
          </Empty>
        )}

        {filter === 'juz' && (
          <div className="grid small-cells" dir="ltr">
            {JUZ_STARTS.map(([surah, ayah], i) => (
              <Link key={i} to={`/quran/${surah}?ayah=${ayah}`} className="card" style={{ padding: '.85rem' }}>
                <strong>{t('Juz')} {i + 1}</strong>
                <div className="small muted">{SURAH_NAMES[surah - 1]} {surah}:{ayah}</div>
              </Link>
            ))}
          </div>
        )}

        <div className="grid" dir="ltr" hidden={filter === 'juz'}>
          {filtered.map((s) => (
            <Link key={s.number} to={`/quran/${s.number}`} className="card" style={{ padding: '.85rem' }}>
              <div className="row" style={{ flexWrap: 'nowrap' }}>
                <span className="medal ar">{toArabicDigits(s.number)}</span>
                <div className="grow">
                  <strong>{s.englishName}</strong>
                  <div className="small muted">{s.numberOfAyahs} Ayahs · Juz {juzOfSurah(s.number)} · {s.revelationType === 'Meccan' ? 'Makki' : 'Madani'}</div>
                </div>
                <span className="ar" lang="ar" style={{ fontSize: '1.3rem', color: 'var(--primary)' }}>{s.name.replace(/^\S+\s/, '')}</span>
              </div>
            </Link>
          ))}
        </div>

        {surahs && filter !== 'juz' && filtered.length === 0 && (
          <Empty title={t('No surah found')}>
            <button type="button" className="btn" onClick={() => { setSearch(''); setFilter('all'); }}>{t('Clear search')}</button>
          </Empty>
        )}
      </div>
    </>
  );
}
