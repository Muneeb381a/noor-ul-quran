import LogoutButton from '../../components/LogoutButton';
import { useState } from 'react';
import { useQuery, useMutation } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';
import toast from 'react-hot-toast';
import { useAuth } from '../../context/AuthContext';
import { getChildren, getChildLogs, linkChild } from '../../services/linkService';
import LogList from '../../components/hifz/LogList';
import { Hero, Card, Chips, Stat, Empty } from '../../components/ui';

export default function ParentDashboard() {
  const { user } = useAuth();
  const { t } = useTranslation();
  const [code, setCode] = useState('');
  const [selectedId, setSelectedId] = useState(null);

  const { data: children = [], isLoading, refetch } = useQuery({ queryKey: ['children'], queryFn: getChildren });
  const active = children.find((c) => c.id === selectedId) || children[0];
  const { data: logs = [] } = useQuery({
    queryKey: ['child-logs', active?.id],
    queryFn: () => getChildLogs(active.id),
    enabled: Boolean(active),
  });

  const link = useMutation({
    mutationFn: linkChild,
    onSuccess: () => { toast.success(t('Child linked successfully!')); setCode(''); refetch(); },
    onError: () => toast.error(t('Invalid code')),
  });

  return (
    <>
      <Hero eyebrow={t('Parent')} title={t('Welcome, {{name}}', { name: user?.name?.split(' ')[0] || '' })} />
      <div className="wrap narrow section stack">
        <Card title={t('Link your child')}>
          <form className="row" onSubmit={(e) => { e.preventDefault(); if (code.trim()) link.mutate(code.trim()); }}>
            <input className="input code grow" aria-label={t("Child's code")} placeholder={t("Child's code")}
              value={code} onChange={(e) => setCode(e.target.value.toUpperCase())} />
            <button type="submit" className="btn primary" disabled={link.isPending}>{t('Link')}</button>
          </form>
          <p className="small muted">{t('Your child can find the code on their dashboard.')}</p>
        </Card>

        {isLoading && <div className="skeleton" />}
        {!isLoading && children.length === 0 && <Empty icon="user" title={t('No children linked yet')} />}

        {children.length > 1 && (
          <Chips value={active.id} onChange={setSelectedId} items={children.map((c) => ({ id: c.id, label: c.name }))} />
        )}

        {active && (
          <>
            <h2 className="section-title">{active.name}</h2>
            <div className="stats">
              <Stat icon="flame" value={active.current_streak || 0} label={t('Day Streak')} />
              <Stat icon="list" value={active.total_logs || 0} label={t('Sessions')} />
              <Stat icon="star" value={active.longest_streak || 0} label={t('Best Streak')} />
              <Stat icon="check" value={active.surahs_done || 0} label={t('Surahs memorized')} />
            </div>
            <Card title={t('Recent sessions')}><LogList logs={logs.slice(0, 10)} /></Card>
          </>
        )}
        <LogoutButton />
      </div>
    </>
  );
}
