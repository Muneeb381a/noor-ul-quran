import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import toast from 'react-hot-toast';
import { useAuth } from '../context/AuthContext';
import { dashboardPath } from '../data/paths';

const ROLES = [
  { key: 'student', label: 'Student', desc: 'Learn and track Hifz' },
  { key: 'teacher', label: 'Teacher', desc: 'Manage students' },
  { key: 'parent', label: 'Parent', desc: 'Monitor progress' },
];

export default function Register() {
  const [form, setForm] = useState({ name: '', email: '', password: '', role: 'student' });
  const [loading, setLoading] = useState(false);
  const { register } = useAuth();
  const { t } = useTranslation();
  const navigate = useNavigate();
  const set = (key) => (e) => setForm((p) => ({ ...p, [key]: e.target.value }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const user = await register(form);
      toast.success(t('Account created! Ahlan wa sahlan'));
      navigate(dashboardPath(user.role));
    } catch {
      toast.error(t('Registration failed, please try again'));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="wrap section" style={{ maxWidth: 480 }}>
      <div className="card stack">
        <div className="center">
          <p className="ar" lang="ar" style={{ fontSize: '2rem', color: 'var(--primary)' }}>نور القرآن</p>
          <h1 style={{ fontSize: '1.4rem' }}>{t('Create your account')}</h1>
          <p className="muted small">{t('Free forever')}</p>
        </div>
        <form className="stack" onSubmit={handleSubmit}>
          <label className="field">
            <span>{t('Full Name')}</span>
            <input className="input" autoComplete="name" required value={form.name} onChange={set('name')} />
          </label>
          <label className="field">
            <span>{t('Email address')}</span>
            <input className="input" type="email" autoComplete="email" dir="ltr" required value={form.email} onChange={set('email')} />
          </label>
          <label className="field">
            <span>{t('Password')}</span>
            <input className="input" type="password" autoComplete="new-password" dir="ltr" required minLength={6}
              placeholder={t('At least 6 characters')} value={form.password} onChange={set('password')} />
          </label>
          <div className="field">
            <span>{t('I am a...')}</span>
            {ROLES.map((r) => (
              <button key={r.key} type="button" aria-pressed={form.role === r.key}
                className={`choice${form.role === r.key ? ' active' : ''}`}
                onClick={() => setForm((p) => ({ ...p, role: r.key }))}>
                <strong>{t(r.label)}</strong>
                <span className="muted small">{t(r.desc)}</span>
              </button>
            ))}
          </div>
          <button type="submit" className="btn primary block" disabled={loading}>
            {loading ? t('Creating account...') : t('Create Free Account')}
          </button>
        </form>
        <Link to="/login" className="btn block">{t('Sign In Instead')}</Link>
      </div>
    </div>
  );
}
