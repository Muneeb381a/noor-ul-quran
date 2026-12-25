import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { useAuth } from '../context/AuthContext';
import { getLastRead } from '../services/lastRead';
import AyahOfDay from '../components/AyahOfDay';
import HadithOfDay from '../components/HadithOfDay';
import TodayPanel from '../components/TodayPanel';
import RamadanBanner from '../components/RamadanBanner';
import SeasonCard from '../components/SeasonCard';
import ReminderPrompt from '../components/ReminderPrompt';
import ArchShape from '../components/Arch';
import { Icon } from '../components/ui';

const MODULES = [
  { to: '/quran', arabic: 'القرآن', title: 'The Noble Quran', desc: 'All 114 Surahs with Urdu and English translation and recitation.' },
  { to: '/hifz', arabic: 'الحفظ', title: 'Hifz Tracker', desc: 'Log Sabaq, Sabaqi, Manzil and Dhor, and follow your streak.' },
  { to: '/learn/qaida', arabic: 'القاعدة', title: 'Noorani Qaida', desc: 'Arabic letters, vowels and pronunciation, step by step.' },
  { to: '/learn/tajweed', arabic: 'التجويد', title: 'Tajweed Rules', desc: 'Each rule with its letters, examples and common mistakes.' },
  { to: '/learn/duas', arabic: 'الأدعية', title: 'Duas & Adhkar', desc: 'Daily supplications with transliteration, translation and audio.' },
  { to: '/learn/namaz', arabic: 'الصلاة', title: 'Namaz Guide', desc: 'Wudu and the five daily prayers, step by step.' },
  { to: '/learn/janaza', arabic: 'الجنازة', title: 'Namaz-e-Janaza', desc: 'The funeral prayer, burial duas and important notes.' },
];

// Al-Fatiha's first ayah, as the reader shows it
const BISMILLAH = 'بِسۡمِ ٱللَّهِ ٱلرَّحۡمَٰنِ ٱلرَّحِيمِ';

const TOOL_GROUPS = [
  { title: 'Worship', tools: [
    ['/prayer', 'clock', 'Prayer Times'],
    ['/qibla', 'compass', 'Qibla'],
    ['/calendar', 'calendar', 'Calendar'],
    ['/tasbeeh', 'beads', 'Tasbeeh'],
    ['/azkaar', 'sun', 'Daily Azkaar'],
    ['/my-duas', 'heart', 'My Duas'],
    ['/salah', 'check', 'Prayer Tracker'],
    ['/night', 'bell', 'Night Routine'],
    ['/ramadan', 'moon', 'Ramadan'],
    ['/qaza', 'note', 'Qaza Prayers'],
    ['/zakat', 'pin', 'Zakat'],
  ] },
  { title: 'Quran & Knowledge', tools: [
    ['/quran/search', 'search', 'Search'],
    ['/quran/bookmarks', 'bookmark', 'Bookmarks'],
    ['/quran/khatam', 'target', 'Khatam planner'],
    ['/downloads', 'download', 'Offline Recitation'],
    ['/hadith', 'list', 'Hadith'],
    ['/seerah', 'pin', 'Seerah Timeline'],
    ['/guides', 'note', 'Islamic Guides'],
    ['/quiz', 'learn', 'Quran Quiz'],
    ['/hifz-test', 'target', 'Hifz Test'],
    ['/hifz-revision', 'calendar', 'Revision plan'],
  ] },
  { title: 'Family & Growth', tools: [
    ['/kids', 'star', 'Kids corner'],
    ['/stories', 'book', 'Stories for Children'],
    ['/names', 'star', '99 Names of Allah'],
    ['/challenges', 'flame', 'Challenges'],
    ['/backup', 'share', 'Backup & sync'],
  ] },
];

const TODAY = [
  ['/azkaar', 'sun', 'Daily Azkaar', 'Morning and evening remembrance'],
  ['/hifz-revision', 'calendar', 'Revision plan', 'What is due to revise today'],
  ['/salah', 'check', 'Prayer Tracker', 'Mark the prayers you prayed'],
];

const STEPS = [
  { title: 'Create Account', body: 'Choose your role: Student, Teacher or Parent.' },
  { title: 'Pick Your Path', body: 'Start with reading, memorizing or the Qaida course.' },
  { title: 'Learn Daily', body: 'Build a routine with streaks and session logs.' },
  { title: 'Track Growth', body: 'Share your progress with your teacher and family.' },
];

export default function Home() {
  const { user } = useAuth();
  const { t } = useTranslation();
  const last = getLastRead();

  return (
    <>
      <header className="hero home-hero">
        <div className="wrap home-grid">
          <div className="home-intro">
            <div className="salam" lang="ar" dir="rtl">{BISMILLAH}</div>
            <h1>{t('The Light of the Quran')}</h1>
            <p className="lead">{t('Read, learn and memorize the Quran. For students, teachers and families, completely free.')}</p>
            <div className="row">
              <Link to="/quran" className="btn gold"><Icon name="book" size={18} />{t('Read Quran')}</Link>
              {!user && <Link to="/register" className="btn on-hero">{t('Start for Free')}</Link>}
            </div>
          </div>
          <TodayPanel />
        </div>
      </header>

      <div className="wrap">
        <div className="section stack">
          <RamadanBanner />
          <ReminderPrompt />
          <SeasonCard />
          {last && (
            <Link to={`/quran/${last.surah}?ayah=${last.ayah}`} className="card continue">
              <div className="row" style={{ flexWrap: 'nowrap' }}>
                <span className="medal">{last.surah}</span>
                <div className="grow">
                  <span className="label">{t('Continue reading')}</span>
                  <strong>{last.name} · {t('Ayah {{n}}', { n: last.ayah })}</strong>
                  <div className="progress"><i style={{ width: `${(last.ayah / last.total) * 100}%` }} /></div>
                </div>
                <Icon name="arrow" className="flip" />
              </div>
            </Link>
          )}
          <section aria-label={t('Today')}>
            <h2 className="group-label">{t('Today')}</h2>
            <div className="today-list">
              {TODAY.map(([to, icon, label, sub]) => (
                <Link key={to} to={to} className="today-row">
                  <span className="today-ic"><Icon name={icon} size={22} /></span>
                  <span className="grow"><strong>{t(label)}</strong><small>{t(sub)}</small></span>
                  <Icon name="arrow" className="flip" size={18} />
                </Link>
              ))}
            </div>
            <Link to="/kids" className="kids-promo">
              <span className="kids-promo-ic"><Icon name="star" size={26} /></span>
              <span className="grow"><strong>{t('Kids corner')}</strong><small>{t('Letters, little surahs, duas and games')}</small></span>
              <Icon name="arrow" className="flip" size={18} />
            </Link>
          </section>
          <nav className="tool-groups" aria-label={t('Tools')}>
            {TOOL_GROUPS.map((g) => (
              <section key={g.title} className="tool-group">
                <h2 className="group-label">{t(g.title)}</h2>
                <div className="tools">
                  {g.tools.map(([to, icon, label], i) => (
                    <Link key={to} to={to} style={{ '--i': i }}><span><Icon name={icon} size={26} /></span>{t(label)}</Link>
                  ))}
                </div>
              </section>
            ))}
          </nav>
        </div>

        <div className="verse-band"><AyahOfDay /></div>
        <div className="section"><HadithOfDay /></div>

        <div className="section">
          <h2 className="section-title">{t('Explore')}</h2>
          <div className="grid">
            {MODULES.map((m) => (
              <Link key={m.to} to={m.to} className="arch module">
                <ArchShape />
                <div>
                  <p className="module-arabic" lang="ar" dir="rtl" style={{ color: 'var(--teal)' }}>{m.arabic}</p>
                  <h3>{t(m.title)}</h3>
                  <p className="muted small">{t(m.desc)}</p>
                </div>
              </Link>
            ))}
          </div>
        </div>

        {!user && (
          <div className="section">
            <h2 className="section-title">{t('How it works')}</h2>
            <div className="steps">
              {STEPS.map((s, i) => (
                <div key={s.title}>
                  <span className="medal">{i + 1}</span>
                  <h3>{t(s.title)}</h3>
                  <p className="muted small">{t(s.body)}</p>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </>
  );
}
