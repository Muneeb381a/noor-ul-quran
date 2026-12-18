import { useTranslation } from 'react-i18next';
import { PRAYERS, savePrayerSettings } from '../services/prayer';
import { Card, Icon } from './ui';

const LIMIT = 30;

// Per-prayer adjustment in minutes, the local mosque's jamaat time and the reminder switch
export default function PrayerTuning({ settings }) {
  const { t } = useTranslation();
  const change = (key, id, value) => savePrayerSettings({ [key]: { ...settings[key], [id]: value } });
  const nudge = (id, step) => {
    const next = Math.max(-LIMIT, Math.min(LIMIT, (Number(settings.adjust?.[id]) || 0) + step));
    change('adjust', id, next);
  };

  return (
    <Card title={t('Fine-tune each prayer')}>
      <div className="stack">
        <p className="small muted">{t('Match your local mosque: shift a time by a few minutes, add the jamaat time, or switch a reminder off.')}</p>
        <div className="tuning">
          {PRAYERS.map((p) => {
            const minutes = Number(settings.adjust?.[p.id]) || 0;
            return (
              <div key={p.id} className="tuning-row">
                <strong>{t(p.label)}</strong>
                <div className="stepper" dir="ltr">
                  <button type="button" className="icon-btn" onClick={() => nudge(p.id, -1)} aria-label={`${t(p.label)} −1 ${t('min')}`} disabled={minutes <= -LIMIT}>−</button>
                  <output aria-label={`${t(p.label)} ${t('adjustment')}`}>{minutes > 0 ? `+${minutes}` : minutes} {t('min')}</output>
                  <button type="button" className="icon-btn" onClick={() => nudge(p.id, 1)} aria-label={`${t(p.label)} +1 ${t('min')}`} disabled={minutes >= LIMIT}>+</button>
                </div>
                {!p.notPrayer ? (
                  <>
                    <label className="jamaat">
                      <span className="sr-only">{`${t(p.label)} ${t('Jamaat time')}`}</span>
                      <input className="input" type="time" dir="ltr" value={settings.jamaat?.[p.id] || ''}
                        onChange={(e) => change('jamaat', p.id, e.target.value)} />
                    </label>
                    <button type="button" className={`icon-btn${settings.mute?.[p.id] ? '' : ' on'}`}
                      aria-pressed={!settings.mute?.[p.id]} aria-label={`${t(p.label)} ${t('reminder')}`}
                      onClick={() => change('mute', p.id, !settings.mute?.[p.id])}>
                      <Icon name="bell" size={18} />
                    </button>
                  </>
                ) : null}
              </div>
            );
          })}
        </div>
        <div className="row between small">
          <span className="muted">{t('Jamaat time')}: {t('shown beside each prayer')}</span>
          <button type="button" className="btn" onClick={() => savePrayerSettings({ adjust: {}, jamaat: {}, mute: {} })}>{t('Reset')}</button>
        </div>
      </div>
    </Card>
  );
}
