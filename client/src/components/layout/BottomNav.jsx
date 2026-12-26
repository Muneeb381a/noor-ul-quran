import { NavLink } from 'react-router-dom';
import { useTranslation } from 'react-i18next';

// Bottom tab icons, drawn for this app: a line version, and a solid version for the tab you are on.
// The door, spine and tick of the solid icons are cut out with the pill colour.
const CUT = 'var(--tab-cut)';
const ICONS = {
  more: {
    line: (<><rect x="4" y="4" width="6.5" height="6.5" rx="2" /><rect x="13.5" y="4" width="6.5" height="6.5" rx="2" /><rect x="4" y="13.5" width="6.5" height="6.5" rx="2" /><rect x="13.5" y="13.5" width="6.5" height="6.5" rx="2" /></>),
    solid: (<><rect x="4" y="4" width="6.5" height="6.5" rx="2" fill="currentColor" /><rect x="13.5" y="4" width="6.5" height="6.5" rx="2" fill="currentColor" /><rect x="4" y="13.5" width="6.5" height="6.5" rx="2" fill="currentColor" /><rect x="13.5" y="13.5" width="6.5" height="6.5" rx="2" fill="currentColor" /></>),
  },
  home: {
    line: <path d="M4 10.6 12 4l8 6.6V19a1.5 1.5 0 0 1-1.5 1.5H15v-5.3H9v5.3H5.5A1.5 1.5 0 0 1 4 19z" />,
    solid: (<><path d="M4 10.6 12 4l8 6.6V19a1.5 1.5 0 0 1-1.5 1.5H5.5A1.5 1.5 0 0 1 4 19z" fill="currentColor" /><path d="M9.3 20.5v-5.3h5.4v5.3" fill={CUT} stroke="none" /></>),
  },
  quran: {
    line: <path d="M12 6.6C10.3 5.4 8 4.8 4.5 4.8v12.9c3.5 0 5.8.5 7.5 1.7 1.7-1.2 4-1.7 7.5-1.7V4.8c-3.5 0-5.8.6-7.5 1.8zM12 6.6v12.8" />,
    solid: (<><path d="M12 6.6C10.3 5.4 8 4.8 4.5 4.8v12.9c3.5 0 5.8.5 7.5 1.7 1.7-1.2 4-1.7 7.5-1.7V4.8c-3.5 0-5.8.6-7.5 1.8z" fill="currentColor" /><path d="M12 6.8v12.4" stroke={CUT} strokeWidth="1.6" /></>),
  },
  prayer: {
    line: <path d="M2.5 20.5h19M6.6 20.5v-3c0-3.6 2.4-6 5.4-7.9 3 1.9 5.4 4.3 5.4 7.9v3M12 9.6V6.4M3 20.5V10.4l1.4-2.6 1.4 2.6v10.1M18.2 20.5V10.4l1.4-2.6 1.4 2.6v10.1" />,
    solid: (<><path d="M6.6 20.5v-3c0-3.6 2.4-6 5.4-7.9 3 1.9 5.4 4.3 5.4 7.9v3z" fill="currentColor" /><path d="M3 20.5V10.4l1.4-2.6 1.4 2.6v10.1zM18.2 20.5V10.4l1.4-2.6 1.4 2.6v10.1z" fill="currentColor" /><path d="M2.5 20.5h19M12 9.6V6.4" /></>),
  },
  learn: {
    line: <path d="m2.5 9.6 9.5-4.6 9.5 4.6-9.5 4.6zM6.7 11.9v4.1c0 1.3 2.4 2.8 5.3 2.8s5.3-1.5 5.3-2.8v-4.1M21.5 9.6v5.2" />,
    solid: (<><path d="m2.5 9.6 9.5-4.6 9.5 4.6-9.5 4.6z" fill="currentColor" /><path d="M6.7 12.4v3.6c0 1.3 2.4 2.8 5.3 2.8s5.3-1.5 5.3-2.8v-3.6l-5.3 2.5z" fill="currentColor" /><path d="M21.5 9.6v5.2" /></>),
  },
  hifz: {
    line: <path d="M12 3.5a8.5 8.5 0 1 0 0 17 8.5 8.5 0 0 0 0-17zM8.2 12.3l2.6 2.6 5-5.3" />,
    solid: (<><circle cx="12" cy="12" r="8.5" fill="currentColor" /><path d="M8.2 12.3l2.6 2.6 5-5.3" stroke={CUT} strokeWidth="2" /></>),
  },
};

function TabIcon({ name, active }) {
  const ic = ICONS[name];
  return (
    <span className="tab-ic">
      <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        {active ? ic.solid : ic.line}
      </svg>
    </span>
  );
}

export default function BottomNav() {
  const { t } = useTranslation();
  const tabs = [
    { to: '/', icon: 'home', label: t('Home'), end: true },
    { to: '/quran', icon: 'quran', label: t('Quran') },
    { to: '/prayer', icon: 'prayer', label: t('Prayer') },
    { to: '/learn', icon: 'learn', label: t('Learn') },
    { to: '/more', icon: 'more', label: t('More') },
  ];
  return (
    <nav className="tabs" aria-label={t('Tabs')}>
      {tabs.map((tab) => (
        <NavLink key={tab.icon} to={tab.to} end={tab.end}>
          {({ isActive }) => (<><TabIcon name={tab.icon} active={isActive} /><span className="tab-label">{tab.label}</span></>)}
        </NavLink>
      ))}
    </nav>
  );
}
