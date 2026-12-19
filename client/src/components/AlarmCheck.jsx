import { useCallback, useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import toast from 'react-hot-toast';
import { isNative } from '../services/platform';
import { exactAlarmsAllowed, openExactAlarmSetting, notificationsAllowed, requestNativePermission, sendTestNotification } from '../services/notifications';
import { getAzanState } from '../services/azan';
import { Card, Icon } from './ui';

// Android only: shows why a reminder or the azan might not be heard, and sends a test one
export default function AlarmCheck() {
  const { t } = useTranslation();
  const [status, setStatus] = useState(null);
  const [sent, setSent] = useState(false);

  const check = useCallback(() => {
    Promise.all([notificationsAllowed(), exactAlarmsAllowed()])
      .then(([notifications, exact]) => setStatus({ notifications, exact, azan: !!getAzanState().info?.azan }))
      .catch(() => {});
  }, []);
  useEffect(() => {
    if (!isNative) return undefined;
    check();
    document.addEventListener('visibilitychange', check);
    return () => document.removeEventListener('visibilitychange', check);
  }, [check]);
  if (!isNative || !status) return null;

  const test = async (kind) => {
    const withAzan = await sendTestNotification(kind).catch(() => false);
    setSent(kind === 'azan' && withAzan ? 'azan' : 'plain');
    toast.success(t('A test notification will arrive in 5 seconds. Lock the screen to test it properly.'));
    check();
  };
  const row = (ok, text, fix) => (
    <div className="row between" data-testid="alarm-row" style={{ flexWrap: 'nowrap' }}>
      <span className="grow"><Icon name={ok ? 'check' : 'alert'} size={16} /> {text}</span>
      {!ok && fix}
    </div>
  );

  return (
    <Card title={t('Are my reminders working?')}>
      <div className="stack">
        {row(status.notifications, t('Notifications are allowed'),
          <button type="button" className="btn" onClick={() => requestNativePermission().then(check)}>{t('Allow')}</button>)}
        {row(status.exact, t('Reminders arrive at the exact time'),
          <button type="button" className="btn" onClick={openExactAlarmSetting}>{t('Allow exact time')}</button>)}
        {row(status.azan, t('Azan audio is installed'))}
        <div className="row">
          <button type="button" className="btn primary" onClick={() => test('azan')}><Icon name="volume" size={18} />{t('Test the azan now')}</button>
          <button type="button" className="btn" onClick={() => test('plain')}>{t('Test a normal reminder')}</button>
        </div>
        {sent && <p className="note" data-testid="alarm-sent">{sent === 'azan' ? t('Test sent with the azan sound.') : t('Test sent with the normal sound.')}</p>}
        <details>
          <summary className="small">{t('No sound? Try these')}</summary>
          <ul className="guide-list small" style={{ marginTop: '.5rem' }}>
            <li>{t('Raise the notification volume, and turn off silent mode and Do Not Disturb.')}</li>
            <li>{t('In Android settings, open this app, then Notifications, and make sure “Prayer azan” is on with sound.')}</li>
            <li>{t('In Android settings, open this app, then Battery, and choose “Unrestricted”. On Xiaomi, Oppo, Vivo, Huawei and Samsung phones, also allow “Autostart” or “Run in background”.')}</li>
            <li>{t('Open the app once a day so the next 30 days of reminders are queued.')}</li>
          </ul>
        </details>
      </div>
    </Card>
  );
}
