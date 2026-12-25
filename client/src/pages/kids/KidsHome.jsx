import { Link } from 'react-router-dom';
import { useSyncExternalStore } from 'react';
import { useTranslation } from 'react-i18next';
import { getKids, subscribeKids, starsToday, kidsStreak, DAILY_GOAL } from '../../services/kids';
import { KIDS_SURAHS } from '../../data/kids';
import { SURAH_NAMES } from '../../data/surahs';
import { Hero, Icon } from '../../components/ui';
import Mascot from '../../components/kids/Mascot';

const TILES = [
  { to: '/kids/letters', tone: '#0d9488', title: 'Find the letter', text: 'Listen and tap the right Arabic letter.', arabic: 'ب' },
  { to: '/kids/surahs', tone: '#7c3aed', title: 'Little surahs', text: 'Listen, say it, and earn a badge.', arabic: 'ق' },
  { to: '/kids/duas', tone: '#b45309', title: 'My daily duas', text: 'One dua at a time, every day.', arabic: 'د' },
  { to: '/kids/match', tone: '#0284c7', title: 'Match the pairs', text: 'Find a letter and its name.', arabic: 'م' },
  { to: '/kids/count', tone: '#dc2626', title: 'Count with Noor', text: 'Count the stars and tap the number.', arabic: '٣' },
];

export default function KidsHome() {
  const { t } = useTranslation();
  const k = useSyncExternalStore(subscribeKids, getKids);
  const today = starsToday(k);
  const streak = kidsStreak(k);
  const pct = Math.min(100, Math.round((today / DAILY_GOAL) * 100));
  const badges = KIDS_SURAHS.filter((s) => k.badges.includes(`surah-${s.n}`));

  return (
    <>
      <Hero title={t('Kids corner')} arabic="ركن الأطفال" subtitle={t('Learn a little every day. Each right answer is a star.')} />
      <div className="wrap narrow section stack">
        <section className="kids-hello">
          <Mascot size={210} />
          <div className="kids-bubble"><b>{t('Assalamu alaikum!')}</b> {t("I am Noor. Let's learn together!")}</div>
        </section>

        <section className="kids-stars" aria-label={t('Your stars')}>
          <div className="kids-total"><Icon name="star" size={28} /><b data-testid="kids-stars">{k.stars}</b><span>{t('stars')}</span></div>
          <div className="grow">
            <p className="small">{t('Today: {{n}} of {{goal}} stars', { n: Math.min(today, DAILY_GOAL), goal: DAILY_GOAL })}</p>
            <div className="bar" role="progressbar" aria-valuenow={Math.min(today, DAILY_GOAL)} aria-valuemin="0" aria-valuemax={DAILY_GOAL} aria-label={t('Daily goal')}><i style={{ width: `${pct}%` }} /></div>
            {today >= DAILY_GOAL && <p className="small" data-testid="kids-goal">{t('Goal reached. Masha Allah!')}</p>}
          </div>
          {streak > 0 && <div className="kids-streak"><Icon name="flame" size={20} /><b>{streak}</b><span>{t('days')}</span></div>}
        </section>

        <div className="kids-tiles">
          {TILES.map((x) => (
            <Link key={x.to} to={x.to} className="kids-tile" style={{ '--tone': x.tone }}>
              <span className="kids-glyph quran" lang="ar" aria-hidden="true">{x.arabic}</span>
              <strong>{t(x.title)}</strong>
              <span>{t(x.text)}</span>
            </Link>
          ))}
        </div>

        <section className="card">
          <h2 className="card-title">{t('My badges')}</h2>
          {badges.length === 0
            ? <p className="muted">{t('Finish a little surah to win your first badge.')}</p>
            : <div className="kids-badges">{badges.map((s) => <span key={s.n} className="kids-badge" style={{ '--tone': s.tone }}><Icon name="star" size={16} />{SURAH_NAMES[s.n - 1]}</span>)}</div>}
        </section>
      </div>
    </>
  );
}
