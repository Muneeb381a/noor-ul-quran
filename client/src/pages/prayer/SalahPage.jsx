import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { PRAYERS } from '../../services/prayer';
import { loadSalah, setPrayer, FIVE, prayedCount, salahStreak, lastDays } from '../../services/salah';
import { dayKey } from '../../services/bedtime';
import { loadQaza, addOne, dropOne } from '../../services/qaza';
import { locale } from '../../utils/dateHelpers';
import { Hero, Card, Chips, Icon } from '../../components/ui';

const LABEL = Object.fromEntries(PRAYERS.map((p) => [p.id, p.label]));

export default function SalahPage() {
  const { t } = useTranslation();
  const [state, setState] = useState(loadSalah);
  const [offset, setOffset] = useState(0); // days back from today, 0..6
  const now = new Date();
  const date = new Date(now.getFullYear(), now.getMonth(), now.getDate() - offset, 12);
  const day = state.days[dayKey(date)] || {};
  const days30 = lastDays(state, 30);
  const total = days30.reduce((s, d) => s + d.prayed, 0);
  const jamaat = days30.reduce((s, d) => s + d.jamaat, 0);
  const streak = salahStreak(state);
  const [qazaNote, setQazaNote] = useState('');

  const mark = (id, value) => {
    const cur = day[id];
    setState(setPrayer(id, cur === value ? null : value, date));
    // a missed prayer becomes one owed prayer in the Qaza list, once
    // changing a missed prayer back takes it off the list again
    const nowMissed = cur !== value && value === 'm';
    if (nowMissed) { addOne(loadQaza(), id); setQazaNote(t('Added to your Qaza list.')); } else setQazaNote('');
    if (cur === 'm' && !nowMissed) dropOne(loadQaza(), id);
  };
  const dayLabel = (i) => (i === 0 ? t('Today') : i === 1 ? t('Yesterday') : new Date(now.getFullYear(), now.getMonth(), now.getDate() - i, 12).toLocaleDateString(locale(), { weekday: 'short', day: 'numeric' }));

  return (
    <>
      <Hero back={{ to: '/prayer', label: t('Prayer Times') }} title={t('Prayer Tracker')} arabic="متابعة الصلاة"
        subtitle={t('Mark each prayer, keep your streak and watch the month fill up.')} />
      <div className="wrap narrow section stack">
        <Card>
          <div className="grid small-cells" style={{ textAlign: 'center' }}>
            <div><strong style={{ fontSize: '1.8rem' }} data-testid="salah-streak">{streak}</strong><p className="small muted">{t('days in a row')}</p></div>
            <div><strong style={{ fontSize: '1.8rem' }} data-testid="salah-total">{total}</strong><p className="small muted">{t('prayers in 30 days')}</p></div>
            <div><strong style={{ fontSize: '1.8rem' }} data-testid="salah-jamaat">{total ? Math.round((jamaat / total) * 100) : 0}%</strong><p className="small muted">{t('in jamaat')}</p></div>
          </div>
        </Card>

        <Chips value={offset} onChange={setOffset} items={Array.from({ length: 7 }, (_, i) => ({ id: i, label: dayLabel(i) }))} />

        <Card title={`${t('Prayed')}: ${prayedCount(day)} / 5`}>
          <div className="stack">
            {FIVE.map((id) => (
              <div key={id} className="salah-row" data-testid="salah-row">
                <strong className="grow">{t(LABEL[id])}</strong>
                <button type="button" className={`btn${day[id] === 'j' ? ' primary' : ''}`} aria-pressed={day[id] === 'j'} aria-label={`${t(LABEL[id])}: ${t('In jamaat')}`} onClick={() => mark(id, 'j')}>{t('Jamaat')}</button>
                <button type="button" className={`btn${day[id] === 'p' ? ' primary' : ''}`} aria-pressed={day[id] === 'p'} aria-label={`${t(LABEL[id])}: ${t('Alone')}`} onClick={() => mark(id, 'p')}>{t('Alone')}</button>
                <button type="button" className={`btn${day[id] === 'm' ? ' danger' : ''}`} aria-pressed={day[id] === 'm'} aria-label={`${t(LABEL[id])}: ${t('Missed')}`} onClick={() => mark(id, 'm')}>{t('Missed')}</button>
              </div>
            ))}
            {qazaNote && <p className="note" data-testid="salah-qaza">{qazaNote} <Link to="/qaza">{t('Qaza Prayers')}</Link></p>}
          </div>
        </Card>

        <Card title={t('Last 30 days')}>
          <div className="stack">
            <div className="heat" data-testid="salah-heat" dir="ltr">
              {days30.map((d) => <span key={d.key} className={`heat-cell lv${d.prayed}`} title={`${d.key}: ${d.prayed}/5`} />)}
            </div>
            <p className="small muted"><Icon name="check" size={14} /> {t('Darker means more prayers on that day.')}</p>
          </div>
        </Card>
        <p className="small muted">{t('This tracker is private to you and only helps you stay regular. Allah knows best what is in the hearts.')}</p>
      </div>
    </>
  );
}
