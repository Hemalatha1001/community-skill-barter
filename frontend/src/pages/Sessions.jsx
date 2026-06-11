import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import api from '../api/axios';
import { useAuth } from '../context/AuthContext';
import FeedbackModal from '../components/FeedbackModal';
import './Sessions.css';

// ─── Create Session Modal (inline component) ────────────────────────────────
function CreateSessionModal({ onClose, onCreated }) {
  const [form, setForm] = useState({
    title: '',
    description: '',
    skillId: '',
    scheduledAt: '',
    duration: 60,
    maxParticipants: 10,
    creditsPerParticipant: 10,
    isPublic: true,
  });
  const [skills, setSkills] = useState([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    api.get('/skills').then(({ data }) => setSkills(data)).catch(() => {});
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const { data } = await api.post('/sessions', form);
      onCreated(data);
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to create session');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal" style={{ maxWidth: 560 }} onClick={e => e.stopPropagation()}>
        <div className="flex-between align-center mb-4">
          <h2 className="section-title mb-0">🎓 Create Live Session</h2>
          <button className="btn btn-secondary btn-sm" onClick={onClose}>✕</button>
        </div>
        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label className="form-label">Session Title *</label>
            <input
              className="form-control"
              placeholder="e.g. React Hooks Deep Dive"
              value={form.title}
              onChange={e => setForm({ ...form, title: e.target.value })}
              required
            />
          </div>
          <div className="form-group">
            <label className="form-label">Description</label>
            <textarea
              className="form-control"
              placeholder="What will learners gain from this session?"
              rows={3}
              value={form.description}
              onChange={e => setForm({ ...form, description: e.target.value })}
            />
          </div>
          <div className="form-group">
            <label className="form-label">Skill *</label>
            <select
              className="form-control"
              value={form.skillId}
              onChange={e => setForm({ ...form, skillId: e.target.value })}
              required
            >
              <option value="">Select a skill…</option>
              {skills.map(s => (
                <option key={s._id} value={s._id}>{s.name} ({s.category})</option>
              ))}
            </select>
          </div>
          <div className="grid-2">
            <div className="form-group">
              <label className="form-label">Scheduled At *</label>
              <input
                className="form-control"
                type="datetime-local"
                value={form.scheduledAt}
                onChange={e => setForm({ ...form, scheduledAt: e.target.value })}
                required
              />
            </div>
            <div className="form-group">
              <label className="form-label">Duration (min)</label>
              <input
                className="form-control"
                type="number"
                min={15}
                max={240}
                value={form.duration}
                onChange={e => setForm({ ...form, duration: +e.target.value })}
              />
            </div>
          </div>
          <div className="grid-2">
            <div className="form-group">
              <label className="form-label">Max Participants</label>
              <input
                className="form-control"
                type="number"
                min={1}
                max={50}
                value={form.maxParticipants}
                onChange={e => setForm({ ...form, maxParticipants: +e.target.value })}
              />
            </div>
            <div className="form-group">
              <label className="form-label">Credits/Participant</label>
              <input
                className="form-control"
                type="number"
                min={0}
                max={100}
                value={form.creditsPerParticipant}
                onChange={e => setForm({ ...form, creditsPerParticipant: +e.target.value })}
              />
            </div>
          </div>
          <div className="form-group">
            <label className="flex gap-3 align-center cursor-pointer">
              <input
                type="checkbox"
                checked={form.isPublic}
                onChange={e => setForm({ ...form, isPublic: e.target.checked })}
              />
              <span className="form-label mb-0">Make session public (visible to all users)</span>
            </label>
          </div>
          <div className="flex gap-3 mt-2">
            <button className="btn btn-primary flex-1" type="submit" disabled={loading}>
              {loading ? 'Creating…' : '🚀 Create Session'}
            </button>
            <button className="btn btn-secondary" type="button" onClick={onClose}>Cancel</button>
          </div>
        </form>
      </div>
    </div>
  );
}

// ─── Main Sessions Page ──────────────────────────────────────────────────────
export default function Sessions() {
  const { refreshUser, user } = useAuth();
  const navigate = useNavigate();
  const [sessions, setSessions] = useState([]);
  const [mySessions, setMySessions] = useState({ asMentor: [], asParticipant: [] });
  const [loading, setLoading] = useState(true);
  const [tab, setTab] = useState('browse');
  const [selectedForFeedback, setSelectedForFeedback] = useState(null);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [joiningId, setJoiningId] = useState(null);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const [allRes, myRes] = await Promise.all([
        api.get('/sessions'),
        api.get('/sessions/my')
      ]);
      setSessions(allRes.data);
      setMySessions(myRes.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleJoin = async (session) => {
    setJoiningId(session._id);
    try {
      const res = await api.post(`/sessions/${session._id}/join`);
      refreshUser();
      // Use roomId from response or fall back to the session we already have
      const roomId = res.data.session?.roomId || session.roomId;
      await fetchData();
      navigate(`/live/${roomId}`);
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to join session');
    } finally {
      setJoiningId(null);
    }
  };

  const alreadyIn = (s) => {
    if (!user) return false;
    const isMentor = (s.mentor?._id || s.mentor) === user._id;
    const isParticipant = s.participants?.some(p => (p._id || p) === user._id);
    return isMentor || isParticipant;
  };

  if (loading) return <div className="spinner" />;

  return (
    <div className="page">
      {/* Header */}
      <div className="hero-bg" style={{ padding: '40px 0', borderBottom: '1px solid var(--border)' }}>
        <div className="container">
          <div className="flex-between align-center">
            <div>
              <Link to="/dashboard" className="text-accent text-xs hover-underline mb-1" style={{ display: 'block' }}>
                ← Back to Dashboard
              </Link>
              <h1 className="section-title mb-0" style={{ fontSize: '2rem' }}>Live Sessions</h1>
              <p className="text-sm text-secondary">Discover, teach, and learn with the community.</p>
            </div>
            <div className="flex gap-3 align-center">
              <span className="badge badge-purple">🌍 {sessions.length} Public Sessions</span>
            </div>
          </div>
        </div>
      </div>

      <div className="container mt-4">
        <div className="tabs mb-4">
          <button className={`tab ${tab === 'browse' ? 'active' : ''}`} onClick={() => setTab('browse')}>
            🌍 Browse Public
          </button>
          <button className={`tab ${tab === 'mine' ? 'active' : ''}`} onClick={() => setTab('mine')}>
            🏠 My Schedule
          </button>
        </div>

        {/* Browse Tab */}
        {tab === 'browse' && (
          <div className="grid-3">
            {sessions.length > 0 ? sessions.map((s) => (
              <div key={s._id} className="card session-card" style={{ display: 'flex', flexDirection: 'column' }}>
                <div className="flex-between mb-2">
                  <span className="badge badge-purple">{s.skill?.name}</span>
                  <span className={`badge ${s.status === 'live' ? 'badge-green' : s.status === 'ended' ? 'badge-gray' : 'badge-yellow'}`}>
                    {s.status === 'live' ? '🔴 LIVE' : s.status === 'ended' ? '✅ Ended' : '⏳ Upcoming'}
                  </span>
                </div>
                <h3 className="mb-1">{s.title}</h3>
                <p className="text-sm text-secondary mb-3" style={{ flex: 1 }}>{s.description}</p>
                <div className="flex-between align-center mb-2">
                  <div className="flex gap-2 align-center">
                    <div className="avatar avatar-sm">{s.mentor?.name?.[0]}</div>
                    <span className="text-xs">{s.mentor?.name}</span>
                  </div>
                  <span className="text-xs font-bold text-accent">⚡ {s.creditsPerParticipant} credits</span>
                </div>
                <div className="dropdown-divider mt-1 mb-2" />
                <div className="flex gap-2 flex-wrap mb-3">
                  <span className="badge badge-gray">🕒 {new Date(s.scheduledAt).toLocaleString()}</span>
                  <span className="badge badge-gray">⏳ {s.duration} min</span>
                  <span className="badge badge-gray">👥 {s.participants?.length}/{s.maxParticipants}</span>
                </div>
                {s.status === 'ended' ? (
                  <button className="btn btn-secondary btn-block btn-sm" disabled>Session Ended</button>
                ) : alreadyIn(s) ? (
                  <Link to={`/live/${s.roomId}`}>
                    <button className="btn btn-secondary btn-block btn-sm">🔷 Enter Room</button>
                  </Link>
                ) : (
                  <button
                    className="btn btn-primary btn-block btn-sm"
                    onClick={() => handleJoin(s)}
                    disabled={joiningId === s._id || s.participants?.length >= s.maxParticipants}
                  >
                    {joiningId === s._id ? 'Joining…' : s.participants?.length >= s.maxParticipants ? 'Full' : 'Join Class'}
                  </button>
                )}
              </div>
            )) : (
              <div className="empty-state card col-span-3 text-center py-5">
                <div style={{ fontSize: '3rem' }}>📭</div>
                <h3 className="mt-3">No Public Sessions Yet</h3>
                <p className="text-muted mb-3">Be the first to create a live learning session!</p>
                <button className="btn btn-primary" onClick={() => setTab('mine')}>
                  + Create a Session
                </button>
              </div>
            )}
          </div>
        )}

        {/* My Schedule Tab */}
        {tab === 'mine' && (
          <div>
            <div className="flex-between align-center mb-3">
              <h2 className="text-md">🎓 Sessions I'm Teaching</h2>
              <button className="btn btn-primary btn-sm" onClick={() => setShowCreateModal(true)}>
                + Create Session
              </button>
            </div>
            <div className="grid-2 mb-5">
              {mySessions.asMentor.length > 0 ? mySessions.asMentor.map(s => (
                <div key={s._id} className="card session-card">
                  <div className="flex-between mb-2">
                    <span className={`badge ${s.status === 'live' ? 'badge-green' : s.status === 'ended' ? 'badge-gray' : 'badge-yellow'}`}>
                      {s.status === 'live' ? '🔴 LIVE' : s.status === 'ended' ? '✅ Ended' : '⏳ Upcoming'}
                    </span>
                    <div className="flex gap-2">
                      {s.status === 'ended' && (
                        <button className="btn btn-secondary btn-sm" onClick={() => setSelectedForFeedback(s)}>
                          Rate Participant
                        </button>
                      )}
                      {s.status !== 'ended' && (
                        <Link to={`/live/${s.roomId}`}>
                          <button className="btn btn-primary btn-sm">Enter Session</button>
                        </Link>
                      )}
                    </div>
                  </div>
                  <h3 className="mt-1 mb-2">{s.title}</h3>
                  <div className="flex gap-2 flex-wrap">
                    <span className="badge badge-gray" style={{ fontSize: '0.7rem' }}>
                      🕒 {new Date(s.scheduledAt).toLocaleString()}
                    </span>
                    <span className="badge badge-gray" style={{ fontSize: '0.7rem' }}>⏳ {s.duration} min</span>
                    <span className="badge badge-gray" style={{ fontSize: '0.7rem' }}>👥 {s.participants?.length} Joined</span>
                  </div>
                </div>
              )) : (
                <div className="card text-center py-4 col-span-2">
                  <p className="text-muted mb-2">You haven't created any sessions yet.</p>
                  <button className="btn btn-primary btn-sm" onClick={() => setShowCreateModal(true)}>
                    + Create Your First Session
                  </button>
                </div>
              )}
            </div>

            <h2 className="mb-3 text-md">📚 Sessions I'm Learning In</h2>
            <div className="grid-2">
              {mySessions.asParticipant.length > 0 ? mySessions.asParticipant.map(s => (
                <div key={s._id} className="card session-card">
                  <div className="flex-between mb-2">
                    <span className={`badge ${s.status === 'live' ? 'badge-green' : s.status === 'ended' ? 'badge-gray' : 'badge-purple'}`}>
                      {s.status === 'live' ? '🔴 LIVE' : s.status === 'ended' ? '✅ Ended' : '⏳ Upcoming'}
                    </span>
                    <div className="flex gap-2">
                      {s.status === 'ended' && (
                        <button className="btn btn-secondary btn-sm" onClick={() => setSelectedForFeedback(s)}>
                          Rate Mentor
                        </button>
                      )}
                      {s.status !== 'ended' && (
                        <Link to={`/live/${s.roomId}`}>
                          <button className="btn btn-secondary btn-sm">Enter Room</button>
                        </Link>
                      )}
                    </div>
                  </div>
                  <h3 className="mt-1 mb-2">{s.title}</h3>
                  <div className="flex gap-2 flex-wrap">
                    <span className="badge badge-gray" style={{ fontSize: '0.7rem' }}>
                      🕒 {new Date(s.scheduledAt).toLocaleString()}
                    </span>
                    <span className="badge badge-gray" style={{ fontSize: '0.7rem' }}>⏳ {s.duration} min</span>
                    <span className="badge badge-gray" style={{ fontSize: '0.7rem' }}>👤 {s.mentor?.name}</span>
                  </div>
                </div>
              )) : (
                <div className="card text-center py-4 col-span-2">
                  <p className="text-muted mb-2">You haven't joined any sessions yet.</p>
                  <button className="btn btn-secondary btn-sm" onClick={() => setTab('browse')}>
                    Browse Sessions →
                  </button>
                </div>
              )}
            </div>
          </div>
        )}

        {/* Feedback Modal */}
        {selectedForFeedback && (
          <FeedbackModal
            session={selectedForFeedback}
            onClose={() => setSelectedForFeedback(null)}
            onSubmitted={() => {
              setSelectedForFeedback(null);
              fetchData();
            }}
          />
        )}

        {/* Create Session Modal */}
        {showCreateModal && (
          <CreateSessionModal
            onClose={() => setShowCreateModal(false)}
            onCreated={(newSession) => {
              fetchData();
              setShowCreateModal(false);
              setTab('mine');
            }}
          />
        )}
      </div>
    </div>
  );
}
