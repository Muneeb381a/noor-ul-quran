import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { CHALLENGES } from '../data/challenges';
import { load, join, leave, toggleToday, cells, progress, isComplete, dayNumber, dateKey } from '../services/challenges';
import { Hero, Card, Icon } from '../components/ui';

function Joined({ challenge, entry, onToggle, onLeave }) {
  const { t } = useTranslation();
  const grid = cells(entry, challenge.days);
  const done = progress(entry, challenge.days);
  const complete = isComplete(entry, challenge.days);
  const today = dayNumber(entry);
  const over = today > challenge.days;
  const tickedToday = entry.done.includes(dateKey());

  return (
    <Card title={t(challenge.title)}>
      <div className="stack">
        <div className="bar" role="progressbar" aria-valuenow={done} aria-valuemin="0" aria-valuemax={challenge.days} aria-label={t(challenge.title)}>
          <i style={{ width: `${(done / challenge.days) * 100}%` }} />
        </div>
        <p className="small muted">{t('{{done}} of {{n}} days', { done, n: challenge.days })}</p>
        <div className="days" dir="ltr">
          {grid.map((c) => <span key={c.n} className={`day ${c.state}`} title={`${t('Day')} ${c.n}`}>{c.state === 'done' ? '✓' : c.n}</span>)}
        </div>
        {complete
          ? <p className="note green">{t('Mashaa Allah! You completed this challenge.')}</p>
          : !over && (
            <button type="button" className={`btn${tickedToday ? '' : ' primary'}`} aria-pressed={tickedToday} onClick={onToggle}>
              <Icon name="check" size={18} />{tickedToday ? t('Done today. Tap to undo') : t(challenge.task)}
            </button>
          )}
        {over && !complete && <p className="note">{t('The days are over. You can start again.')}</p>}
        <div className="row between">
          <span className="small muted">{!over && !complete ? t('Day {{d}} of {{n}}', { d: today, n: challenge.days }) : ''}</span>
          <button type="button" className="btn" onClick={onLeave}>{over || complete ? t('Start again') : t('Leave')}</button>
        </div>
      </div>
    </Card>
  );
}

export default function ChallengesPage() {
  const { t } = useTranslation();
  const [state, setState] = useState(load);
  const joined = CHALLENGES.filter((c) => state[c.id]);
  const available = CHALLENGES.filter((c) => !state[c.id]);

  return (
    <>
      <Hero back={{ to: '/', label: t('Home') }} title={t('Challenges')} arabic="التحديات"
        subtitle={t('Small daily habits for a few days. Tick each day when you have done it.')} />
      <div className="wrap narrow section stack">
        {joined.map((c) => (
          <Joined key={c.id} challenge={c} entry={state[c.id]}
            onToggle={() => setState(toggleToday(state, c.id))}
            onLeave={() => setState(leave(state, c.id))} />
        ))}
        {available.length > 0 && <h2 className="section-title">{joined.length ? t('More challenges') : t('Choose a challenge')}</h2>}
        <div className="grid">
          {available.map((c) => (
            <div key={c.id} className="card stack" style={{ gap: '.5rem' }}>
              <div className="row">
                <span className="tile"><Icon name={c.icon} /></span>
                <div className="grow">
                  <strong>{t(c.title)}</strong>
                  <p className="small muted">{t('{{n}} days', { n: c.days })}</p>
                </div>
              </div>
              <p className="small muted">{t(c.desc)}</p>
              <button type="button" className="btn primary" onClick={() => setState(join(state, c.id))}>{t('Join')}</button>
            </div>
          ))}
        </div>
      </div>
    </>
  );
}
