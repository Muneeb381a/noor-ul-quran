import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';
import toast from 'react-hot-toast';
import { getConnections, getInviteCode, joinTeacher, removeConnection } from '../../services/linkService';
import { Card } from '../ui';

export default function Connections() {
  const qc = useQueryClient();
  const { t } = useTranslation();
  const [code, setCode] = useState('');
  const [myCode, setMyCode] = useState('');
  const { data: links = [] } = useQuery({ queryKey: ['connections'], queryFn: getConnections });
  const refresh = () => qc.invalidateQueries({ queryKey: ['connections'] });

  const join = useMutation({
    mutationFn: joinTeacher,
    onSuccess: (teacher) => { setCode(''); refresh(); toast.success(t('Joined {{name}}', { name: teacher.name })); },
    onError: () => toast.error(t('Invalid teacher code')),
  });
  const reveal = useMutation({
    mutationFn: getInviteCode,
    onSuccess: setMyCode,
    onError: () => toast.error(t('Could not get your code')),
  });
  const remove = useMutation({
    mutationFn: removeConnection,
    onSuccess: refresh,
    onError: () => toast.error(t('Could not remove. Try again.')),
  });

  return (
    <Card title={t('Teacher & Family')}>
      <div className="stack">
        <form className="row" onSubmit={(e) => { e.preventDefault(); if (code.trim()) join.mutate(code); }}>
          <input className="input code grow" aria-label={t("Teacher's code")} placeholder={t("Teacher's code")}
            value={code} onChange={(e) => setCode(e.target.value.toUpperCase())} />
          <button type="submit" className="btn primary" disabled={join.isPending}>{t('Join teacher')}</button>
        </form>
        {myCode
          ? <p className="small">{t('Your code for a parent:')} <strong className="input code" style={{ fontSize: '1.05rem' }}>{myCode}</strong></p>
          : <button type="button" className="btn" onClick={() => reveal.mutate()} disabled={reveal.isPending}>{t('Show my parent code')}</button>}
        <p className="small muted">{t('People linked to you can see your Hifz sessions and streak. Only share your code with your parent.')}</p>
        {links.map((l) => (
          <div key={`${l.type}-${l.id}`} className="row between small">
            <span><strong>{l.name}</strong> ({t(l.type)})</span>
            <button type="button" className="btn danger" onClick={() => remove.mutate(l)}>{t('Remove')}</button>
          </div>
        ))}
      </div>
    </Card>
  );
}
