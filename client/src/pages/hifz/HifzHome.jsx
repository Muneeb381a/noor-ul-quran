import { Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';
import { useStreak } from '../../hooks/useStreak';
import { getLogs, getLogCount } from '../../services/hifzService';
import { today } from '../../utils/dateHelpers';
import { getDueRevisions } from '../../utils/spacedRepetition';
import { LOG_TYPES } from '../../data/logTypes';
import LogList from '../../components/hifz/LogList';
import WeekChart from '../../components/hifz/WeekChart';
import DueRevisions from '../../components/hifz/DueRevisions';
import SurahProgressEditor from '../../components/hifz/SurahProgressEditor';
import { Hero, Card, Icon } from '../../components/ui';

export default function HifzHome() {
  const { t } = useTranslation();
  const { data: streak } = useStreak();
  // The latest 100 sessions feed the charts; the total comes from the server
  const { data: logs, isLoading } = useQuery({ queryKey: ['hifz-logs'], queryFn: () => getLogs(100) });
  const { data: totalSessions = 0 } = useQuery({ queryKey: ['hifz-log-count'], queryFn: getLogCount });
  const todayLogs = (logs || []).filter((l) => l.log_date === today());
  const dueCount = getDueRevisions(logs || [], today()).length;
  const PLAN = ['sabaq', 'sabaqi', 'manzil'];

  return (
    <>
      <Hero title={t('Hifz Tracker')} arabic="تتبع الحفظ"
        actions={<Link to="/hifz/new-log" className="icon-btn round" aria-label={t('Log Session')}><Icon name="plus" size={20} /></Link>} />

      <div className="wrap section stack">
        <div className="chips">
          <Link to="/hifz-revision" className="chip"><Icon name="calendar" size={16} />{t('Revision plan')}</Link>
          <Link to="/hifz-test" className="chip"><Icon name="target" size={16} />{t('Hifz Test')}</Link>
          <Link to="/hifz/mistakes" className="chip"><Icon name="alert" size={16} />{t('Mistakes')}</Link>
        </div>

        <div className="stat3">
          <div><strong>{streak?.current_streak || 0}</strong><span>{t('Day Streak')}</span></div>
          <div><strong>{dueCount}</strong><span>{t('Due today')}</span></div>
          <div><strong>{totalSessions}</strong><span>{t('Total Sessions')}</span></div>
        </div>

        <div>
          <h2 className="section-title">{t("Today's plan")}</h2>
          <div className="today-list">
            {PLAN.map((k) => {
              const n = todayLogs.filter((l) => l.log_type === k).length;
              return (
                <Link key={k} to={`/hifz/new-log?type=${k}`} className="today-row row">
                  <span className={`chk${n ? ' on' : ''}`}>{n > 0 && <Icon name="check" size={14} />}</span>
                  <span className="grow"><strong>{t(LOG_TYPES[k].label)}</strong><small className="muted" style={{ display: 'block' }}>{t(LOG_TYPES[k].desc)}</small></span>
                  <Icon name="arrow" size={18} className="flip" />
                </Link>
              );
            })}
          </div>
        </div>

        <DueRevisions logs={logs} />

        <div className="split">
          <Card title={t('Last 7 days')}><WeekChart logs={logs} /></Card>
          <Card title={t('Session types')}>
            <div className="stack" style={{ gap: '.6rem' }}>
              {Object.entries(LOG_TYPES).map(([key, type]) => {
                const count = (logs || []).filter((l) => l.log_type === key).length;
                const pct = logs?.length ? Math.round((count / logs.length) * 100) : 0;
                return (
                  <div key={key} style={{ '--tone': type.tone }}>
                    <div className="row between small"><span>{t(type.label)}</span><span className="muted">{count}</span></div>
                    <div className="progress"><i style={{ width: `${pct}%` }} /></div>
                  </div>
                );
              })}
            </div>
          </Card>
        </div>

        <SurahProgressEditor />

        <Card title={t('Recent sessions')}>
          {isLoading ? <div className="skeleton" /> : (
            <LogList logs={logs?.slice(0, 8)}>
              <Link to="/hifz/new-log" className="btn primary">{t('Log your first session')}</Link>
            </LogList>
          )}
        </Card>
      </div>
    </>
  );
}
