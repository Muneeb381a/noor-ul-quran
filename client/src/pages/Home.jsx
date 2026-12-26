import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { useAuth } from '../context/AuthContext';
import { useLang } from '../context/LanguageContext';
import { getLastRead } from '../services/lastRead';
import AyahOfDay from '../components/AyahOfDay';
import HadithOfDay from '../components/HadithOfDay';
import EventTicker from '../components/layout/EventTicker';
import RamadanBanner from '../components/RamadanBanner';
import SeasonCard from '../components/SeasonCard';
import ReminderPrompt from '../components/ReminderPrompt';
import PrayerCard from '../components/home/PrayerCard';
import TodayList from '../components/home/TodayList';
import { Icon } from '../components/ui';
import { atNoon, toHijri, hijriLabel, hijriOffset } from '../utils/hijri';

const QUICK = [
  ['/quran', 'book', 'Quran'],
  ['/qibla', 'compass', 'Qibla'],
  ['/tasbeeh', 'beads', 'Tasbeeh'],
  ['/azkaar', 'sun', 'Azkaar'],
  ['/tools', 'list', 'All tools'],
];

const LEARN = [
  { to: '/learn/qaida', arabic: 'ب', title: 'Noorani Qaida', sub: 'Letters and sounds', tone: 'c1' },
  { to: '/learn/tajweed', arabic: 'تجويد', title: 'Tajweed Rules', sub: 'Rules with examples', tone: 'c2' },
  { to: '/hifz', arabic: 'الحفظ', title: 'Hifz Tracker', sub: 'Track and revise', tone: 'c3' },
  { to: '/learn/namaz', arabic: 'صلاة', title: 'Namaz Guide', sub: 'Step by step', tone: 'c4' },
  { to: '/kids', arabic: '★', title: 'Kids corner', sub: 'Games and stars', tone: 'c5' },
];

export default function Home() {
  const { user } = useAuth();
  const { lang } = useLang();
  const { t } = useTranslation();
  const last = getLastRead();
  const now = new Date();
  const weekday = now.toLocaleDateString(lang === 'ur' ? 'ur-PK' : 'en-GB', { weekday: 'long' });

  return (
    <div className="wrap home">
      <header className="home-top">
        <p className="home-date">{hijriLabel(toHijri(atNoon(now), hijriOffset()), lang)} · {weekday}</p>
        <h1>{t('Assalamu alaikum')}</h1>
      </header>

      <div className="stack">
        <EventTicker />
        <RamadanBanner />
        <ReminderPrompt />
        <SeasonCard />
        <PrayerCard />

        <nav className="quick" aria-label={t('Quick links')}>
          {QUICK.map(([to, icon, label], i) => (
            <Link key={to} to={to} className={i === QUICK.length - 1 ? 'more' : ''}>
              <span><Icon name={icon} size={24} /></span>{t(label)}
            </Link>
          ))}
        </nav>

        {last ? (
          <Link to={`/quran/${last.surah}?ayah=${last.ayah}`} className="continue">
            <span className="medal">{last.surah}</span>
            <span className="grow">
              <small>{t('Continue reading')}</small>
              <strong>{last.name} · {t('Ayah {{n}}', { n: last.ayah })}</strong>
              <span className="progress"><i style={{ width: `${(last.ayah / last.total) * 100}%` }} /></span>
            </span>
            <span className="play" aria-hidden="true"><Icon name="arrow" className="flip" size={20} /></span>
          </Link>
        ) : !user && (
          <Link to="/register" className="start-strip">
            <span className="grow"><strong>{t('Start for Free')}</strong><small>{t('Read, learn and memorize the Quran. For students, teachers and families, completely free.')}</small></span>
            <Icon name="arrow" className="flip" size={20} />
          </Link>
        )}

        <section className="home-ay"><AyahOfDay /></section>

        <section aria-label={t('Learn & grow')}>
          <div className="sec-head"><h2>{t('Learn & grow')}</h2><Link to="/learn">{t('See all')}</Link></div>
          <div className="car">
            {LEARN.map((c) => (
              <Link key={c.to} to={c.to} className={`lc ${c.tone}`}>
                <span className="lc-ar" lang="ar" aria-hidden="true">{c.arabic}</span>
                <span><strong>{t(c.title)}</strong><small>{t(c.sub)}</small></span>
              </Link>
            ))}
          </div>
        </section>

        <section aria-label={t('Today')}>
          <div className="sec-head"><h2>{t('Today')}</h2></div>
          <TodayList />
        </section>

        <HadithOfDay />

        <Link to="/tools" className="all-tools">
          <span>{t('All tools, Hadith, Duas, Calendar, Zakat…')}</span>
          <Icon name="arrow" className="flip" size={20} />
        </Link>
      </div>
    </div>
  );
}
