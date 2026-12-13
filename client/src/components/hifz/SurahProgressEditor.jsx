import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';
import toast from 'react-hot-toast';
import { getProgress, updateProgress } from '../../services/hifzService';
import { SURAH_NAMES } from '../../data/surahs';
import { Card } from '../ui';

const STATUSES = {
  in_progress: 'In progress',
  memorized: 'Memorized',
  needs_revision: 'Needs revision',
  not_started: 'Not started',
};

export default function SurahProgressEditor() {
  const qc = useQueryClient();
  const { t } = useTranslation();
  const [surah, setSurah] = useState(114);
  const [status, setStatus] = useState('memorized');
  const { data: progress = [] } = useQuery({ queryKey: ['hifz-progress'], queryFn: getProgress });
  const count = (s) => progress.filter((p) => p.status === s).length;
  const current = progress.find((p) => p.surah_num === surah)?.status || 'not_started';

  const save = useMutation({
    mutationFn: () => updateProgress(surah, { status }),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['hifz-progress'] });
      toast.success(`${SURAH_NAMES[surah - 1]}: ${t(STATUSES[status])}`);
    },
    onError: () => toast.error(t('Could not save. Try again.')),
  });

  return (
    <Card title={t('Surah progress')}>
      <div className="stack">
        <div className="form-grid">
          <select className="input" aria-label={t('Surah')} dir="ltr" value={surah} onChange={(e) => setSurah(Number(e.target.value))}>
            {SURAH_NAMES.map((name, i) => <option key={name} value={i + 1}>{i + 1}. {name}</option>)}
          </select>
          <select className="input" aria-label={t('Status')} value={status} onChange={(e) => setStatus(e.target.value)}>
            {Object.entries(STATUSES).map(([key, label]) => <option key={key} value={key}>{t(label)}</option>)}
          </select>
        </div>
        <button type="button" className="btn primary" onClick={() => save.mutate()} disabled={save.isPending}>{t('Save')}</button>
        <p className="small muted">
          {SURAH_NAMES[surah - 1]}: {t(STATUSES[current])} · {t('Memorized')} {count('memorized')} · {t('In progress')} {count('in_progress')} · {t('Needs revision')} {count('needs_revision')}
        </p>
      </div>
    </Card>
  );
}
