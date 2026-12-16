import { useTranslation } from 'react-i18next';
import { useAuth } from '../context/AuthContext';
import { Icon } from './ui';

// Phones log out from the dashboard; the top bar only has room for it on wider screens
export default function LogoutButton() {
  const { logout } = useAuth();
  const { t } = useTranslation();
  return (
    <button type="button" className="btn danger block narrow-only" onClick={logout}>
      <Icon name="logout" size={18} className="flip" />{t('Log out')}
    </button>
  );
}
