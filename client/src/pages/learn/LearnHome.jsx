import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { Hero, Icon } from '../../components/ui';

const MODULES = [
  { path: '/learn/qaida', arabic: 'القاعدة النورانية', title: 'Noorani Qaida', tag: 'Beginner', badge: '10 lessons', tone: '#0d9488',
    desc: 'Arabic letters, letter forms, harakat and joined words, with audio.' },
  { path: '/learn/tajweed', arabic: 'أحكام التجويد', title: 'Tajweed Rules', tag: 'Intermediate', badge: '14 rules', tone: '#dc2626',
    desc: 'Rules of correct recitation, colour-coded with examples from the Quran.' },
  { path: '/learn/duas', arabic: 'الأدعية والأذكار', title: 'Duas & Adhkar', tag: 'Daily', badge: '61 duas', tone: '#7c3aed',
    desc: 'Duas from the Quran and Sunnah with transliteration, translation and audio.' },
  { path: '/learn/namaz', arabic: 'كيفية الصلاة', title: 'Namaz Guide', tag: 'Essential', badge: '5 prayers', tone: '#0284c7',
    desc: 'Wudu and prayer method, step by step.' },
  { path: '/guides', arabic: 'أحكام وآداب', title: 'Islamic Guides', tag: 'Guides', badge: '10 guides', tone: '#0d9488',
    desc: 'Ayat al-Kursi, Jumu‘ah, fasting, Eid, Zakat, Sadaqah, Ramadan, Hajj, Qurbani and Nikah.' },
  { path: '/seerah', arabic: 'السيرة النبوية', title: 'Life of the Prophet ﷺ', tag: 'Seerah', badge: '19 events', tone: '#b45309',
    desc: 'A timeline of the main events, from his birth to his passing.' },
  { path: '/learn/janaza', arabic: 'صلاة الجنازة', title: 'Namaz-e-Janaza', tag: 'Fardh Kifayah', badge: '4 takbeers', tone: '#64748b',
    desc: 'The funeral prayer, duas for the deceased and burial duas.' },
];

const TIPS = [
  'Start with Qaida if you are new to Arabic letters',
  'Apply Tajweed rules while reading the Quran daily',
  'Memorize one new dua every week',
  'Learn the complete Namaz method with its duas',
];

export default function LearnHome() {
  const { t } = useTranslation();
  return (
    <>
      <Hero eyebrow={t('Learning centre')} title={t('Learn')} subtitle={t('From the first letter to the daily prayers.')} />
      <div className="wrap">
        <div className="section grid">
          {MODULES.map((m) => (
            <Link key={m.path} to={m.path} className="card toned" style={{ '--tone': m.tone }}>
              <div className="row between">
                <span className="badge">{t(m.tag)}</span>
                <span className="small muted">{t(m.badge)}</span>
              </div>
              <p className="ar tone-text" lang="ar" dir="ltr" style={{ fontSize: '1.5rem' }}>{m.arabic}</p>
              <h2 style={{ fontSize: '1.1rem' }}>{t(m.title)}</h2>
              <p className="muted small">{t(m.desc)}</p>
            </Link>
          ))}
        </div>
        <div className="section">
          <div className="card stack">
            <h2 className="section-title">{t('Tips')}</h2>
            {TIPS.map((tip) => (
              <p key={tip} className="row small"><Icon name="check" size={16} /><span className="grow">{t(tip)}</span></p>
            ))}
          </div>
        </div>
      </div>
    </>
  );
}
