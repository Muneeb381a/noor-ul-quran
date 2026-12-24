import { Link, NavLink } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { useAuth } from '../../context/AuthContext';
import { useLang } from '../../context/LanguageContext';
import { useTheme } from '../../context/ThemeContext';
import { dashboardPath } from '../../data/paths';
import EventTicker from './EventTicker';
import { Icon } from '../ui';

export default function Navbar() {
  const { user, logout } = useAuth();
  const { lang, toggleLang } = useLang();
  const { theme, toggleTheme } = useTheme();
  const { t } = useTranslation();

  return (
    <>
    <nav className="appbar" aria-label={t('Main')}>
      <div className="wrap">
        <Link to="/" className="brand"><b aria-hidden="true"><img src="/favicon.svg" alt="" width="40" height="40" /></b><span dir="ltr">NoorulQuran</span></Link>
        <div className="navlinks">
          <NavLink to="/quran">{t('Quran')}</NavLink>
          <NavLink to="/prayer">{t('Prayer')}</NavLink>
          <NavLink to="/learn">{t('Learn')}</NavLink>
          {user && <NavLink to="/hifz">{t('Hifz')}</NavLink>}
          {user && <NavLink to={dashboardPath(user.role)}>{t('Dashboard')}</NavLink>}
        </div>
        <button type="button" className="chip" onClick={toggleLang} lang={lang === 'en' ? 'ur' : 'en'}>
          {lang === 'en' ? 'اردو' : 'English'}
        </button>
        <button type="button" className="icon-btn" onClick={toggleTheme} aria-label={theme === 'dark' ? t('Light mode') : t('Dark mode')}>
          <Icon name={theme === 'dark' ? 'sun' : 'moon'} />
        </button>
        {/* phones have no room for more: account and sign-in share one icon there */}
        <Link to={user ? dashboardPath(user.role) : '/login'} className="icon-btn narrow-only" aria-label={user ? t('Dashboard') : t('Sign In')}>
          <Icon name="user" />
        </Link>
        {user ? (
          <button type="button" className="icon-btn wide-only" onClick={logout} aria-label={t('Log out')} title={t('Log out')}>
            <Icon name="logout" className="flip" />
          </button>
        ) : (
          <Link to="/login" className="btn primary wide-only">{t('Sign In')}</Link>
        )}
      </div>
    </nav>
    <EventTicker />
    </>
  );
}
