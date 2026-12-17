import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import toast from 'react-hot-toast';
import { saveQuran, isQuranSaved, offlineSupported } from '../../services/offline';
import { Icon } from '../ui';

export default function OfflineCard() {
  const { t } = useTranslation();
  const [saved, setSaved] = useState(isQuranSaved);
  const [progress, setProgress] = useState(null);

  if (!offlineSupported()) return null;

  const download = async () => {
    setProgress(0);
    try {
      await saveQuran(setProgress);
      setSaved(true);
      toast.success(t('The Quran is saved for offline reading.'));
    } catch {
      toast.error(t('Download failed. Check your connection and try again.'));
    } finally {
      setProgress(null);
    }
  };

  return (
    <div className="card">
      <div className="row between">
        <div className="row grow">
          <span className="tile"><Icon name={saved ? 'check' : 'download'} /></span>
          <div className="grow">
            <strong>{saved ? t('Available offline') : t('Read offline')}</strong>
            <p className="small muted">{t('Arabic text with English and Urdu translation. Audio needs a connection.')}</p>
          </div>
        </div>
        {!saved && (
          <button type="button" className="btn primary" onClick={download} disabled={progress !== null}>
            {progress === null ? t('Download') : `${Math.round(progress * 100)}%`}
          </button>
        )}
      </div>
      {progress !== null && <div className="progress"><i style={{ width: `${progress * 100}%` }} /></div>}
    </div>
  );
}
