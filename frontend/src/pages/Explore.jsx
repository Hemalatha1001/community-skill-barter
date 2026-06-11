import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import api from '../api/axios';
import { useAuth } from '../context/AuthContext';
import './Explore.css';

export default function Explore() {
  const { user } = useAuth();
  const [mentors, setMentors] = useState([]);
  const [learners, setLearners] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedUser, setSelectedUser] = useState(null);
  const [viewingFeedback, setViewingFeedback] = useState(null);
  const [userFeedback, setUserFeedback] = useState([]);
  const [requestMsg, setRequestMsg] = useState('');
  const [msg, setMsg] = useState({ type: '', text: '' });
  const [langFilter, setLangFilter] = useState('All');

  useEffect(() => {
    fetchMatches();
  }, []);

  const fetchMatches = async () => {
    try {
      const { data } = await api.get('/users/matches');
      setMentors(data.mentors);
      setLearners(data.learners);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const fetchUserFeedback = async (uid) => {
    try {
      const { data } = await api.get(`/feedback/user/${uid}`);
      setUserFeedback(data);
    } catch {}
  };

  const handleRequest = async (e) => {
    e.preventDefault();
    try {
      await api.post('/exchange', {
        mentorId: selectedUser.user._id,
        skillId: selectedUser.skill._id,
        userSkillId: selectedUser._id,
        message: requestMsg,
        proposedCredits: selectedUser.creditsPerSession
      });
      setMsg({ type: 'success', text: 'Request sent successfully!' });
      setSelectedUser(null);
      setRequestMsg('');
      setTimeout(() => setMsg({ type: '', text: '' }), 3000);
    } catch (err) {
      setMsg({ type: 'error', text: err.response?.data?.message || 'Failed to send request' });
    }
  };

  if (loading) return <div className="spinner" />;

  return (
    <div className="page hero-bg">
      <div className="container">
        <header className="explore-header">
          <div className="flex-between align-center" style={{ flexWrap: 'wrap', gap: '1rem' }}>
            <div>
              <Link to="/dashboard" className="text-secondary text-xs hover:text-accent">← Back to Dashboard</Link>
              <h1 className="gradient-text">Skill Matching</h1>
            </div>
            <div className="flex align-center gap-2">
              <span className="text-sm text-muted">🌐 Language:</span>
              <select
                className="form-control"
                style={{ width: 'auto', padding: '6px 12px', fontSize: '0.85rem' }}
                value={langFilter}
                onChange={e => setLangFilter(e.target.value)}
              >
                {['All','English','Hindi','Spanish','French','German','Chinese','Japanese','Other'].map(l => (
                  <option key={l} value={l}>{l}</option>
                ))}
              </select>
            </div>
          </div>
          <p className="text-muted">Find people who can teach what you want to learn, and those who want to learn from you.</p>
        </header>

        {msg.text && <div className={`alert alert-${msg.type === 'success' ? 'success' : 'error'}`}>{msg.text}</div>}

        <section className="mb-4">
          <h2 className="section-title">🎓 Available Mentors</h2>
          <p className="text-secondary mb-2 text-sm">People offering skills you want to learn</p>
          <div className="grid-3">
            {mentors
              .filter(m => langFilter === 'All' || m.user.preferredLanguage === langFilter)
              .length > 0 ? mentors
              .filter(m => langFilter === 'All' || m.user.preferredLanguage === langFilter)
              .map((m) => (
              <div key={m._id} className="card card-hover match-card">
                <div className="flex gap-3 mb-2">
                  <div className="avatar avatar-md">
                    {m.user.name[0]}
                  </div>
                  <div>
                    <div className="font-bold">{m.user.name}</div>
                    <div className="text-xs text-muted clickable" onClick={() => { setViewingFeedback(m.user); fetchUserFeedback(m.user._id); }}>
                        ⭐ {m.user.averageRating?.toFixed(1) || 'No ratings'} (View Feedback)
                    </div>
                  </div>
                </div>
                <div className="flex gap-2 mb-2 align-center">
                  <div className="tag">{m.skill.name}</div>
                  {m.user.preferredLanguage && (
                    <span className="badge badge-yellow text-xs">🌐 {m.user.preferredLanguage}</span>
                  )}
                </div>
                <p className="text-sm text-secondary mb-3">{m.description || 'Expert in ' + m.skill.name}</p>
                <div className="flex-between">
                  <span className="badge badge-purple">⚡ {m.creditsPerSession}/session</span>
                  <button className="btn btn-primary btn-sm" onClick={() => setSelectedUser(m)}>Request</button>
                  <Link to={`/chat?user=${m.user._id}`} className="btn btn-secondary btn-sm">Message</Link>
                </div>
              </div>
            )) : <div className="empty-state card">No mentors found{langFilter !== 'All' ? ` speaking ${langFilter}` : ' for your wanted skills'}.</div>}
          </div>
        </section>

        <section>
          <h2 className="section-title">📚 Hungry Learners</h2>
          <p className="text-secondary mb-2 text-sm">People wanting skills you offer</p>
          <div className="grid-3">
            {learners.length > 0 ? learners.map((l) => (
              <div key={l._id} className="card card-hover match-card">
                <div className="flex gap-3 mb-2">
                  <div className="avatar avatar-md">{l.user.name[0]}</div>
                  <div>
                    <div className="font-bold">{l.user.name}</div>
                    <div className="text-xs text-muted clickable" onClick={() => { setViewingFeedback(l.user); fetchUserFeedback(l.user._id); }}>
                        ⭐ {l.user.averageRating?.toFixed(1) || 'No ratings'} (View Feedback)
                    </div>
                  </div>
                </div>
                <div className="tag mb-2">{l.skill.name}</div>
                <p className="text-sm text-secondary mb-3">Wants to learn {l.skill.name}</p>
                <div className="flex-between">
                  <button className="btn btn-secondary btn-sm" onClick={() => setSelectedUser({...l, isInviting: true})}>Invite to session</button>
                  <Link to={`/chat?user=${l.user._id}`} className="btn btn-secondary btn-sm">Message</Link>
                </div>
              </div>
            )) : <div className="empty-state card">No learners found for your offered skills.</div>}
          </div>
        </section>

        {selectedUser && (
          <div className="modal-overlay" onClick={() => setSelectedUser(null)}>
            <div className="modal" onClick={(e) => e.stopPropagation()}>
              <h3 className="section-title">{selectedUser.isInviting ? 'Invite to Session' : 'Request Barter'}</h3>
              <p className="text-sm mb-3">
                {selectedUser.isInviting 
                  ? `Invite ${selectedUser.user.name} to learn ${selectedUser.skill.name} from you.` 
                  : `Request ${selectedUser.user.name} for a session in ${selectedUser.skill.name}`}
              </p>
              <form onSubmit={handleRequest}>
                <div className="form-group">
                  <label className="form-label">Message</label>
                  <textarea 
                    className="form-control" 
                    placeholder={selectedUser.isInviting ? "Hey, I can teach you this skill!" : "Briefly explain what you'd like to learn..."}
                    value={requestMsg}
                    onChange={(e) => setRequestMsg(e.target.value)}
                    required
                  />
                </div>
                <div className="flex gap-2">
                  <button className="btn btn-primary" type="submit">
                    {selectedUser.isInviting ? 'Send Invite' : `Send Request (⚡${selectedUser.creditsPerSession})`}
                  </button>
                  <button className="btn btn-secondary" type="button" onClick={() => setSelectedUser(null)}>Cancel</button>
                </div>
              </form>
            </div>
          </div>
        )}
        {viewingFeedback && (
          <div className="modal-overlay" onClick={() => setViewingFeedback(null)}>
            <div className="modal" onClick={(e) => e.stopPropagation()}>
              <h3 className="section-title">Feedback for {viewingFeedback.name}</h3>
              <div className="feedback-list mt-3" style={{ maxHeight: 300, overflowY: 'auto' }}>
                {userFeedback.length > 0 ? userFeedback.map(f => (
                  <div key={f._id} className="card mb-2 p-3 bg-alt">
                    <div className="flex-between mb-1">
                      <span className="font-bold text-xs">{f.from?.name}</span>
                      <span className="badge badge-yellow">⭐ {f.rating}</span>
                    </div>
                    <p className="text-xs italic">"{f.comment || 'Perfect session!'}"</p>
                  </div>
                )) : <p className="text-muted text-center py-4">No feedback yet.</p>}
              </div>
              <button className="btn btn-secondary btn-block mt-3" onClick={() => setViewingFeedback(null)}>Close</button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
