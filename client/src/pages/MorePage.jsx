import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { useAuth } from '../context/AuthContext';
import { useLang } from '../context/LanguageContext';
import { useTheme } from '../context/ThemeContext';
import { dashboardPath } from '../data/paths';
import { Icon } from '../components/ui';

const TOOLS = [
  ['/quran/bookmarks', 'bookmark', 'Saved'],
  ['/quran/bookmarks?tab=notes', 'note', 'Notes'],
  ['/hifz', 'target', 'Hifz'],
  ['/calendar', 'calendar', 'Calendar'],
  ['/my-duas', 'heart', 'My Duas'],
  ['/salah', 'check', 'Prayer Tracker'],
  ['/kids', 'star', 'Kids corner'],
  ['/tools', 'list', 'All tools'],
];

const LINKS = [
  ['/prayer', 'bell', 'Reminders', 'Prayer, azkaar, revision'],
  ['/backup', 'download', 'Offline and backup', 'Quran, audio, sync'],
  ['/sources', 'note', 'Sources and credits', 'Who wrote what'],
];

function Segmented({ value, onChange, items, label }) {
  return (
    <div className="seg" role="radiogroup" aria-label={label}>
      {items.map(([v, text]) => (
        <button key={String(v)} type="button" role="radio" aria-checked={value === v} className={value === v ? 'on' : ''} onClick={() => onChange(v)}>{text}</button>
      ))}
    </div>
  );
}

export default function MorePage() {
  const { t } = useTranslation();
  const { user, logout } = useAuth();
  const { lang, setLanguage } = useLang();
  const { choice, setTheme } = useTheme();

  return (
    <div className="wrap more">
      <header className="more-top"><h1>{t('More')}</h1></header>
      <div className="stack">
        <section className="prof">
          <span className="av"><Icon name="user" size={24} /></span>
          <span className="grow">
            <strong>{user ? user.name : t('Sign In')}</strong>
            <small>{user ? t('Dashboard') : t('Sync your progress across devices')}</small>
          </span>
          <Link to={user ? dashboardPath(user.role) : '/login'} className="btn primary">{user ? t('Dashboard') : t('Sign In')}</Link>
        </section>

        <section aria-label={t('Tools')}>
          <div className="sec-head"><h2>{t('Tools')}</h2></div>
          <div className="grid4">
            {TOOLS.map(([to, icon, label]) => (
              <Link key={to} to={to}><span className="tile"><Icon name={icon} size={22} /></span><small>{t(label)}</small></Link>
            ))}
          </div>
        </section>

        <section aria-label={t('Settings')}>
          <div className="sec-head"><h2>{t('Settings')}</h2></div>
          <div className="setrows">
            <div className="setrow">
              <span className="tile"><Icon name="sun" size={20} /></span>
              <span className="grow"><strong>{t('Appearance')}</strong></span>
              <Segmented label={t('Appearance')} value={choice} onChange={setTheme} items={[['light', t('Light')], ['dark', t('Dark')], [null, t('Auto')]]} />
            </div>
            <div className="setrow">
              <span className="tile"><Icon name="list" size={20} /></span>
              <span className="grow"><strong>{t('Language')}</strong></span>
              <Segmented label={t('Language')} value={lang} onChange={setLanguage} items={[['en', 'English'], ['ur', 'اردو']]} />
            </div>
            {LINKS.map(([to, icon, label, sub]) => (
              <Link key={to} to={to} className="setrow">
                <span className="tile"><Icon name={icon} size={20} /></span>
                <span className="grow"><strong>{t(label)}</strong><small>{t(sub)}</small></span>
                <Icon name="arrow" className="flip" size={16} />
              </Link>
            ))}
            {user && (
              <button type="button" className="setrow" onClick={logout}>
                <span className="tile"><Icon name="logout" size={20} className="flip" /></span>
                <span className="grow"><strong>{t('Log out')}</strong></span>
              </button>
            )}
          </div>
        </section>
        <p className="more-foot">{t('No ads. No tracking. Free.')}</p>
      </div>
    </div>
  );
}
