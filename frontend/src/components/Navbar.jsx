import { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import NotificationCenter from './NotificationCenter';
import './Navbar.css';

export default function Navbar() {
  const { user, logout } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const navigate = useNavigate();
  const location = useLocation();
  const [menuOpen, setMenuOpen] = useState(false);

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  const isActive = (path) => location.pathname.startsWith(path);

  const initials = user?.name
    ? user.name.split(' ').map((n) => n[0]).join('').toUpperCase().slice(0, 2)
    : '';

  return (
    <nav className="navbar">
      <div className="container navbar-inner">
        <Link to="/" className="navbar-brand">
          <span className="brand-icon">⚡</span>
          <span className="brand-name">SkillBarter</span>
        </Link>

        {user && (
          <div className={`navbar-links ${menuOpen ? 'open' : ''}`}>
            {/* Show regular links for everyone logged in */}
            <Link to="/explore" className={`nav-link ${isActive('/explore') ? 'active' : ''}`} onClick={() => setMenuOpen(false)}>Explore</Link>
            <Link to="/sessions" className={`nav-link ${isActive('/sessions') ? 'active' : ''}`} onClick={() => setMenuOpen(false)}>Sessions</Link>
            <Link to="/roadmap" className={`nav-link ${isActive('/roadmap') ? 'active' : ''}`} onClick={() => setMenuOpen(false)}>Roadmap</Link>
            <Link to="/contact" className={`nav-link ${isActive('/contact') ? 'active' : ''}`} onClick={() => setMenuOpen(false)}>Contact Us</Link>
            <Link to="/chat" className={`nav-link ${isActive('/chat') ? 'active' : ''}`} onClick={() => setMenuOpen(false)}>Messages</Link>
            <Link to="/exchange" className={`nav-link ${isActive('/exchange') ? 'active' : ''}`} onClick={() => setMenuOpen(false)}>Exchange</Link>
            <Link to="/leaderboard" className={`nav-link ${isActive('/leaderboard') ? 'active' : ''}`} onClick={() => setMenuOpen(false)}>Leaderboard</Link>
            
            {/* Show Admin Center ONLY for admins */}
            {user.role === 'admin' && (
              <Link to="/admin" className={`nav-link nav-link-admin ${isActive('/admin') ? 'active' : ''}`} onClick={() => setMenuOpen(false)}>Admin Center</Link>
            )}
          </div>
        )}

        {user ? (
          <div className="navbar-user">
            <NotificationCenter />
            <button className="theme-toggle" onClick={toggleTheme} title="Toggle Theme">
              {theme === 'dark' ? '☀️' : '🌙'}
            </button>
            <div className="credit-pill">
              <span>⚡</span> {user.credits ?? '…'}
            </div>
            <div className="user-menu-wrap">
              <div className="avatar avatar-sm" onClick={() => setMenuOpen(!menuOpen)} style={{ cursor: 'pointer' }}>
                {user.avatar ? <img src={user.avatar} alt="" style={{ width: '100%', height: '100%', borderRadius: '50%' }} /> : initials}
              </div>
              <div className={`user-dropdown ${menuOpen ? 'open' : ''}`}>
                <div className="dropdown-header">
                  <div className="avatar avatar-md">{initials}</div>
                  <div>
                    <div className="font-bold" style={{ fontSize: '0.9rem' }}>{user.name}</div>
                    <div className="text-muted text-xs">{user.email}</div>
                  </div>
                </div>
                <div className="dropdown-divider" />
                <Link to="/dashboard" className="dropdown-item" onClick={() => setMenuOpen(false)}>👤 My Profile</Link>
                <Link to="/materials" className="dropdown-item" onClick={() => setMenuOpen(false)}>📁 Materials</Link>
                <Link to="/roadmap" className="dropdown-item" onClick={() => setMenuOpen(false)}>🗺️ My Roadmaps</Link>
                <Link to="/credits" className="dropdown-item" onClick={() => setMenuOpen(false)}>⚡ Credits</Link>
                {user.role === 'admin' && (
                  <Link to="/admin" className="dropdown-item" onClick={() => setMenuOpen(false)}>⚙️ Admin Dashboard</Link>
                )}
                <div className="dropdown-divider" />
                <button className="dropdown-item danger" onClick={handleLogout}>🚪 Sign Out</button>
              </div>
            </div>
          </div>
        ) : (
          <div className="flex gap-2 align-center">
            <button className="theme-toggle" onClick={toggleTheme} title="Toggle Theme">
              {theme === 'dark' ? '☀️' : '🌙'}
            </button>
            <Link to="/login"><button className="btn btn-secondary btn-sm">Login</button></Link>
            <Link to="/register"><button className="btn btn-primary btn-sm">Sign Up</button></Link>
          </div>
        )}
      </div>
    </nav>
  );
}
