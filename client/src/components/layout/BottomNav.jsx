import { NavLink } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { useAuth } from '../../context/AuthContext';
import { dashboardPath } from '../../data/paths';
import { Icon } from '../ui';

export default function BottomNav() {
  const { user } = useAuth();
  const { t } = useTranslation();
  const tabs = [
    { to: '/', icon: 'home', label: t('Home'), end: true },
    { to: '/quran', icon: 'book', label: t('Quran') },
    { to: '/learn', icon: 'learn', label: t('Learn') },
    { to: '/hifz', icon: 'target', label: t('Hifz') },
    { to: user ? dashboardPath(user.role) : '/login', icon: 'user', label: user ? t('Me') : t('Sign In') },
  ];
  return (
    <nav className="tabs" aria-label={t('Tabs')}>
      {tabs.map((tab) => (
        <NavLink key={tab.icon} to={tab.to} end={tab.end}>
          <Icon name={tab.icon} size={22} />
          <span>{tab.label}</span>
        </NavLink>
      ))}
    </nav>
  );
}
