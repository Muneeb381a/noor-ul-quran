import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { useSurahs } from '../../hooks/useQuran';
import { JUZ_STARTS } from '../../data/reference';
import { PAGE_COUNT } from '../../utils/quranHelpers';
import OfflineCard from '../../components/quran/OfflineCard';
import { SURAH_NAMES } from '../../data/surahs';
import { getLastRead } from '../../services/lastRead';
import { Hero, Chips, Search, Empty, Icon } from '../../components/ui';

const Segment = ({ items, value, onChange }) => (
  <div className="seg wide" role="tablist">
    {items.map(([id, label]) => (
      <button key={id} type="button" role="tab" aria-selected={value === id} className={value === id ? 'on' : ''} onClick={() => onChange(id)}>{label}</button>
    ))}
  </div>
);

// Juz in which the first ayah of a surah falls
function juzOfSurah(n) {
  let juz = 1;
  JUZ_STARTS.forEach(([surah, ayah], i) => {
    if (surah < n || (surah === n && ayah === 1)) juz = i + 1;
  });
  return juz;
}

// First page of a juz in the Madinah mushaf: juz 1 starts on page 1, the others every 20 pages from page 22
const juzPage = (n) => (n === 1 ? 1 : 2 + 20 * (n - 1));

export default function QuranHome() {
  const navigate = useNavigate();
  const [pageNo, setPageNo] = useState('');
  const { data: surahs, isLoading, isError, refetch } = useSurahs();
  const { t } = useTranslation();
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState('all');
  const last = getLastRead();

  const q = search.trim().toLowerCase();
  const filtered = surahs?.filter((s) =>
    (filter === 'all' || filter === 'juz' || filter === 'page' || s.revelationType === filter) &&
    (!q || s.englishName.toLowerCase().includes(q) || s.name.includes(q) || String(s.number) === q)
  ) ?? [];

  return (
    <>
      <Hero title={t('The Noble Quran')} subtitle={t('114 Surahs · 6,236 Ayahs · 30 Juz')} actions={(
        <>
          <Link to="/quran/search" className="icon-btn round" aria-label={t('Search the Quran')}><Icon name="search" size={20} /></Link>
          <Link to="/quran/bookmarks" className="icon-btn round" aria-label={t('Bookmarks')}><Icon name="bookmark" size={20} /></Link>
        </>
      )} />
      <div className="wrap section stack quran-top">
        <Segment value={filter === 'juz' || filter === 'page' ? filter : 'all'} onChange={(v) => setFilter(v)}
          items={[['all', t('Surah')], ['juz', t('Juz')], ['page', t('Pages')]]} />
        {last && filter !== 'juz' && filter !== 'page' && (
          <Link to={`/quran/${last.surah}?ayah=${last.ayah}`} className="continue slim">
            <span className="medal">{last.surah}</span>
            <span className="grow"><small>{t('Continue reading')}</small><strong>{last.name} · {last.ayah}</strong></span>
            <span className="play sm" aria-hidden="true"><Icon name="arrow" className="flip" size={16} /></span>
          </Link>
        )}
        {filter !== 'juz' && filter !== 'page' && (
          <>
            <Search value={search} onChange={setSearch} placeholder={t('Search by name or number...')} />
            <Chips value={filter} onChange={setFilter} items={[
              { id: 'all', label: t('All Surahs') },
              { id: 'Meccan', label: t('Makki') },
              { id: 'Medinan', label: t('Madani') },
            ]} />
          </>
        )}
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

        {filter === 'page' && (
          <div className="stack">
            <form className="card row" dir="ltr" onSubmit={(e) => { e.preventDefault(); const n = Number(pageNo); if (Number.isInteger(n) && n >= 1 && n <= PAGE_COUNT) navigate(`/quran/page/${n}`); }}>
              <input className="input" type="number" min="1" max={PAGE_COUNT} inputMode="numeric" value={pageNo}
                onChange={(e) => setPageNo(e.target.value)} placeholder={t('Page 1 to {{c}}', { c: PAGE_COUNT })} aria-label={t('Go to page')} />
              <button type="submit" className="btn primary">{t('Open')}</button>
            </form>
            <p className="small muted">{t('Read the Quran as in the printed Madinah mushaf, 604 pages. Tap an ayah to listen or bookmark it.')}</p>
            <div className="grid small-cells" dir="ltr">
              {JUZ_STARTS.map((_, i) => (
                <Link key={i} to={`/quran/page/${juzPage(i + 1)}`} className="card" style={{ padding: '.85rem' }}>
                  <strong>{t('Juz')} {i + 1}</strong>
                  <div className="small muted">{t('Page')} {juzPage(i + 1)}</div>
                </Link>
              ))}
            </div>
          </div>
        )}

        <div className="grid" dir="ltr" hidden={filter === 'juz' || filter === 'page'}>
          {filtered.map((s) => (
            <Link key={s.number} to={`/quran/${s.number}`} className="card li-row">
              <div className="row" style={{ flexWrap: 'nowrap' }}>
                <span className="num">{s.number}</span>
                <div className="grow">
                  <strong>{s.englishName}</strong>
                  <div className="small muted">{s.numberOfAyahs} Ayahs · Juz {juzOfSurah(s.number)} · {s.revelationType === 'Meccan' ? 'Makki' : 'Madani'}</div>
                </div>
                <span className="ar" lang="ar" style={{ fontSize: '1.3rem', color: 'var(--primary)' }}>{s.name.replace(/^\S+\s/, '')}</span>
              </div>
            </Link>
          ))}
        </div>

        {surahs && filter !== 'juz' && filter !== 'page' && filtered.length === 0 && (
          <Empty title={t('No surah found')}>
            <button type="button" className="btn" onClick={() => { setSearch(''); setFilter('all'); }}>{t('Clear search')}</button>
          </Empty>
        )}
      </div>
    </>
  );
}
