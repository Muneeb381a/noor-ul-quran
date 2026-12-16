import LogoutButton from '../../components/LogoutButton';
import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';
import { useAuth } from '../../context/AuthContext';
import { useLang } from '../../context/LanguageContext';
import { useStreak } from '../../hooks/useStreak';
import { getLogs, getLogCount, getProgress } from '../../services/hifzService';
import { locale } from '../../utils/dateHelpers';
import { SURAH_NAMES } from '../../data/surahs';
import { VERSES, QUOTES } from '../../data/verses';
import lessons from '../../data/qaida-lessons.json';
import letters from '../../data/arabic-letters.json';
import tajweedRules from '../../data/tajweed-rules.json';
import Connections from '../../components/dashboard/Connections';
import LogList from '../../components/hifz/LogList';
import WeekChart from '../../components/hifz/WeekChart';
import { Hero, Card, Stat, Icon, Verse } from '../../components/ui';

const greeting = () => {
  const h = new Date().getHours();
  if (h >= 5 && h < 12) return 'Good Morning';
  if (h >= 12 && h < 17) return 'Good Afternoon';
  return 'Good Evening';
};

const dayIndex = () => Math.floor((Date.now() - new Date(new Date().getFullYear(), 0, 0)) / 86400000);

const TIPS = [
  'Memorize after Fajr: the mind is clearest at dawn.',
  'Repeat each ayah at least 7 times before moving on.',
  'Listen to a reciter before memorizing.',
  'Write difficult ayahs by hand.',
  'Begin every session with a dua.',
  '20 minutes daily is better than 2 hours once a week.',
  "Fix yesterday's mistakes before adding new verses.",
];

const ACTIONS = [
  { to: '/hifz/new-log', icon: 'plus', label: 'Log Session' },
  { to: '/quran', icon: 'book', label: 'Read Quran' },
  { to: '/learn/qaida', icon: 'learn', label: 'Qaida' },
  { to: '/learn/tajweed', icon: 'volume', label: 'Tajweed' },
  { to: '/learn/duas', icon: 'heart', label: 'Duas' },
  { to: '/hifz/mistakes', icon: 'alert', label: 'Mistakes' },
];

const QUICK_SURAHS = [1, 103, 110, 112, 113, 114];

const STATUS_COLORS = { memorized: 'var(--primary)', in_progress: '#ea580c', needs_revision: '#2563eb' };
const STATUS_LABELS = { memorized: 'Memorized', in_progress: 'In progress', needs_revision: 'Needs revision' };

function loadJson(key, fallback) {
  try { return JSON.parse(localStorage.getItem(key)) || fallback; } catch { return fallback; }
}

function QaidaTracker() {
  const { t } = useTranslation();
  const { lang } = useLang();
  const [progress] = useState(() => loadJson('nq_qaida_progress', {}));
  const done = lessons.filter((l) => progress[l.id]).length;
  const next = lessons.find((l) => !progress[l.id]);

  return (
    <Card title={t('Qaida Progress')} to="/learn/qaida" linkLabel={t('Continue')}>
      <div className="stack" style={{ gap: '.5rem' }}>
        <div className="progress"><i style={{ width: `${(done / lessons.length) * 100}%` }} /></div>
        <p className="small muted">{t('{{n}} of {{total}} lessons done', { n: done, total: lessons.length })}</p>
        <p className="small">{next ? `${t('Next')}: ${lang === 'ur' ? next.urdu_title : next.title}` : t('All lessons complete!')}</p>
      </div>
    </Card>
  );
}

function TajweedTracker() {
  const { t } = useTranslation();
  const { lang } = useLang();
  const [learned, setLearned] = useState(() => loadJson('tajweed_learned', []));

  const toggle = (id) => {
    const next = learned.includes(id) ? learned.filter((x) => x !== id) : [...learned, id];
    localStorage.setItem('tajweed_learned', JSON.stringify(next));
    setLearned(next);
  };

  return (
    <Card title={t('Tajweed Tracker')} to="/learn/tajweed" linkLabel={t('Study')}>
      <div className="stack" style={{ gap: '.6rem' }}>
        <div className="progress"><i style={{ width: `${(learned.length / tajweedRules.length) * 100}%` }} /></div>
        <p className="small muted">{t('Tap the rules you have learned.')}</p>
        <div className="row" style={{ gap: '.35rem' }}>
          {tajweedRules.map((rule) => (
            <button key={rule.id} type="button" aria-pressed={learned.includes(rule.id)}
              className={`chip${learned.includes(rule.id) ? ' active' : ''}`} onClick={() => toggle(rule.id)}>
              {lang === 'ur' ? rule.urdu_name || rule.name : rule.name}
            </button>
          ))}
        </div>
      </div>
    </Card>
  );
}

function SurahMap({ progress }) {
  const { t } = useTranslation();
  const status = Object.fromEntries(progress.map((p) => [p.surah_num, p.status]));

  return (
    <Card title={t('Hifz Surah Map')} to="/hifz" linkLabel={t('Manage')}>
      <div className="stack">
        <div className="surah-map">
          {SURAH_NAMES.map((name, i) => (
            <i key={name} title={`${i + 1}. ${name}`} style={{ background: STATUS_COLORS[status[i + 1]] }} />
          ))}
        </div>
        <div className="row small muted">
          {Object.entries(STATUS_LABELS).map(([key, label]) => (
            <span key={key} className="row" style={{ gap: '.3rem' }}>
              <span style={{ width: 10, height: 10, borderRadius: 3, background: STATUS_COLORS[key] }} />{t(label)}
            </span>
          ))}
        </div>
      </div>
    </Card>
  );
}

export default function StudentDashboard() {
  const { user } = useAuth();
  const { t } = useTranslation();
  const { lang } = useLang();
  const { data: streak } = useStreak();
  const { data: logs = [] } = useQuery({ queryKey: ['hifz-logs'], queryFn: () => getLogs(100), retry: false });
  const { data: totalSessions = 0 } = useQuery({ queryKey: ['hifz-log-count'], queryFn: getLogCount, retry: false });
  const { data: progress = [] } = useQuery({ queryKey: ['hifz-progress'], queryFn: getProgress, retry: false });

  const day = dayIndex();
  const letter = letters[day % letters.length];
  const memorized = progress.filter((p) => p.status === 'memorized').length;

  return (
    <>
      <Hero eyebrow={new Date().toLocaleDateString(locale(), { weekday: 'long', day: 'numeric', month: 'long' })}
        title={t('{{greeting}}, {{name}}', { greeting: t(greeting()), name: user?.name?.split(' ')[0] })}>
        <div className="row">
          <Link to="/hifz/new-log" className="btn gold"><Icon name="plus" size={18} />{t("Log Today's Session")}</Link>
        </div>
      </Hero>

      <div className="wrap section stack">
        <div className="stats">
          <Stat icon="flame" value={streak?.current_streak || 0} label={t('Day Streak')} sub={t('Best: {{n}}', { n: streak?.longest_streak || 0 })} />
          <Stat icon="check" value={memorized} label={t('Surahs memorized')} />
          <Stat icon="list" value={totalSessions} label={t('Total Sessions')} />
        </div>

        <p className="note">{t(TIPS[day % TIPS.length])}</p>

        <div className="grid small-cells">
          {ACTIONS.map((a) => (
            <Link key={a.to} to={a.to} className="card center" style={{ textAlign: 'center' }}>
              <Icon name={a.icon} size={24} />
              <div className="small">{t(a.label)}</div>
            </Link>
          ))}
        </div>

        <div className="split">
          <Card title={t('Verse of the Day')} to="/quran" linkLabel={t('Read Quran')}>
            <Verse verse={VERSES[day % VERSES.length]} />
          </Card>
          <Card title={t('Letter of the Day')} to="/learn/qaida" linkLabel={t('Qaida')}>
            <div className="center">
              <p className="ar" style={{ fontSize: '4rem', lineHeight: 1.6, color: 'var(--primary)' }}>{letter.arabic}</p>
              <p>{lang === 'ur' ? letter.urdu_name : letter.name} <span className="ar">{letter.arabic_name}</span></p>
              <p className="small muted" dir="ltr">&quot;{letter.sound}&quot;</p>
            </div>
          </Card>

          <Card title={t('Last 7 days')}><WeekChart logs={logs} /></Card>
          <Card title={t('Recent sessions')} to="/hifz" linkLabel={t('All')}>
            <LogList logs={logs.slice(0, 4)} />
          </Card>

          <QaidaTracker />
          <SurahMap progress={progress} />
          <TajweedTracker />

          <Card title={t('Short surahs')} to="/quran" linkLabel={t('All Surahs')}>
            <div className="form-grid" dir="ltr">
              {QUICK_SURAHS.map((n) => <Link key={n} to={`/quran/${n}`} className="btn">{SURAH_NAMES[n - 1]}</Link>)}
            </div>
          </Card>
        </div>

        <Connections />
        <div className="card"><Verse verse={QUOTES.letter} /></div>
        <LogoutButton />
      </div>
    </>
  );
}
