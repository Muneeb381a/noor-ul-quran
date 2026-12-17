import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { isNative } from '../services/platform';
import { exactAlarmsAllowed, openExactAlarmSetting } from '../services/notifications';

// Shown in the Android app until the user allows alarms at the exact time
export default function ExactAlarmHint() {
  const { t } = useTranslation();
  const [late, setLate] = useState(false);

  useEffect(() => {
    if (!isNative) return;
    const check = () => exactAlarmsAllowed().then((ok) => setLate(!ok));
    check();
    // the user returns here from the system settings
    document.addEventListener('visibilitychange', check);
    return () => document.removeEventListener('visibilitychange', check);
  }, []);

  if (!late) return null;
  return (
    <div className="row between">
      <p className="small muted grow">{t('Reminders may arrive a few minutes late.')}</p>
      <button type="button" className="btn" onClick={openExactAlarmSetting}>{t('Allow exact time')}</button>
    </div>
  );
}
