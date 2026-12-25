import { Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';
import { useStreak } from '../../hooks/useStreak';
import { getLogs, getLogCount } from '../../services/hifzService';
import { today } from '../../utils/dateHelpers';
import { LOG_TYPES } from '../../data/logTypes';
import LogList from '../../components/hifz/LogList';
import WeekChart from '../../components/hifz/WeekChart';
import DueRevisions from '../../components/hifz/DueRevisions';
import SurahProgressEditor from '../../components/hifz/SurahProgressEditor';
import { Hero, Card, Stat, Icon } from '../../components/ui';

export default function HifzHome() {
  const { t } = useTranslation();
  const { data: streak } = useStreak();
  // The latest 100 sessions feed the charts; the total comes from the server
  const { data: logs, isLoading } = useQuery({ queryKey: ['hifz-logs'], queryFn: () => getLogs(100) });
  const { data: totalSessions = 0 } = useQuery({ queryKey: ['hifz-log-count'], queryFn: getLogCount });
  const todayCount = (logs || []).filter((l) => l.log_date === today()).length;

  return (
    <>
      <Hero title={t('Hifz Tracker')} arabic="تتبع الحفظ">
        <div className="row">
          <Link to="/hifz/new-log" className="btn gold"><Icon name="plus" size={18} />{t('Log Session')}</Link>
          <Link to="/hifz-revision" className="btn on-hero"><Icon name="calendar" size={18} />{t('Revision plan')}</Link>
          <Link to="/hifz-test" className="btn on-hero"><Icon name="target" size={18} />{t('Hifz Test')}</Link>
          <Link to="/hifz/mistakes" className="btn on-hero"><Icon name="alert" size={18} />{t('Mistakes')}</Link>
        </div>
      </Hero>

      <div className="wrap section stack">
        <div className="stats">
          <Stat icon="flame" value={streak?.current_streak || 0} label={t('Day Streak')} />
          <Stat icon="star" value={streak?.longest_streak || 0} label={t('Best Streak')} />
          <Stat icon="list" value={totalSessions} label={t('Total Sessions')} />
          <Stat icon="calendar" value={todayCount} label={t("Today's Logs")} />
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
