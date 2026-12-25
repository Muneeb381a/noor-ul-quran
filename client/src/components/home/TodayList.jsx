import { Link } from 'react-router-dom';
import { useSyncExternalStore } from 'react';
import { useTranslation } from 'react-i18next';
import { Icon } from '../ui';
import { load as loadAzkaar, isDone } from '../../services/azkaar';
import { loadSalah, prayedCount } from '../../services/salah';
import { dayKey } from '../../services/bedtime';
import { getPortions, subscribePortions, dueList } from '../../services/hifzRevision';

// A small daily checklist, read from what the person has already recorded on this device
export default function TodayList() {
  const { t } = useTranslation();
  const portions = useSyncExternalStore(subscribePortions, getPortions);
  const morning = isDone(loadAzkaar(), 'morning');
  const prayed = prayedCount(loadSalah().days[dayKey(new Date())]);
  const due = dueList(portions).length;

  const rows = [
    { to: '/azkaar', icon: 'sun', title: t('Morning azkaar'), sub: t('Morning and evening remembrance'), done: morning },
    { to: '/hifz-revision', icon: 'calendar', title: t('Hifz revision'), sub: portions.length === 0 ? t('Add what you have memorised') : t('{{n}} due today', { n: due }), done: portions.length > 0 && due === 0 },
    { to: '/salah', icon: 'check', title: t('Prayer Tracker'), sub: t('{{n}} of 5 prayers', { n: prayed }), done: prayed === 5 },
  ];
  return (
    <div className="today-list">
      {rows.map((r) => (
        <Link key={r.to} to={r.to} className="today-row">
          <span className="today-ic"><Icon name={r.icon} size={20} /></span>
          <span className="grow"><strong>{r.title}</strong><small>{r.sub}</small></span>
          <span className={`chk${r.done ? ' on' : ''}`} role="img" aria-label={r.done ? t('Done') : t('Not yet')}>{r.done && <Icon name="check" size={14} />}</span>
        </Link>
      ))}
    </div>
  );
}
