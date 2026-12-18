import { useRef, useState, useSyncExternalStore } from 'react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import toast from 'react-hot-toast';
import { useAuth } from '../context/AuthContext';
import { getSyncStatus, subscribeSync, sync, replaceCloudCopy } from '../services/sync';
import { exportBackup, importBackup } from '../services/backup';
import { locale } from '../utils/dateHelpers';
import { Hero, Card, Icon } from '../components/ui';

export default function BackupPage() {
  const { t } = useTranslation();
  const { user } = useAuth();
  const status = useSyncExternalStore(subscribeSync, getSyncStatus);
  const input = useRef(null);
  const [busy, setBusy] = useState(false);

  const run = async (fn, done) => {
    setBusy(true);
    try { await fn(); if (done) toast.success(done); } catch (err) { toast.error(t(err.message) || t('Something went wrong.')); } finally { setBusy(false); }
  };
  const restore = (e) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file || !window.confirm(t('Restore this backup? It replaces the saved items on this device with the ones in the file.'))) return;
    run(async () => {
      await importBackup(file);
      window.location.reload();
    });
  };

  const last = status.lastAt && new Date(status.lastAt).toLocaleString(locale(), { dateStyle: 'medium', timeStyle: 'short' });

  return (
    <>
      <Hero back={{ to: '/', label: t('Home') }} title={t('Backup & sync')} arabic="النسخ الاحتياطي"
        subtitle={t('Keep your bookmarks, tasbeeh, plans and settings safe, and the same on every device.')} />
      <div className="wrap narrow section stack">
        <Card title={t('Sync between devices')}>
          <div className="stack">
            {!user ? (
              <>
                <p className="muted">{t('Sign in and your saved items follow you to every phone and computer.')}</p>
                <div className="row">
                  <Link to="/login" className="btn primary">{t('Sign In')}</Link>
                  <Link to="/register" className="btn">{t('Create account')}</Link>
                </div>
              </>
            ) : (
              <>
                <p className="row" role="status">
                  <Icon name={status.state === 'error' ? 'alert' : 'check'} size={18} />
                  <span>
                    {status.state === 'syncing' ? t('Syncing...')
                      : status.state === 'error' ? t('Could not sync. It will try again.')
                        : last ? t('Synced {{when}}', { when: last }) : t('Waiting to sync')}
                  </span>
                </p>
                <div className="row">
                  <button type="button" className="btn primary" disabled={busy || status.state === 'syncing'} onClick={() => run(() => sync())}>{t('Sync now')}</button>
                  <button type="button" className="btn" disabled={busy}
                    onClick={() => window.confirm(t('Replace the saved copy in your account with the data on this device?')) && run(replaceCloudCopy, t('Done'))}>
                    {t('Replace the cloud copy with this device')}
                  </button>
                </div>
                <p className="small muted">{t('Shared: bookmarks, saved hadith, tasbeeh, khatam plan, challenges, azkaar, reading position and settings. Your location and reminders stay on each device.')}</p>
              </>
            )}
          </div>
        </Card>

        <Card title={t('Backup file')}>
          <div className="stack">
            <p className="muted">{t('Save everything to a file, or restore it on a new phone. Works without an account.')}</p>
            <div className="row">
              <button type="button" className="btn" disabled={busy} onClick={() => run(async () => {
                if ((await exportBackup()) === 'saved') toast.success(t('File saved'));
              })}><Icon name="download" size={18} />{t('Save a backup')}</button>
              <button type="button" className="btn" disabled={busy} onClick={() => input.current?.click()}>{t('Restore a backup')}</button>
              <input ref={input} type="file" accept="application/json,.json" hidden onChange={restore} aria-label={t('Restore a backup')} />
            </div>
          </div>
        </Card>
      </div>
    </>
  );
}
