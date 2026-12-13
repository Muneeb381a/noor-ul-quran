import { useTranslation } from 'react-i18next';
import { LOG_TYPES } from '../../data/logTypes';
import { formatDate } from '../../utils/dateHelpers';
import { Empty } from '../ui';

export default function LogList({ logs, children }) {
  const { t } = useTranslation();
  if (!logs?.length) return <Empty icon="list" title={t('No sessions yet')}>{children}</Empty>;

  return (
    <div className="list">
      {logs.map((log) => {
        const type = LOG_TYPES[log.log_type] || LOG_TYPES.sabaq;
        return (
          <div key={log.id} className="row between toned" style={{ '--tone': type.tone, paddingBlock: '.6rem' }}>
            <div className="grow">
              <strong className="tone-text small">{t(type.label)}</strong>
              <p className="small" dir="ltr" style={{ textAlign: 'start' }}>Surah {log.surah_start}:{log.ayah_start} → {log.surah_end}:{log.ayah_end}</p>
              {log.notes && <p className="small muted" dir="auto">{log.notes}</p>}
            </div>
            <div className="small muted" style={{ textAlign: 'end' }}>
              <div>{formatDate(log.log_date, { day: 'numeric', month: 'short' })}</div>
              {log.quality > 0 && <div dir="ltr" style={{ color: 'var(--accent)' }} aria-label={`${log.quality}/5`}>{'★'.repeat(log.quality)}{'☆'.repeat(5 - log.quality)}</div>}
              {log.duration_min && <div>{t('{{n}} min', { n: log.duration_min })}</div>}
            </div>
          </div>
        );
      })}
    </div>
  );
}
