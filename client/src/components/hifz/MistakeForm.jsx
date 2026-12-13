import { useState } from 'react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';
import toast from 'react-hot-toast';
import { createMistake } from '../../services/hifzService';
import { AYAH_COUNTS, SURAH_NAMES } from '../../data/surahs';
import { MISTAKE_TYPES } from '../../data/mistakeTypes';
import { Card } from '../ui';

const EMPTY = { surah_num: 1, ayah_num: '', mistake_type: 'word', description: '' };

export default function MistakeForm() {
  const qc = useQueryClient();
  const { t } = useTranslation();
  const [form, setForm] = useState(EMPTY);
  const set = (k) => (e) => setForm((p) => ({ ...p, [k]: e.target.value }));
  const max = AYAH_COUNTS[form.surah_num - 1];

  const add = useMutation({
    mutationFn: createMistake,
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['mistakes'] });
      setForm((p) => ({ ...EMPTY, surah_num: p.surah_num }));
      toast.success(t('Mistake recorded'));
    },
    onError: (err) => toast.error(err.response?.data?.message || t('Could not save. Try again.')),
  });

  return (
    <Card title={t('Record a mistake')}>
      <form className="stack" onSubmit={(e) => { e.preventDefault(); add.mutate(form); }}>
        <div className="form-grid">
          <select className="input" aria-label={t('Surah')} dir="ltr" value={form.surah_num} onChange={set('surah_num')}>
            {SURAH_NAMES.map((name, i) => <option key={name} value={i + 1}>{i + 1}. {name}</option>)}
          </select>
          <input className="input" aria-label={t('Ayah')} type="number" inputMode="numeric" min="1" max={max} required
            placeholder={`${t('Ayah')} (1–${max})`} value={form.ayah_num} onChange={set('ayah_num')} />
          <select className="input" aria-label={t('Mistake type')} value={form.mistake_type} onChange={set('mistake_type')}>
            {Object.entries(MISTAKE_TYPES).map(([key, type]) => <option key={key} value={key}>{t(type.label)}</option>)}
          </select>
          <input className="input" aria-label={t('Note')} placeholder={t('Note (optional)')} maxLength={1000} dir="auto"
            value={form.description} onChange={set('description')} />
        </div>
        <button type="submit" className="btn primary" disabled={add.isPending}>{add.isPending ? t('Saving...') : t('Add')}</button>
      </form>
    </Card>
  );
}
