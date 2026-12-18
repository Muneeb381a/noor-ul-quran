import { useTranslation } from 'react-i18next';
import { getDueRevisions } from '../../utils/spacedRepetition';
import { LOG_TYPES } from '../../data/logTypes';
import { SURAH_NAMES } from '../../data/surahs';
import { today, formatDate } from '../../utils/dateHelpers';
import { Card } from '../ui';

// Sabaq comes back after 1, 3 and 7 days, sabaqi after 7 and 14, manzil after 30 and 90
export default function DueRevisions({ logs }) {
  const { t } = useTranslation();
  const due = getDueRevisions(logs || [], today());
  return (
    <Card title={t('Revise today')}>
      {due.length === 0
        ? <p className="muted">{t('Nothing is due for revision today.')}</p>
        : (
          <div className="list">
            {due.map((log) => {
              const type = LOG_TYPES[log.log_type] || LOG_TYPES.sabaq;
              return (
                <div key={log.id} className="row between toned" style={{ '--tone': type.tone, paddingBlock: '.5rem' }}>
                  <div className="grow">
                    <strong dir="ltr" style={{ display: 'block', textAlign: 'start' }}>
                      {SURAH_NAMES[log.surah_start - 1]} {log.surah_start}:{log.ayah_start} → {log.surah_end}:{log.ayah_end}
                    </strong>
                    <span className="small muted">{t('From your {{type}} on {{date}}', { type: t(type.label), date: formatDate(log.log_date, { day: 'numeric', month: 'short' }) })}</span>
                  </div>
                </div>
              );
            })}
          </div>
        )}
    </Card>
  );
}
