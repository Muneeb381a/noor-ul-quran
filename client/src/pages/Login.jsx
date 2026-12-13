import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import toast from 'react-hot-toast';
import { useAuth } from '../context/AuthContext';
import { dashboardPath } from '../data/paths';

export default function Login() {
  const [form, setForm] = useState({ email: '', password: '' });
  const [loading, setLoading] = useState(false);
  const { login } = useAuth();
  const { t } = useTranslation();
  const navigate = useNavigate();
  const set = (key) => (e) => setForm((p) => ({ ...p, [key]: e.target.value }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const user = await login(form.email, form.password);
      toast.success(t('Marhaba, {{name}}!', { name: user.name }));
      navigate(dashboardPath(user.role));
    } catch {
      toast.error(t('Invalid email or password'));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="wrap section" style={{ maxWidth: 440 }}>
      <div className="card stack">
        <div className="center">
          <p className="ar" lang="ar" style={{ fontSize: '2rem', color: 'var(--primary)' }}>نور القرآن</p>
          <h1 style={{ fontSize: '1.4rem' }}>{t('Welcome back')}</h1>
          <p className="muted small">{t('Sign in to continue your Quranic journey')}</p>
        </div>
        <form className="stack" onSubmit={handleSubmit}>
          <label className="field">
            <span>{t('Email address')}</span>
            <input className="input" type="email" autoComplete="email" dir="ltr" required value={form.email} onChange={set('email')} />
          </label>
          <label className="field">
            <span>{t('Password')}</span>
            <input className="input" type="password" autoComplete="current-password" dir="ltr" required value={form.password} onChange={set('password')} />
          </label>
          <button type="submit" className="btn primary block" disabled={loading}>
            {loading ? t('Signing in...') : t('Sign In')}
          </button>
        </form>
        <Link to="/register" className="btn block">{t('Create a Free Account')}</Link>
      </div>
    </div>
  );
}
