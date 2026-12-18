import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { DHIKR } from '../../data/dhikr';
import { loadCustom, saveCustom, loadCounts, saveCounts, addToday, loadDays, today, makeDhikr } from '../../services/tasbeeh';
import { Hero, Card, Chips, Icon, Sheet } from '../../components/ui';

function AddForm({ onSave, onClose }) {
  const { t } = useTranslation();
  const [form, setForm] = useState({ name: '', arabic: '', target: 33 });
  const set = (key) => (e) => setForm({ ...form, [key]: e.target.value });
  const submit = (e) => {
    e.preventDefault();
    if (form.name.trim() || form.arabic.trim()) onSave(makeDhikr({ ...form, name: form.name.trim() || form.arabic }));
  };
  return (
    <Sheet title={t('New tasbeeh')} onClose={onClose}>
      <form className="stack" onSubmit={submit}>
        <label className="field"><span>{t('Name')}</span>
          <input className="input" value={form.name} onChange={set('name')} maxLength={60} autoFocus placeholder={t('e.g. Durood Shareef')} /></label>
        <label className="field"><span>{t('Arabic or Urdu text (optional)')}</span>
          <input className="input" dir="auto" lang="ar" value={form.arabic} onChange={set('arabic')} maxLength={200} /></label>
        <label className="field"><span>{t('Count per round')}</span>
          <input className="input" type="number" inputMode="numeric" min="1" max="100000" dir="ltr" value={form.target} onChange={set('target')} /></label>
        <div className="row">
          {[33, 99, 100, 313, 1000].map((n) => (
            <button key={n} type="button" className={`chip${Number(form.target) === n ? ' active' : ''}`} onClick={() => setForm({ ...form, target: n })}>{n}</button>
          ))}
        </div>
        <button type="submit" className="btn primary" disabled={!form.name.trim() && !form.arabic.trim()}>{t('Save')}</button>
      </form>
    </Sheet>
  );
}

export default function TasbeehPage() {
  const { t } = useTranslation();
  const [custom, setCustom] = useState(loadCustom);
  const [counts, setCounts] = useState(loadCounts);
  const [todayTotal, setTodayTotal] = useState(() => loadDays()[today()] || 0);
  const [adding, setAdding] = useState(false);
  const all = [...DHIKR, ...custom];
  const [id, setId] = useState(DHIKR[0].id);
  const dhikr = all.find((d) => d.id === id) || all[0];
  const count = counts[dhikr.id] || 0;
  const rounds = Math.floor(count / dhikr.target);
  const inRound = count % dhikr.target;

  const save = (value) => {
    const next = { ...counts, [dhikr.id]: value };
    saveCounts(next);
    setCounts(next);
  };
  const tap = () => {
    // a short buzz per count, a long one when the round is complete
    navigator.vibrate?.((count + 1) % dhikr.target === 0 ? 300 : 20);
    save(count + 1);
    setTodayTotal(addToday(1));
  };
  const add = (item) => {
    const next = [...custom, item];
    saveCustom(next);
    setCustom(next);
    setId(item.id);
    setAdding(false);
  };
  const remove = () => {
    if (!window.confirm(t('Delete this tasbeeh?'))) return;
    const next = custom.filter((d) => d.id !== dhikr.id);
    saveCustom(next);
    setCustom(next);
    setId(DHIKR[0].id);
  };

  return (
    <>
      <Hero back={{ to: '/prayer', label: t('Prayer Times') }} title={t('Tasbeeh')} arabic="التسبيح" />
      <div className="wrap narrow section stack">
        <div className="row">
          <div className="grow"><Chips value={dhikr.id} onChange={setId} items={all.map((d) => ({ id: d.id, label: d.name }))} /></div>
          <button type="button" className="btn" onClick={() => setAdding(true)}><Icon name="plus" size={18} />{t('Add')}</button>
        </div>
        <Card>
          <div className="stack center">
            {dhikr.arabic && <p className="ar" lang="ar" dir="auto" style={{ fontSize: '1.6rem' }}>{dhikr.arabic}</p>}
            <button type="button" className="counter" onClick={tap} aria-label={t('Count')} dir="ltr"
              style={{ '--done': `${(inRound / dhikr.target) * 100}%` }}>
              <span><strong>{inRound}</strong><small>/ {dhikr.target}</small></span>
            </button>
            <p className="muted small">{t('Rounds: {{r}} · Total: {{n}}', { r: rounds, n: count })}</p>
            <p className="muted small">{t('Today, all tasbeeh: {{n}}', { n: todayTotal })}</p>
            <div className="row">
              <button type="button" className="btn" onClick={() => save(0)} disabled={!count}>{t('Reset')}</button>
              {dhikr.custom && <button type="button" className="btn danger" onClick={remove}>{t('Delete')}</button>}
            </div>
          </div>
        </Card>
      </div>
      {adding && <AddForm onSave={add} onClose={() => setAdding(false)} />}
    </>
  );
}
