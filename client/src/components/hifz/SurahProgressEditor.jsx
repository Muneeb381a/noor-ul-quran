import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import toast from 'react-hot-toast';
import { getProgress, updateProgress } from '../../services/hifzService';
import { SURAH_NAMES } from '../../data/surahs';
import { panel, heading, row, field, button } from './formStyles';

const STATUSES = {
  in_progress: 'In progress',
  memorized: 'Memorized',
  needs_revision: 'Needs revision',
  not_started: 'Not started',
};

export default function SurahProgressEditor() {
  const qc = useQueryClient();
  const [surah, setSurah] = useState(114);
  const [status, setStatus] = useState('memorized');
  const { data: progress = [] } = useQuery({ queryKey: ['hifz-progress'], queryFn: getProgress });
  const count = (s) => progress.filter(p => p.status === s).length;
  const current = progress.find(p => p.surah_num === surah)?.status || 'not_started';

  const save = useMutation({
    mutationFn: () => updateProgress(surah, { status }),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['hifz-progress'] });
      toast.success(`${SURAH_NAMES[surah - 1]}: ${STATUSES[status]}`);
    },
    onError: () => toast.error('Could not save. Try again.'),
  });

  return (
    <div style={panel}>
      <h3 style={heading}>Surah progress</h3>
      <div style={row}>
        <select aria-label="Surah" value={surah} onChange={e => setSurah(Number(e.target.value))} style={field}>
          {SURAH_NAMES.map((name, i) => <option key={name} value={i + 1}>{i + 1}. {name}</option>)}
        </select>
        <select aria-label="Status" value={status} onChange={e => setStatus(e.target.value)} style={field}>
          {Object.entries(STATUSES).map(([key, label]) => <option key={key} value={key}>{label}</option>)}
        </select>
        <button type="button" onClick={() => save.mutate()} disabled={save.isPending} style={button}>Save</button>
      </div>
      <p style={{ margin: '0.75rem 0 0', fontSize: '0.75rem', color: '#78716C' }}>
        {SURAH_NAMES[surah - 1]} is now: {STATUSES[current]}. Total: {count('memorized')} memorized, {count('in_progress')} in progress, {count('needs_revision')} need revision.
      </p>
    </div>
  );
}
