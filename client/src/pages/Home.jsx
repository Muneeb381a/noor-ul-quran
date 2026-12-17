import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { useAuth } from '../context/AuthContext';
import { QUOTES } from '../data/verses';
import NextPrayer from '../components/NextPrayer';
import { Hero, Icon, Verse } from '../components/ui';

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

  return (
    <>
      <Hero center arabic="نور القرآن" title={t('The Light of the Quran')}
        subtitle={t('Read, learn and memorize the Quran. For students, teachers and families, completely free.')}>
        <div className="row">
          {!user && <Link to="/register" className="btn gold">{t('Start for Free')}</Link>}
          <Link to="/quran" className={`btn ${user ? 'gold' : 'on-hero'}`}><Icon name="book" size={18} />{t('Read Quran')}</Link>
        </div>
      </Hero>

      <div className="wrap">
        <div className="section stack">
          <NextPrayer />
          <div className="grid small-cells">
            {TOOLS.map(([to, icon, label]) => (
              <Link key={to} to={to} className="card" style={{ textAlign: 'center' }}>
                <Icon name={icon} size={26} />
                <div className="small">{t(label)}</div>
              </Link>
            ))}
          </div>
          <div className="card"><Verse verse={QUOTES.recite} /></div>
        </div>

        <div className="section">
          <h2 className="section-title">{t('Explore')}</h2>
          <div className="grid">
            {MODULES.map((m) => (
              <Link key={m.to} to={m.to} className="card toned" style={{ '--tone': m.tone }}>
                <p className="ar tone-text" lang="ar" style={{ fontSize: '1.6rem', textAlign: 'start' }} dir="ltr">{m.arabic}</p>
                <h3>{t(m.title)}</h3>
                <p className="muted small">{t(m.desc)}</p>
              </Link>
            ))}
          </div>
        </div>

        {!user && (
          <div className="section">
            <h2 className="section-title">{t('How it works')}</h2>
            <div className="grid">
              {STEPS.map((s, i) => (
                <div key={s.title} className="card">
                  <span className="tile">{i + 1}</span>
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
