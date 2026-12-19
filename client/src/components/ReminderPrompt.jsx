import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { usePrayerSettings } from '../hooks/usePrayer';
import { isNative } from '../services/platform';
import { Icon } from './ui';

const KEY = 'nq_remind_hidden';

// Android app only: reminders (and the azan) are off until the user turns them on, so say so on Home
export default function ReminderPrompt() {
  const { t } = useTranslation();
  const settings = usePrayerSettings();
  const [hidden, setHidden] = useState(() => localStorage.getItem(KEY) === '1');
  if (!isNative || settings.notify || hidden) return null;
  return (
    <div className="card link-card" data-testid="reminder-prompt">
      <span className="tile"><Icon name="bell" /></span>
      <Link to="/prayer" className="grow">
        <strong>{t('Prayer reminders and azan are off')}</strong>
        <p className="small muted">{t('Turn them on to hear the azan at every prayer time.')}</p>
      </Link>
      <button type="button" className="icon-btn" aria-label={t('Hide')} onClick={() => { localStorage.setItem(KEY, '1'); setHidden(true); }}><Icon name="close" size={16} /></button>
    </div>
  );
}
