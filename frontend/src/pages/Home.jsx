import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import api from '../api/axios';
import './Home.css';

export default function Home() {
  const { user } = useAuth();
  const [formData, setFormData] = useState({ name: '', email: '', message: '' });
  const [status, setStatus] = useState({ type: '', msg: '' });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setStatus({ type: 'info', msg: 'Sending...' });
    try {
      await api.post('/contact', formData);
      setStatus({ type: 'success', msg: 'Message sent! We will get back to you soon.' });
      setFormData({ name: '', email: '', message: '' });
    } catch (err) {
      setStatus({ type: 'error', msg: err.response?.data?.message || 'Failed to send message' });
    }
  };

  const handleChange = (e) => setFormData({ ...formData, [e.target.name]: e.target.value });

  return (
    <div className="home-page">
      {/* Hero Section */}
      <section className="hero-section">
        <div className="container grid-2 align-center">
          <div className="hero-content animate-up">
            <div className="stat-pill">
              <span className="pulse">●</span> 1,240+ Active Exchanges Today
            </div>
            <h1 className="hero-title">
              Exchange Knowledge. <br />
              <span className="gradient-text">Shape Futures.</span>
            </h1>
            <p className="hero-subtitle">
              Find What You Need,Offer What You Know
              The premium peer-to-peer ecosystem where expertise is the only currency.
              Join thousands trading skills in real-time.
            </p>
            <div className="hero-actions flex gap-4">
              {user ? (
                <Link to="/dashboard" className="btn-premium">Open Dashboard</Link>
              ) : (
                <>
                  <Link to="/register" className="btn-premium">Start Learning Free</Link>
                  <div className="flex gap-2">
                    <Link to="/login" className="btn btn-secondary btn-lg" style={{ borderRadius: 12 }}>User Sign In</Link>
                    <Link to="/admin-login" className="btn btn-warning btn-lg" style={{ borderRadius: 12 }}>Admin Login</Link>
                  </div>
                </>
              )}
            </div>
          </div>
          <div className="hero-visual">
            <div className="floating-blob"></div>
            <div className="glass-card main-hero-card floating">
              <div className="flex-between mb-4">
                <div className="flex gap-2">
                  <div className="dot red"></div>
                  <div className="dot yellow"></div>
                  <div className="dot green"></div>
                </div>
                <div className="text-xs opacity-50">SkillBarter v2.0</div>
              </div>
              <div className="hero-preview-box mb-4">
                <div className="flex gap-3 align-center">
                  <div className="avatar">JD</div>
                  <div>
                    <div className="font-bold">John Doe</div>
                    <div className="text-xs opacity-60">Fullstack Expert</div>
                  </div>
                </div>
                <div className="mt-3 p-3 bg-white-10 rounded-lg text-sm flex-between">
                  <span className="opacity-70">Experience level</span>
                  <span className="text-accent font-bold">Verified Expert</span>
                </div>
              </div>
              <div className="flex-between">
                <span className="badge badge-success">Match Level: 98%</span>
                <button className="btn btn-primary btn-sm">Connect Now</button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Modern Features */}
      <section className="container py-5">
        <div className="text-center mb-5">
          <h2 className="section-title">Beyond Standard <span className="text-accent">Learning</span></h2>
          <p className="text-muted">Experience a platform built for the modern educator.</p>
        </div>
        <div className="feature-grid-home">
          {[
            { icon: '💎', title: 'Premium Matching', desc: 'Our algorithm connects you with perfect matches based on verified expertise.' },
            { icon: '📹', title: 'Live Collaboration', desc: 'Interactive sessions with integrated HD video and real-time document sharing.' },
            { icon: '🛡️', title: 'Skill Authority', desc: 'Get your skills verified by industry experts and earn global recognition.' }
          ].map((f, i) => (
            <div key={i} className="feature-item-premium">
              <div className="text-3xl mb-4">{f.icon}</div>
              <h3 className="mb-2">{f.title}</h3>
              <p className="text-secondary text-sm">{f.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Admin Quick Link (If needed for easy access during test) */}
      {!user && (
        <section className="container mb-5">
          <div className="glass-card text-center admin-access-card py-4">
            <h3 className="mb-2">System Administrator?</h3>
            <p className="text-sm mb-3 opacity-70">Access the central control unit to manage global operations.</p>
            <Link to="/admin-login" className="btn btn-sm btn-warning">Admin Secure Access</Link>
          </div>
        </section>
      )}

      {/* Simple Footer */}
      <footer className="py-5 border-t border-white-10">
        <div className="container flex-between align-center">
          <div className="flex gap-2 align-center font-bold">
            <span className="text-accent">⚡</span> SkillBarter
          </div>
          <div className="flex gap-5 text-sm opacity-60">
            <Link to="/privacy">Privacy</Link>
            <Link to="/terms">Terms</Link>
            <Link to="/credits">Credits</Link>
            <Link to="/support">Support</Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
