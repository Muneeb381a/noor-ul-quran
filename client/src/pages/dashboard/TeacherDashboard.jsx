import LogoutButton from '../../components/LogoutButton';
import { useState } from 'react';
import { useQuery, useMutation } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';
import toast from 'react-hot-toast';
import { useAuth } from '../../context/AuthContext';
import { getInviteCode, getStudents } from '../../services/linkService';
import { parseDate, today, daysAgo, formatDate } from '../../utils/dateHelpers';
import { Hero, Card, Stat, Sheet, Empty, Icon } from '../../components/ui';

export default function TeacherDashboard() {
  const { user } = useAuth();
  const { t } = useTranslation();
  const [inviteCode, setInviteCode] = useState('');
  const { data: students = [], isLoading } = useQuery({ queryKey: ['students'], queryFn: getStudents });

  const invite = useMutation({
    mutationFn: getInviteCode,
    onSuccess: setInviteCode,
    onError: () => toast.error(t('Could not get your code')),
  });

  const copyCode = async () => {
    try {
      await navigator.clipboard.writeText(inviteCode);
      toast.success(t('Copied'));
    } catch {
      toast.error(t('Could not copy'));
    }
  };

  const activeToday = students.filter((s) => s.last_log_date === today()).length;
  const totalSessions = students.reduce((sum, s) => sum + s.total_logs, 0);
  const isActive = (s) => Boolean(s.last_log_date) && parseDate(s.last_log_date) >= parseDate(daysAgo(1));

  return (
    <>
      <Hero eyebrow={t('Teacher')} title={t('Welcome, {{name}}', { name: user?.name?.split(' ')[0] || '' })}>
        <div className="row">
          <button type="button" className="btn gold" onClick={() => invite.mutate()} disabled={invite.isPending}>
            <Icon name="plus" size={18} />{t('Invite Student')}
          </button>
        </div>
      </Hero>

      <div className="wrap section stack">
        <div className="stats">
          <Stat icon="user" value={students.length} label={t('Total Students')} />
          <Stat icon="flame" value={activeToday} label={t('Active Today')} />
          <Stat icon="list" value={totalSessions} label={t('Total Sessions')} />
          <Stat icon="star" value={students.filter((s) => s.current_streak >= 7).length} label={t('7-Day Streaks')} />
        </div>

        <Card title={t('My Students')}>
          {isLoading && <div className="skeleton" />}
          {!isLoading && students.length === 0 && (
            <Empty icon="user" title={t('No students yet')} text={t('Share your invite code so students can join.')}>
              <button type="button" className="btn primary" onClick={() => invite.mutate()}>{t('Show invite code')}</button>
            </Empty>
          )}
          <div className="list">
            {students.map((s) => (
              <div key={s.id} className="row between" style={{ paddingBlock: '.7rem' }}>
                <div className="grow">
                  <strong>{s.name}</strong>
                  <p className="small muted">
                    {t('Streak')}: {s.current_streak || 0} · {t('Sessions')}: {s.total_logs} · {t('Last active')}: {formatDate(s.last_log_date, { day: 'numeric', month: 'short' }) || t('Never')}
                  </p>
                </div>
                <span className={`badge${isActive(s) ? ' green' : ''}`}>{isActive(s) ? t('Active') : t('Inactive')}</span>
              </div>
            ))}
          </div>
        </Card>
        <LogoutButton />
      </div>

      {inviteCode && (
        <Sheet title={t('Your invite code')} onClose={() => setInviteCode('')}>
          <div className="stack center">
            <strong className="input code" style={{ fontSize: '1.8rem', textAlign: 'center' }}>{inviteCode}</strong>
            <p className="small muted">{t('Students enter this code on their dashboard.')}</p>
            <button type="button" className="btn primary block" onClick={copyCode}><Icon name="copy" size={18} />{t('Copy')}</button>
          </div>
        </Sheet>
      )}
    </>
  );
}
