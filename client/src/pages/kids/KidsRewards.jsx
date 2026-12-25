import { useSyncExternalStore } from 'react';
import { useTranslation } from 'react-i18next';
import { getKids, subscribeKids, kidsStreak, dayKey, DAILY_GOAL } from '../../services/kids';
import { KIDS_SURAHS } from '../../data/kids';
import { SURAH_NAMES } from '../../data/surahs';
import { Hero, Icon } from '../../components/ui';

export default function KidsRewards() {
  const { t } = useTranslation();
  const k = useSyncExternalStore(subscribeKids, getKids);
  const streak = kidsStreak(k);
  const week = Array.from({ length: 7 }, (_, i) => {
    const d = new Date(); d.setDate(d.getDate() - (6 - i));
    return { key: dayKey(d), n: k.days[dayKey(d)] || 0 };
  });
  const max = Math.max(DAILY_GOAL, ...week.map((w) => w.n));

  return (
    <>
      <Hero title={t('Rewards')} subtitle={t('Every star you earn is saved here.')} />
      <div className="wrap narrow section stack">
        <section className="kids-stars" aria-label={t('Your stars')}>
          <div className="kids-total"><Icon name="star" size={28} /><b data-testid="rewards-stars">{k.stars}</b><span>{t('stars')}</span></div>
          <div className="grow" />
          <div className="kids-streak"><Icon name="flame" size={20} /><b>{streak}</b><span>{t('days')}</span></div>
        </section>
        <section className="card">
          <h2 className="card-title">{t('Your week')}</h2>
          <div className="kids-week" role="img" aria-label={t('Your week')}>
            {week.map((w) => (
              <div key={w.key} className={w.n >= DAILY_GOAL ? 'goal' : ''}>
                <i style={{ height: `${Math.max(6, (w.n / max) * 100)}%` }} />
                <small>{w.n}</small>
              </div>
            ))}
          </div>
        </section>
        <section className="card">
          <h2 className="card-title">{t('My badges')}</h2>
          <div className="kids-badges">
            {KIDS_SURAHS.map((s) => {
              const got = k.badges.includes(`surah-${s.n}`);
              return <span key={s.n} className={`kids-badge ${got ? '' : 'locked'}`} style={{ '--tone': s.tone }}><Icon name="star" size={16} />{SURAH_NAMES[s.n - 1]}</span>;
            })}
          </div>
        </section>
      </div>
    </>
  );
}
