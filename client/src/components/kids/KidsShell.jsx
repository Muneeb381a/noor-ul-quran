import { useEffect } from 'react';
import { NavLink, Link, Outlet } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { Icon } from '../ui';

// The Kids corner has its own look (cream, rounded, playful) and its own bottom bar
export default function KidsShell() {
  const { t } = useTranslation();
  useEffect(() => {
    const root = document.documentElement;
    root.dataset.kids = '1';
    return () => { delete root.dataset.kids; };
  }, []);
  return (
    <>
      <Outlet />
      <nav className="kids-bar" aria-label={t('Kids menu')}>
        <NavLink to="/kids" end><Icon name="star" size={22} /><span>{t('Play')}</span></NavLink>
        <NavLink to="/kids/rewards"><Icon name="target" size={22} /><span>{t('Rewards')}</span></NavLink>
        <Link to="/"><Icon name="home" size={22} /><span>{t('Grown-ups')}</span></Link>
      </nav>
    </>
  );
}
