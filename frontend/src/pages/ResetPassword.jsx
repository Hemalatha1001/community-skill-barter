import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import api from '../api/axios';
import './Auth.css';

export default function ResetPassword() {
  const [email, setEmail] = useState('');
  const [otp, setOtp] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (password !== confirmPassword) {
      return setError('Passwords do not match');
    }
    if (otp.length !== 6) {
      return setError('Please enter a valid 6-digit OTP');
    }

    setMessage('');
    setError('');
    setLoading(true);
    try {
      const { data } = await api.post(`/auth/reset-password/${otp}`, { email, password });
      setMessage(data.message);
      setTimeout(() => navigate('/login'), 3000);
    } catch (err) {
      setError(err.response?.data?.message || 'Reset failed. Check your OTP and email.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-page hero-bg">
      <div className="auth-card card">
        <h1 className="auth-title">Reset Password</h1>
        <p className="auth-subtitle text-muted">Enter the 6-digit code from your email</p>

        {message && <div className="alert alert-success">{message} Redirecting to login...</div>}
        {error && <div className="alert alert-error">{error}</div>}

        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label className="form-label">Email</label>
            <input 
              className="form-control" 
              type="email" 
              placeholder="you@example.com" 
              value={email}
              onChange={(e) => setEmail(e.target.value)} 
              required 
            />
          </div>
          <div className="form-group">
            <label className="form-label">OTP Code</label>
            <input 
              className="form-control" 
              type="text" 
              maxLength="6"
              placeholder="123456" 
              value={otp}
              onChange={(e) => setOtp(e.target.value.replace(/\D/g, ''))} 
              required 
            />
          </div>
          <div className="form-group">
            <label className="form-label">New Password</label>
            <input 
              className="form-control" 
              type="password" 
              placeholder="••••••••" 
              value={password}
              onChange={(e) => setPassword(e.target.value)} 
              required 
            />
          </div>
          <div className="form-group">
            <label className="form-label">Confirm Password</label>
            <input 
              className="form-control" 
              type="password" 
              placeholder="••••••••" 
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)} 
              required 
            />
          </div>
          <button className="btn btn-primary btn-block" type="submit" disabled={loading}>
            {loading ? 'Resetting...' : 'Update Password'}
          </button>
        </form>

        <p className="auth-footer text-muted">
          Back to <Link to="/login" className="text-accent">Login</Link>
        </p>
      </div>
    </div>
  );
}
