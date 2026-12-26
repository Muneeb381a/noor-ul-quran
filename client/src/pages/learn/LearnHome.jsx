import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { Hero, Icon } from '../../components/ui';
import SourceNote from '../../components/SourceNote';

// Six main learning areas, shown as a 2-column pastel grid.
const GRID = [
  { path: '/learn/qaida', arabic: 'القاعدة', title: 'Noorani Qaida', sub: '10 lessons', tone: 'c1' },
  { path: '/learn/tajweed', arabic: 'التجويد', title: 'Tajweed Rules', sub: '14 rules', tone: 'c2' },
  { path: '/hifz', arabic: 'الحفظ', title: 'Hifz', sub: 'Memorise and revise', tone: 'c3' },
  { path: '/learn/namaz', arabic: 'الصلاة', title: 'Namaz Guide', sub: '5 prayers', tone: 'c4' },
  { path: '/learn/duas', arabic: 'الدعاء', title: 'Duas & Adhkar', sub: '61 duas', tone: 'c6' },
  { path: '/kids', arabic: 'أطفال', title: 'Kids corner', sub: 'Games and stars', tone: 'c5' },
];

const MORE = [
  { path: '/guides', title: 'Islamic Guides', sub: 'Jumu‘ah, fasting, Eid, Zakat, Hajj and more' },
  { path: '/seerah', title: 'Life of the Prophet ﷺ', sub: '19 events, from birth to passing' },
  { path: '/learn/janaza', title: 'Namaz-e-Janaza', sub: 'The funeral prayer and duas' },
];

const QAIDA_LESSONS = 10;
function qaidaDone() {
  try { return Object.keys(JSON.parse(localStorage.getItem('nq_qaida_progress')) || {}).length; } catch { return 0; }
}

export default function LearnHome() {
  const { t } = useTranslation();
  const done = Math.min(qaidaDone(), QAIDA_LESSONS);
  const started = done > 0;
  return (
    <>
      <Hero title={t('Learn')} subtitle={t('From the first letter to the daily prayers.')} />
      <div className="wrap">
        <Link to="/learn/qaida" className="continue learn-continue section">
          <div className="grow">
            <small>{started ? t('Continue') : t('Start here')}</small>
            <strong>{t('Noorani Qaida')}</strong>
            <span className="progress-line" role="progressbar" aria-valuenow={done} aria-valuemin={0} aria-valuemax={QAIDA_LESSONS}>
              <i style={{ width: `${(done / QAIDA_LESSONS) * 100}%` }} />
            </span>
            <small>{t('{{n}} of {{total}} lessons', { n: done, total: QAIDA_LESSONS })}</small>
          </div>
          <span className="btn-resume">{started ? t('Resume') : t('Begin')}</span>
        </Link>

        <div className="section learn-grid">
          {GRID.map((m) => (
            <Link key={m.path} to={m.path} className={`lc ${m.tone}`}>
              <span className="lc-ar" lang="ar" aria-hidden="true">{m.arabic}</span>
              <span><strong>{t(m.title)}</strong><small>{t(m.sub)}</small></span>
            </Link>
          ))}
        </div>

        <div className="section">
          <h2 className="section-title">{t('Islamic guides')}</h2>
          <div className="today-list">
            {MORE.map((m) => (
              <Link key={m.path} to={m.path} className="today-row row">
                <span className="grow"><strong>{t(m.title)}</strong><small className="muted" style={{ display: 'block' }}>{t(m.sub)}</small></span>
                <Icon name="arrow" size={18} className="flip" />
              </Link>
            ))}
          </div>
        </div>
        <SourceNote ids={['written']} />
      </div>
    </>
  );
}
