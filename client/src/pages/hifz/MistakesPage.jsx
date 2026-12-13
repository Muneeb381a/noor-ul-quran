import { useState, useMemo } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';
import toast from 'react-hot-toast';
import { getMistakes, resolveMistake } from '../../services/hifzService';
import { SURAH_NAMES } from '../../data/surahs';
import { MISTAKE_TYPES } from '../../data/mistakeTypes';
import MistakeForm from '../../components/hifz/MistakeForm';
import { Hero, Chips, Card, Empty } from '../../components/ui';

export default function MistakesPage() {
  const qc = useQueryClient();
  const { t } = useTranslation();
  const { data: mistakes = [], isLoading } = useQuery({ queryKey: ['mistakes'], queryFn: getMistakes });
  const [filter, setFilter] = useState('all');
  const [sortBy, setSortBy] = useState('surah');

  const resolve = useMutation({
    mutationFn: resolveMistake,
    onSuccess: () => { qc.invalidateQueries({ queryKey: ['mistakes'] }); toast.success(t('Mistake resolved!')); },
    onError: () => toast.error(t('Could not save. Try again.')),
  });

  const groups = useMemo(() => {
    const list = mistakes.filter((m) => filter === 'all' || (filter === 'resolved') === Boolean(m.resolved));
    list.sort(sortBy === 'surah'
      ? (a, b) => a.surah_num - b.surah_num || a.ayah_num - b.ayah_num
      : (a, b) => new Date(b.created_at || 0) - new Date(a.created_at || 0));
    const map = new Map();
    list.forEach((m) => map.set(m.surah_num, [...(map.get(m.surah_num) || []), m]));
    return [...map];
  }, [mistakes, filter, sortBy]);

  const resolved = mistakes.filter((m) => m.resolved).length;

  return (
    <>
      <Hero back={{ to: '/hifz', label: t('Hifz Tracker') }} title={t('Mistakes Log')}
        subtitle={t('Review, practice and resolve your recitation mistakes.')} />
      <div className="wrap narrow section stack">
        <MistakeForm />

        <div className="row between">
          <Chips value={filter} onChange={setFilter} items={[
            { id: 'all', label: `${t('All')} (${mistakes.length})` },
            { id: 'pending', label: `${t('Pending')} (${mistakes.length - resolved})` },
            { id: 'resolved', label: `${t('Resolved')} (${resolved})` },
          ]} />
          <select className="input auto" aria-label={t('Sort')} value={sortBy} onChange={(e) => setSortBy(e.target.value)}>
            <option value="surah">{t('Sort by Surah')}</option>
            <option value="recent">{t('Sort by Recent')}</option>
          </select>
        </div>

        {isLoading && <div className="skeleton" />}
        {!isLoading && groups.length === 0 && (
          <Empty icon="check" title={mistakes.length ? t('Nothing in this filter') : t('No mistakes recorded yet')} />
        )}

        {groups.map(([surah, items]) => (
          <Card key={surah}>
            <div className="card-head" dir="ltr">
              <h2>{surah}. {SURAH_NAMES[surah - 1]}</h2>
              <span className="badge">{items.length}</span>
            </div>
            <div className="list">
              {items.map((m) => (
                <div key={m.id} className="row between" style={{ paddingBlock: '.6rem' }}>
                  <div className="grow">
                    <div className="row">
                      <strong className="small">{t('Ayah {{n}}', { n: m.ayah_num })}</strong>
                      <span className={`badge ${m.resolved ? 'green' : 'red'}`}>{t(MISTAKE_TYPES[m.mistake_type]?.label || 'Other')}</span>
                    </div>
                    {m.description && <p className="small muted" dir="auto">{m.description}</p>}
                  </div>
                  {m.resolved
                    ? <span className="badge green">{t('Resolved')}</span>
                    : <button type="button" className="btn" onClick={() => resolve.mutate(m.id)} disabled={resolve.isPending}>{t('Resolve')}</button>}
                </div>
              ))}
            </div>
          </Card>
        ))}
      </div>
    </>
  );
}
