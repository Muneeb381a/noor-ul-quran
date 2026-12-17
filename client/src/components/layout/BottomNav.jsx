import { NavLink } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { Icon } from '../ui';

export default function BottomNav() {
  const { t } = useTranslation();
  const tabs = [
    { to: '/', icon: 'home', label: t('Home'), end: true },
    { to: '/quran', icon: 'book', label: t('Quran') },
    { to: '/prayer', icon: 'clock', label: t('Prayer') },
    { to: '/learn', icon: 'learn', label: t('Learn') },
    { to: '/hifz', icon: 'target', label: t('Hifz') },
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
