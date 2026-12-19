import { useSyncExternalStore } from 'react';
import { useTranslation } from 'react-i18next';
import toast from 'react-hot-toast';
import { getAzanState, subscribeAzan, playAzan, stopAzan, azanOn } from '../services/azan';
import { savePrayerSettings, PRAYERS } from '../services/prayer';
import { Card, Icon } from './ui';

// Azan on or off for every prayer at once, and a preview of what will play
export default function AzanCard({ settings }) {
  const { t } = useTranslation();
  const { info, playing } = useSyncExternalStore(subscribeAzan, getAzanState);
  const prayers = PRAYERS.filter((p) => !p.notPrayer);
  const allOn = prayers.every((p) => azanOn(settings, p.id));

  const preview = async (kind) => {
    if (playing === kind) return stopAzan();
    if (!(await playAzan(kind))) toast.error(t('Could not play the azan.'));
  };
  const setAll = () => savePrayerSettings({ azan: Object.fromEntries(prayers.map((p) => [p.id, !allOn])) });

  return (
    <Card title={t('Azan')}>
      <div className="stack">
        {!info?.azan ? (
          <p className="note">{t('Azan audio is not installed yet. Prayer reminders use a normal notification sound.')}</p>
        ) : (
          <>
            <p className="small muted">{t('Choose which prayers play the azan. The speaker button on each prayer above turns it on or off.')}</p>
            <div className="row">
              <button type="button" className="btn" onClick={() => preview('azan')}>
                <Icon name={playing === 'azan' ? 'stop' : 'play'} size={18} />{playing === 'azan' ? t('Stop') : t('Listen to the azan')}
              </button>
              {info.fajr && (
                <button type="button" className="btn" onClick={() => preview('fajr')}>
                  <Icon name={playing === 'fajr' ? 'stop' : 'play'} size={18} />{playing === 'fajr' ? t('Stop') : t('Listen to the Fajr azan')}
                </button>
              )}
              <button type="button" className={`btn${allOn ? ' danger' : ' primary'}`} onClick={setAll}>
                {allOn ? t('Azan off for all') : t('Azan for all prayers')}
              </button>
            </div>
            <p className="small muted">{t('The azan plays with the reminder. Your phone must not be on silent or Do Not Disturb.')}</p>
            {info.credit && <p className="small muted" dir="ltr">{info.credit}</p>}
          </>
        )}
      </div>
    </Card>
  );
}
