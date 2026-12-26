import { useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';
import toast from 'react-hot-toast';
import { createLog } from '../../services/hifzService';
import { today } from '../../utils/dateHelpers';
import { AYAH_COUNTS, SURAH_NAMES } from '../../data/surahs';
import { LOG_TYPES } from '../../data/logTypes';
import { Hero, Card } from '../../components/ui';

const RATINGS = ['', 'Poor', 'Fair', 'Good', 'Great', 'Perfect'];
const RANGE = [
  ['surah_start', 'From Surah'], ['ayah_start', 'From Ayah'],
  ['surah_end', 'To Surah'], ['ayah_end', 'To Ayah'],
];

export default function NewLog() {
  const { t } = useTranslation();
  const qc = useQueryClient();
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const startType = LOG_TYPES[params.get('type')] ? params.get('type') : 'sabaq';
  const [form, setForm] = useState({
    log_date: today(), log_type: startType,
    surah_start: '', ayah_start: '', surah_end: '', ayah_end: '',
    quality_rating: 3, duration_min: '', notes: '',
  });
  const [errors, setErrors] = useState({});

  const setVal = (k, v) => { setForm((p) => ({ ...p, [k]: v })); setErrors((p) => ({ ...p, [k]: null })); };
  const set = (k) => (e) => setVal(k, e.target.value);

  const add = useMutation({
    mutationFn: createLog,
    onSuccess: () => {
      ['hifz-logs', 'hifz-log-count', 'streak'].forEach((key) => qc.invalidateQueries({ queryKey: [key] }));
      toast.success(t('Session logged!'));
      navigate('/hifz');
    },
    onError: (err) => toast.error(err.response?.data?.message || t('Could not save. Try again.')),
  });

  const validate = () => {
    const e = {};
    const ss = parseInt(form.surah_start), se = parseInt(form.surah_end);
    const as = parseInt(form.ayah_start), ae = parseInt(form.ayah_end);
    const maxAyah = (surah) => t('Max {{n}} ayahs', { n: AYAH_COUNTS[surah - 1] || '?' });
    if (!form.surah_start || ss < 1 || ss > 114) e.surah_start = t('Must be 1–114');
    if (!form.surah_end || se < 1 || se > 114) e.surah_end = t('Must be 1–114');
    if (ss && (!form.ayah_start || as < 1 || as > (AYAH_COUNTS[ss - 1] || 999))) e.ayah_start = maxAyah(ss);
    if (se && (!form.ayah_end || ae < 1 || ae > (AYAH_COUNTS[se - 1] || 999))) e.ayah_end = maxAyah(se);
    if (se < ss) e.surah_end = t('Cannot be less than start');
    if (se === ss && ae < as) e.ayah_end = t('Cannot be before start');
    return e;
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const found = validate();
    if (Object.keys(found).length) return setErrors(found);
    const { quality_rating, ...rest } = form;
    add.mutate({ ...rest, quality: quality_rating });
  };

  const surahName = (value) => SURAH_NAMES[Number(value) - 1];

  return (
    <>
      <Hero back={{ to: '/hifz', label: t('Hifz Tracker') }} title={t('Log Session')} />
      <form className="wrap narrow section stack" onSubmit={handleSubmit} noValidate>
        <div className="form-grid">
          {Object.entries(LOG_TYPES).map(([key, type]) => (
            <button key={key} type="button" aria-pressed={form.log_type === key}
              className={`choice${form.log_type === key ? ' active' : ''}`} onClick={() => setVal('log_type', key)}>
              <strong>{t(type.label)}</strong>
              <span className="small muted">{t(type.desc)}</span>
            </button>
          ))}
        </div>

        <Card>
          <div className="form-grid">
            <label className="field">
              <span>{t('Date')}</span>
              <input type="date" className="input" value={form.log_date} max={today()} onChange={set('log_date')} required />
            </label>
            <label className="field">
              <span>{t('Duration (minutes)')}</span>
              <input type="number" inputMode="numeric" min="1" max="480" className="input" placeholder="30" value={form.duration_min} onChange={set('duration_min')} />
            </label>
            {RANGE.map(([key, label]) => (
              <label key={key} className="field">
                <span>{t(label)}</span>
                <input type="number" inputMode="numeric" min="1" className="input" value={form[key]} onChange={set(key)}
                  aria-invalid={Boolean(errors[key])} />
                {errors[key]
                  ? <span className="error">{errors[key]}</span>
                  : key.startsWith('surah') && surahName(form[key]) && <span className="muted" dir="ltr">{surahName(form[key])}</span>}
              </label>
            ))}
          </div>
        </Card>

        <Card>
          <div className="stack">
            <div className="field">
              <span>{t('Quality Rating')}</span>
              <div className="row">
                <div className="stars" dir="ltr">
                  {[1, 2, 3, 4, 5].map((n) => (
                    <button key={n} type="button" className={n <= form.quality_rating ? 'on' : ''}
                      aria-label={`${n}/5`} aria-pressed={form.quality_rating === n} onClick={() => setVal('quality_rating', n)}>★</button>
                  ))}
                </div>
                <span className="small muted">{t(RATINGS[form.quality_rating])}</span>
              </div>
            </div>
            <label className="field">
              <span>{t('Notes (optional)')}</span>
              <textarea className="input" rows={3} dir="auto" maxLength={1000} value={form.notes} onChange={set('notes')} />
            </label>
          </div>
        </Card>

        <button type="submit" className="btn primary block" disabled={add.isPending}>
          {add.isPending ? t('Saving...') : t('Save Session')}
        </button>
      </form>
    </>
  );
}
