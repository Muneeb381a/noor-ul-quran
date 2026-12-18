import { useRef, useState, useSyncExternalStore } from 'react';
import { useTranslation } from 'react-i18next';
import toast from 'react-hot-toast';
import { SURAH_NAMES, AYAH_COUNTS } from '../../data/surahs';
import { RECITERS, getReciter } from '../../data/reciters';
import {
  OFFLINE_AVAILABLE, getOffline, subscribeOffline, downloadSurah, deleteSurah, deleteAll, approxMB,
} from '../../services/offlineAudio';
import { Hero, Card, Icon } from '../../components/ui';

export default function DownloadsPage() {
  const { t } = useTranslation();
  const [reciterId, setReciterId] = useState(() => getReciter().id);
  const reciter = RECITERS.find((r) => r.id === reciterId) || RECITERS[0];
  const saved = useSyncExternalStore(subscribeOffline, getOffline)[reciter.id] || [];
  const [busy, setBusy] = useState(null); // {surah, done, total}
  const control = useRef({});
  const all = useRef(false);

  const fetchOne = async (surah) => {
    control.current = {};
    setBusy({ surah, done: 0, total: AYAH_COUNTS[surah - 1] });
    try {
      await downloadSurah(surah, { reciter, control: control.current, onProgress: (done, total) => setBusy({ surah, done, total }) });
      return !control.current.cancelled;
    } catch {
      toast.error(t('Could not save. Check your internet and try again.'));
      return false;
    } finally { setBusy(null); }
  };
  const fetchAll = async () => {
    const mb = Array.from({ length: 114 }, (_, i) => i + 1).filter((s) => !saved.includes(s)).reduce((sum, s) => sum + approxMB(s, reciter), 0);
    if (!window.confirm(t('This will save about {{mb}} MB on your phone. Continue?', { mb }))) return;
    all.current = true;
    for (let s = 1; s <= 114 && all.current; s++) {
      if (getOffline()[reciter.id]?.includes(s)) continue;
      if (!(await fetchOne(s))) break;
    }
    all.current = false;
  };
  const cancel = () => { all.current = false; control.current.cancelled = true; };
  const removeAll = async () => { if (window.confirm(t('Delete all saved recitations?'))) await deleteAll(); };

  return (
    <>
      <Hero back={{ to: '/quran', label: t('The Noble Quran') }} title={t('Offline Recitation')} arabic="التلاوة"
        subtitle={t('Save surahs on your phone to listen without internet.')} />
      <div className="wrap narrow section stack">
        {!OFFLINE_AVAILABLE ? (
          <p className="note" data-testid="offline-web">{t('Saving recitations is available in the Android app.')}</p>
        ) : (
          <>
            <Card>
              <div className="stack">
                <select className="input" aria-label={t('Reciter')} value={reciter.id} disabled={!!busy}
                  onChange={(e) => { localStorage.setItem('nq_reciter', e.target.value); setReciterId(e.target.value); }}>
                  {RECITERS.map((r) => <option key={r.id} value={r.id}>{r.name}</option>)}
                </select>
                <p className="small muted" data-testid="offline-count">{t('{{n}} of 114 surahs saved', { n: saved.length })}</p>
                <p className="small muted">{t('Each reciter is saved separately. The reciter you choose here is also the one used when you read.')}</p>
                <div className="row">
                  {busy
                    ? <button type="button" className="btn danger" onClick={cancel}><Icon name="stop" size={18} />{t('Stop')}</button>
                    : <button type="button" className="btn primary" onClick={fetchAll} disabled={saved.length === 114}><Icon name="download" size={18} />{t('Save all surahs')}</button>}
                  <button type="button" className="btn" onClick={removeAll} disabled={!saved.length || !!busy}>{t('Delete all')}</button>
                </div>
              </div>
            </Card>
            <Card>
              <div className="list">
                {SURAH_NAMES.map((name, i) => {
                  const n = i + 1;
                  const has = saved.includes(n);
                  const mine = busy?.surah === n;
                  return (
                    <div key={n} className="row between" data-testid={`dl-${n}`}>
                      <div className="grow">
                        <strong>{n}. {name}</strong>
                        <p className="small muted">
                          {mine ? t('Saving {{done}} of {{total}}', { done: busy.done, total: busy.total }) : has ? t('Saved') : t('About {{mb}} MB', { mb: approxMB(n, reciter) })}
                        </p>
                      </div>
                      {has
                        ? <button type="button" className="btn" disabled={!!busy} aria-label={`${t('Delete')}: ${name}`} onClick={() => deleteSurah(n, reciter)}>{t('Delete')}</button>
                        : <button type="button" className="btn" disabled={!!busy} aria-label={`${t('Save')}: ${name}`} onClick={() => fetchOne(n)}><Icon name="download" size={16} />{t('Save')}</button>}
                    </div>
                  );
                })}
              </div>
            </Card>
          </>
        )}
      </div>
    </>
  );
}
