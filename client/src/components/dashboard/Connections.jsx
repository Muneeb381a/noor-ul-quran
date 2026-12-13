import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import toast from 'react-hot-toast';
import { getConnections, getInviteCode, joinTeacher, removeConnection } from '../../services/linkService';
import { panel, heading, row, field, button } from '../hifz/formStyles';

export default function Connections() {
  const qc = useQueryClient();
  const [code, setCode] = useState('');
  const [myCode, setMyCode] = useState('');
  const { data: links = [] } = useQuery({ queryKey: ['connections'], queryFn: getConnections });
  const refresh = () => qc.invalidateQueries({ queryKey: ['connections'] });

  const join = useMutation({
    mutationFn: joinTeacher,
    onSuccess: (teacher) => { setCode(''); refresh(); toast.success(`Joined ${teacher.name}`); },
    onError: () => toast.error('Invalid teacher code'),
  });
  const reveal = useMutation({
    mutationFn: getInviteCode,
    onSuccess: setMyCode,
    onError: () => toast.error('Could not get your code'),
  });
  const remove = useMutation({
    mutationFn: removeConnection,
    onSuccess: refresh,
    onError: () => toast.error('Could not remove. Try again.'),
  });

  return (
    <div style={{ ...panel, marginBottom: 0 }}>
      <h3 style={heading}>Teacher &amp; Family</h3>
      <form style={{ ...row, marginBottom: '0.75rem' }} onSubmit={(e) => { e.preventDefault(); if (code.trim()) join.mutate(code); }}>
        <input aria-label="Teacher code" placeholder="Teacher's code" value={code} onChange={e => setCode(e.target.value.toUpperCase())} style={field} />
        <button type="submit" disabled={join.isPending} style={button}>Join teacher</button>
      </form>
      <div style={row}>
        {myCode
          ? <span style={{ fontSize: '0.85rem', color: '#1C1917' }}>Your code for a parent: <strong style={{ fontFamily: 'monospace', fontSize: '1rem' }}>{myCode}</strong></span>
          : <button type="button" onClick={() => reveal.mutate()} disabled={reveal.isPending} style={button}>Show my parent code</button>}
      </div>
      <p style={{ margin: '0.6rem 0 0', fontSize: '0.72rem', color: '#78716C' }}>
        People linked to you can see your Hifz sessions and streak. Only share your code with your parent.
      </p>
      {links.map(l => (
        <div key={`${l.type}-${l.id}`} style={{ ...row, justifyContent: 'space-between', marginTop: '0.6rem', fontSize: '0.82rem' }}>
          <span><strong>{l.name}</strong> ({l.type})</span>
          <button type="button" onClick={() => remove.mutate(l)} style={{ background: 'none', border: 'none', color: '#DC2626', fontWeight: 600, cursor: 'pointer' }}>Remove</button>
        </div>
      ))}
    </div>
  );
}
