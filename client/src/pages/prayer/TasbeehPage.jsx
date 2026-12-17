import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { DHIKR } from '../../data/dhikr';
import { Hero, Card, Chips } from '../../components/ui';

function load() {
  try { return JSON.parse(localStorage.getItem('nq_tasbeeh')) || {}; } catch { return {}; }
}

export default function TasbeehPage() {
  const { t } = useTranslation();
  const [id, setId] = useState(DHIKR[0].id);
  const [counts, setCounts] = useState(load);
  const dhikr = DHIKR.find((d) => d.id === id);
  const count = counts[id] || 0;
  const rounds = Math.floor(count / dhikr.target);
  const inRound = count % dhikr.target;

  const save = (value) => {
    const next = { ...counts, [id]: value };
    localStorage.setItem('nq_tasbeeh', JSON.stringify(next));
    setCounts(next);
  };
  const tap = () => {
    // a short buzz per count, a long one when the target is reached
    navigator.vibrate?.((count + 1) % dhikr.target === 0 ? 300 : 20);
    save(count + 1);
  };

  return (
    <>
      <Hero back={{ to: '/prayer', label: t('Prayer Times') }} title={t('Tasbeeh')} arabic="التسبيح" />
      <div className="wrap narrow section stack">
        <Chips value={id} onChange={setId} items={DHIKR.map((d) => ({ id: d.id, label: d.name }))} />
        <Card>
          <div className="stack center">
            <p className="ar" lang="ar" style={{ fontSize: '1.6rem' }}>{dhikr.arabic}</p>
            <button type="button" className="counter" onClick={tap} aria-label={t('Count')} dir="ltr"
              style={{ '--done': `${(inRound / dhikr.target) * 100}%` }}>
              <span><strong>{inRound}</strong><small>/ {dhikr.target}</small></span>
            </button>
            <p className="muted small">{t('Rounds: {{r}} · Total: {{n}}', { r: rounds, n: count })}</p>
            <button type="button" className="btn" onClick={() => save(0)} disabled={!count}>{t('Reset')}</button>
          </div>
        </Card>
      </div>
    </>
  );
}
