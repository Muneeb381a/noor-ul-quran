import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { SURAH_NAMES } from '../../data/surahs';
import { loadPlan, savePlan, startPlan, goalToday, locate, lastAyah, dayIndex, TOTAL } from '../../services/khatam';
import { Hero, Card, Icon } from '../../components/ui';

const PRESETS = [7, 15, 30, 60, 90];

export default function KhatamPage() {
  const { t } = useTranslation();
  const [plan, setPlan] = useState(loadPlan);
  const [days, setDays] = useState(30);

  const update = (next) => { savePlan(next); setPlan(next); };
  const name = (n) => SURAH_NAMES[n - 1];

  if (!plan) {
    return (
      <>
        <Hero back={{ to: '/quran', label: t('All Surahs') }} title={t('Khatam planner')} arabic="ختم القرآن"
          subtitle={t('Finish the whole Quran in the number of days you choose.')} />
        <div className="wrap narrow section stack">
          <Card title={t('In how many days?')}>
            <div className="stack">
              <div className="row">
                {PRESETS.map((n) => (
                  <button key={n} type="button" className={`chip${days === n ? ' active' : ''}`} onClick={() => setDays(n)}>{n}</button>
                ))}
              </div>
              <label className="field"><span>{t('Days')}</span>
                <input className="input" type="number" inputMode="numeric" min="1" max="365" dir="ltr" value={days}
                  onChange={(e) => setDays(e.target.value)} /></label>
              <p className="muted small">{t('About {{n}} ayat a day.', { n: Math.ceil(TOTAL / Math.max(1, Number(days) || 1)) })}</p>
              <button type="button" className="btn primary" onClick={() => update(startPlan(Number(days) || 30))}>{t('Start the plan')}</button>
            </div>
          </Card>
        </div>
      </>
    );
  }

  const goal = goalToday(plan);
  const from = locate(plan.done);
  const to = lastAyah(goal);
  const finished = plan.done >= TOTAL;
  const owed = Math.max(0, goal - plan.done);
  const percent = Math.round((plan.done / TOTAL) * 100);
  const day = Math.min(plan.days, dayIndex(plan) + 1);

  return (
    <>
      <Hero back={{ to: '/quran', label: t('All Surahs') }} title={t('Khatam planner')} arabic="ختم القرآن"
        subtitle={finished ? t('Alhamdulillah, you finished the Quran!') : t('Day {{d}} of {{n}}', { d: day, n: plan.days })} />
      <div className="wrap narrow section stack">
        <Card>
          <div className="stack">
            <div className="bar" role="progressbar" aria-valuenow={percent} aria-valuemin="0" aria-valuemax="100" aria-label={t('Progress')}>
              <i style={{ width: `${percent}%` }} />
            </div>
            <p className="muted small">{t('{{n}} of {{total}} ayat · {{p}}%', { n: plan.done, total: TOTAL, p: percent })}</p>
            {!finished && (
              <>
                <h3>{owed > 0 ? t("Today's reading") : t('Today is done. Well done!')}</h3>
                {owed > 0 && (
                  <p dir="ltr" className="grow">
                    <strong>{name(from.surah)} {from.surah}:{from.ayah}</strong> → <strong>{name(to.surah)} {to.surah}:{to.ayah}</strong>
                  </p>
                )}
                {plan.done < goal - Math.ceil(TOTAL / plan.days) && (
                  <p className="note">{t("You are behind. The plan keeps today's goal; read as much as you can.")}</p>
                )}
                <div className="row">
                  <Link to={`/quran/${from.surah}?ayah=${from.ayah}`} className="btn primary"><Icon name="book" size={18} />{t('Read now')}</Link>
                  {owed > 0 && <button type="button" className="btn" onClick={() => update({ ...plan, done: goal })}>{t("I read today's portion")}</button>}
                </div>
              </>
            )}
            <div className="row between">
              <button type="button" className="btn" onClick={() => update({ ...plan, done: Math.max(0, plan.done - Math.ceil(TOTAL / plan.days)) })} disabled={!plan.done}>{t('Undo a day')}</button>
              <button type="button" className="btn danger" onClick={() => window.confirm(t('Delete this plan?')) && update(null)}>{t('Delete plan')}</button>
            </div>
          </div>
        </Card>
      </div>
    </>
  );
}
