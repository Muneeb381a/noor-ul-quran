import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { useAuth } from '../context/AuthContext';
import { QUOTES } from '../data/verses';
import { getLastRead } from '../services/lastRead';
import TodayPanel from '../components/TodayPanel';
import { Icon, Verse } from '../components/ui';

const MODULES = [
  { to: '/quran', arabic: 'القرآن', title: 'The Noble Quran', desc: 'All 114 Surahs with Urdu and English translation and recitation.', tone: '#15803d' },
  { to: '/hifz', arabic: 'الحفظ', title: 'Hifz Tracker', desc: 'Log Sabaq, Sabaqi, Manzil and Dhor, and follow your streak.', tone: '#2563eb' },
  { to: '/learn/qaida', arabic: 'القاعدة', title: 'Noorani Qaida', desc: 'Arabic letters, vowels and pronunciation, step by step.', tone: '#0d9488' },
  { to: '/learn/tajweed', arabic: 'التجويد', title: 'Tajweed Rules', desc: 'Each rule with its letters, examples and common mistakes.', tone: '#dc2626' },
  { to: '/learn/duas', arabic: 'الأدعية', title: 'Duas & Adhkar', desc: 'Daily supplications with transliteration, translation and audio.', tone: '#7c3aed' },
  { to: '/learn/namaz', arabic: 'الصلاة', title: 'Namaz Guide', desc: 'Wudu and the five daily prayers, step by step.', tone: '#0284c7' },
  { to: '/learn/janaza', arabic: 'الجنازة', title: 'Namaz-e-Janaza', desc: 'The funeral prayer, burial duas and important notes.', tone: '#64748b' },
];

const TOOLS = [
  ['/prayer', 'clock', 'Prayer Times'],
  ['/qibla', 'compass', 'Qibla'],
  ['/calendar', 'calendar', 'Calendar'],
  ['/tasbeeh', 'beads', 'Tasbeeh'],
  ['/quran/search', 'search', 'Search'],
  ['/quran/bookmarks', 'bookmark', 'Bookmarks'],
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
          <div>
            <div className="ar salam" lang="ar">نور القرآن</div>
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
          {last && (
            <Link to={`/quran/${last.surah}?ayah=${last.ayah}`} className="card continue">
              <div className="row" style={{ flexWrap: 'nowrap' }}>
                <span className="medal">{last.surah}</span>
                <div className="grow">
                  <span className="small muted">{t('Continue reading')}</span>
                  <strong>{last.name} · {t('Ayah {{n}}', { n: last.ayah })}</strong>
                  <div className="progress"><i style={{ width: `${(last.ayah / last.total) * 100}%` }} /></div>
                </div>
                <Icon name="arrow" className="flip" />
              </div>
            </Link>
          )}
          <nav className="tools" aria-label={t('Tools')}>
            {TOOLS.map(([to, icon, label]) => (
              <Link key={to} to={to}><Icon name={icon} size={24} />{t(label)}</Link>
            ))}
          </nav>
        </div>

        <div className="verse-band"><Verse verse={QUOTES.recite} /></div>

        <div className="section">
          <h2 className="section-title">{t('Explore')}</h2>
          <div className="grid">
            {MODULES.map((m) => (
              <Link key={m.to} to={m.to} className="card module toned" style={{ '--tone': m.tone }}>
                <p className="module-arabic tone-text" lang="ar" dir="rtl">{m.arabic}</p>
                <h3>{t(m.title)}</h3>
                <p className="muted small">{t(m.desc)}</p>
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
