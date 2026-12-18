import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { QAZA_PRAYERS, loadQaza, totalOwed, addDays, addOne, prayOne, undoOne, clearQaza } from '../../services/qaza';
import { Hero, Card, Icon, Stat } from '../../components/ui';

const LABELS = { fajr: 'Fajr', dhuhr: 'Dhuhr', asr: 'Asr', maghrib: 'Maghrib', isha: 'Isha', witr: 'Witr' };

export default function QazaPage() {
  const { t } = useTranslation();
  const [state, setState] = useState(loadQaza);
  const [days, setDays] = useState('');
  const [witr, setWitr] = useState(false);
  const owed = totalOwed(state);
  const percent = state.start ? Math.min(100, Math.round((state.prayed / state.start) * 100)) : 0;
  const n = Math.floor(Number(days));

  return (
    <>
      <Hero back={{ to: '/prayer', label: t('Prayer Times') }} title={t('Qaza Prayers')} arabic="قضاء الصلوات"
        subtitle={t('Keep count of the prayers you owe and tick them off as you make them up.')} />
      <div className="wrap narrow section stack">
        <div className="grid">
          <Stat icon="clock" value={owed} label={t('Prayers still owed')} />
          <Stat icon="check" value={state.prayed} label={t('Made up so far')} />
        </div>
        {state.start > 0 && (
          <>
            <div className="bar" role="progressbar" aria-valuenow={percent} aria-valuemin="0" aria-valuemax="100" aria-label={t('Made up so far')}><i style={{ width: `${percent}%` }} /></div>
            <p className="small muted">{t('{{p}}% made up', { p: percent })}</p>
          </>
        )}

        <Card title={t('Your prayers')}>
          <div className="list">
            {QAZA_PRAYERS.map((p) => (
              <div key={p} className="stack" style={{ gap: '.4rem' }} data-testid={`qaza-${p}`}>
                <div><strong>{t(LABELS[p])}</strong> <span className="muted" data-testid={`qaza-${p}-n`}>{state.owed[p]}</span></div>
                <div className="row" style={{ flexWrap: 'nowrap' }}>
                  <button type="button" className="btn" aria-label={`${t('Add one')}: ${t(LABELS[p])}`} onClick={() => setState(addOne(state, p))}><Icon name="plus" size={16} /></button>
                  <button type="button" className="btn primary grow" disabled={state.owed[p] < 1} aria-label={`${t('I prayed one')}: ${t(LABELS[p])}`} onClick={() => setState(prayOne(state, p))}>
                    <Icon name="check" size={16} />{t('I prayed one')}
                  </button>
                  <button type="button" className="btn" disabled={state.prayed < 1} aria-label={`${t('Undo')}: ${t(LABELS[p])}`} onClick={() => setState(undoOne(state, p))}><Icon name="back" size={16} className="flip" /></button>
                </div>
              </div>
            ))}
          </div>
        </Card>

        <Card title={t('Add missed days')}>
          <div className="stack">
            <p className="small muted">{t('Enter how many days of prayers you missed. One of each of the five prayers is added for every day.')}</p>
            <input className="input" type="number" min="0" max="36500" inputMode="numeric" dir="ltr" value={days} aria-label={t('Missed days')}
              onChange={(e) => setDays(e.target.value)} placeholder="30" />
            <label className="row" style={{ gap: '.5rem' }}>
              <input type="checkbox" checked={witr} onChange={(e) => setWitr(e.target.checked)} />
              <span>{t('Count Witr as well')}</span>
            </label>
            <button type="button" className="btn primary" disabled={!(n > 0)} onClick={() => { setState(addDays(state, n, witr)); setDays(''); }}>
              {t('Add')}
            </button>
          </div>
        </Card>

        <p className="note">{t('How to count and make up missed prayers can differ between schools. Please ask a scholar about your own case.')}</p>
        {state.start > 0 && (
          <button type="button" className="btn danger" onClick={() => window.confirm(t('Delete all qaza records?')) && setState(clearQaza())}>{t('Start over')}</button>
        )}
      </div>
    </>
  );
}
