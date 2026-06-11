import { useState, useEffect } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import './Auth.css';

export default function Login({ adminContext }) {
  const location = useLocation();
  const isAdminLogin = adminContext || new URLSearchParams(location.search).get('role') === 'admin';
  const [form, setForm] = useState({ email: '', password: '' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const user = await login(form.email, form.password);
      if (user.role === 'admin') {
        navigate('/admin');
      } else {
        navigate('/');
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Login failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-page hero-bg">
      <div className="auth-card card">
        <div className="auth-logo">{isAdminLogin ? '🛠️' : '⚡'}</div>
        <h1 className="auth-title">{isAdminLogin ? 'Admin Portal' : 'Welcome back'}</h1>
        <p className="auth-subtitle text-muted">{isAdminLogin ? 'Management access for SkillBarter' : 'Sign in to your SkillBarter account'}</p>

        {error && <div className="alert alert-error">{error}</div>}

        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label className="form-label">Email</label>
            <input className="form-control" type="email" placeholder="you@example.com" value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })} required />
          </div>
          <div className="form-group">
            <label className="form-label">Password</label>
            <input className="form-control" type="password" placeholder="••••••••" value={form.password}
              onChange={(e) => setForm({ ...form, password: e.target.value })} required />
            <div style={{ textAlign: 'right', marginTop: '5px' }}>
              <Link to="/forgot-password" style={{ fontSize: '0.85rem', color: 'var(--accent)' }}>Forgot Password?</Link>
            </div>
          </div>
          <button className="btn btn-primary btn-block btn-lg" type="submit" disabled={loading}>
            {loading ? 'Signing in…' : 'Sign In'}
          </button>
        </form>

        <p className="auth-footer text-muted">
          Don't have an account? <Link to="/register" className="text-accent">Sign up free</Link>
        </p>
      </div>

      <div className="auth-features">
        {['🎯 Find your perfect skill match', '⚡ Earn credits by teaching', '🎥 Live video sessions', '📜 Download session materials'].map((f, i) => (
          <div key={i} className="auth-feature">{f}</div>
        ))}
      </div>
    </div>
  );
}
