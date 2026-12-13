import { useState } from 'react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import toast from 'react-hot-toast';
import { createMistake } from '../../services/hifzService';
import { AYAH_COUNTS, SURAH_NAMES } from '../../data/surahs';
import { MISTAKE_TYPES } from '../../data/mistakeTypes';
import { panel, heading, row, field, button } from './formStyles';

const EMPTY = { surah_num: 1, ayah_num: '', mistake_type: 'word', description: '' };

export default function MistakeForm() {
  const qc = useQueryClient();
  const [form, setForm] = useState(EMPTY);
  const set = (k) => (e) => setForm(p => ({ ...p, [k]: e.target.value }));
  const max = AYAH_COUNTS[form.surah_num - 1];

  const add = useMutation({
    mutationFn: createMistake,
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['mistakes'] });
      setForm(p => ({ ...EMPTY, surah_num: p.surah_num }));
      toast.success('Mistake recorded');
    },
    onError: (err) => toast.error(err.response?.data?.message || 'Could not save. Try again.'),
  });

  const submit = (e) => { e.preventDefault(); add.mutate(form); };

  return (
    <form onSubmit={submit} style={panel}>
      <h3 style={heading}>Record a mistake</h3>
      <div style={row}>
        <select aria-label="Surah" value={form.surah_num} onChange={set('surah_num')} style={field}>
          {SURAH_NAMES.map((name, i) => <option key={name} value={i + 1}>{i + 1}. {name}</option>)}
        </select>
        <input aria-label="Ayah" type="number" min="1" max={max} required placeholder={`Ayah (1–${max})`}
          value={form.ayah_num} onChange={set('ayah_num')} style={{ ...field, width: 140 }} />
        <select aria-label="Mistake type" value={form.mistake_type} onChange={set('mistake_type')} style={field}>
          {Object.entries(MISTAKE_TYPES).map(([key, t]) => <option key={key} value={key}>{t.label}</option>)}
        </select>
        <input aria-label="Note" placeholder="Note (optional)" maxLength={1000}
          value={form.description} onChange={set('description')} style={{ ...field, flex: 1, minWidth: 180 }} />
        <button type="submit" disabled={add.isPending} style={button}>{add.isPending ? 'Saving...' : 'Add'}</button>
      </div>
    </form>
  );
}
