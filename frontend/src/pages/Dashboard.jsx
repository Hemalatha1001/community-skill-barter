import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import api from '../api/axios';
import FeedbackModal from '../components/FeedbackModal';
import './Dashboard.css';

const SKILL_CATEGORIES = ['Programming','Design','Music','Language','Business','Science','Arts','Sports','Cooking','Other'];

export default function Dashboard() {
  const { user, refreshUser } = useAuth();
  const [profile, setProfile] = useState(null);
  const [skills, setSkills] = useState([]);
  const [allSkills, setAllSkills] = useState([]);
  const [feedback, setFeedback] = useState([]);
  const [pendingFeedback, setPendingFeedback] = useState([]);
  const [recommendations, setRecommendations] = useState({ basedOnInterest: [], popular: [] });
  const [selectedSession, setSelectedSession] = useState(null);
  const [tab, setTab] = useState('overview');
  const [showAddSkill, setShowAddSkill] = useState(false);
  const [skillForm, setSkillForm] = useState({ skillId: '', type: 'offering', proficiencyLevel: 'intermediate', description: '', creditsPerSession: 10, proof: '' });
  const [editForm, setEditForm] = useState({ name: '', bio: '', preferredLanguage: 'English' });
  const [loading, setLoading] = useState(true);
  const [msg, setMsg] = useState('');

  useEffect(() => {
    fetchProfile();
    fetchAllSkills();
    fetchFeedback();
    fetchPendingFeedback();
    fetchRecommendations();
  }, []);

  const fetchRecommendations = async () => {
    try {
      const { data } = await api.get('/skills/recommendations');
      setRecommendations(data);
    } catch (err) { console.error(err); }
  };

  const fetchPendingFeedback = async () => {
    try {
      const { data } = await api.get('/feedback/pending');
      setPendingFeedback(data);
    } catch (err) { console.error(err); }
  };

  const fetchFeedback = async () => {
    try {
      if (user) {
        const { data } = await api.get(`/feedback/user/${user._id}`);
        setFeedback(data);
      }
    } catch (err) { console.error(err); }
  };

  const fetchProfile = async () => {
    try {
      const { data } = await api.get('/users/profile');
      setProfile(data);
      setEditForm({ name: data.name, bio: data.bio || '', preferredLanguage: data.preferredLanguage || 'English' });
      setLoading(false);
    } catch {}
  };

  const fetchAllSkills = async () => {
    const { data } = await api.get('/skills');
    setAllSkills(data);
  };

  const saveProfile = async (e) => {
    e.preventDefault();
    await api.put('/users/profile', editForm);
    await refreshUser();
    setMsg('Profile updated!');
    fetchProfile();
    setTimeout(() => setMsg(''), 3000);
  };

  const addSkill = async (e) => {
    e.preventDefault();
    try {
      await api.post('/users/skills', skillForm);
      setShowAddSkill(false);
      setSkillForm({ skillId: '', type: 'offering', proficiencyLevel: 'intermediate', description: '', creditsPerSession: 10, proof: '' });
      fetchProfile();
    } catch (err) {
      alert(err.response?.data?.message || 'Error');
    }
  };

  const removeSkill = async (id) => {
    if (!confirm('Remove this skill?')) return;
    await api.delete(`/users/skills/${id}`);
    fetchProfile();
  };

  const initials = user?.name?.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2);

  if (loading) return <div className="spinner" />;

  const offered = profile?.skillsOffered || [];
  const wanted = profile?.skillsWanted || [];

  return (
    <div className="page">
      <div className="container">
        {/* Header */}
        <div className="dashboard-hero card card-hover mb-3" style={{ background: 'linear-gradient(135deg, rgba(108,99,255,0.15), rgba(0,212,170,0.08))', borderColor: 'rgba(108,99,255,0.2)' }}>
          <div className="flex gap-4" style={{ alignItems: 'flex-start', flexWrap: 'wrap' }}>
            <div className="avatar avatar-xl">{initials}</div>
            <div style={{ flex: 1 }}>
              <h1 style={{ fontSize: '1.75rem', marginBottom: 4 }}>{profile?.name}</h1>
              <p className="text-muted">{profile?.bio || 'No bio yet.'}</p>
              <div className="flex gap-3 mt-2" style={{ flexWrap: 'wrap' }}>
                <span className="badge badge-purple">⚡ {profile?.credits} Credits</span>
                <span className="badge badge-green">⭐ {profile?.averageRating?.toFixed(1) || '—'} Rating</span>
                <span className="badge badge-yellow">🌐 {profile?.preferredLanguage || 'English'}</span>
                <span className="badge badge-gray">🎓 {offered.length} Offering • {wanted.length} Learning</span>
              </div>
            </div>
          </div>
        </div>

        {/* Tabs */}
        <div className="tabs">
          {['overview','skills','feedback','edit'].map(t => (
            <button key={t} className={`tab ${tab === t ? 'active' : ''}`} onClick={() => setTab(t)}>
              {t === 'overview' ? '📊 Overview' : t === 'skills' ? '🎯 Skills' : t === 'feedback' ? '⭐ Feedback' : '✏️ Profile'}
            </button>
          ))}
        </div>

        {/* Overview */}
        {tab === 'overview' && (
          <div>
            {pendingFeedback.length > 0 && (
              <div className="pending-feedback-alerts mb-4">
                {pendingFeedback.map(s => (
                  <div key={s._id} className="alert alert-info flex-between align-center card-hover" style={{ borderLeft: '4px solid var(--accent-light)', background: 'rgba(108,99,255,0.05)' }}>
                    <div className="flex align-center gap-3">
                      <span style={{ fontSize: '1.2rem' }}>⭐</span>
                      <div>
                        <div className="font-bold text-sm">Feedback Requested</div>
                        <div className="text-xs text-secondary">Session: <b>{s.title}</b> ended. Please rate your experience!</div>
                      </div>
                    </div>
                    <button className="btn btn-primary btn-sm" onClick={() => setSelectedSession(s)}>Rate Now</button>
                  </div>
                ))}
              </div>
            )}

            {/* Recommendations Section */}
            {(recommendations.basedOnInterest.length > 0 || recommendations.popular.length > 0) && (
              <div className="recommendations-section mb-4">
                <h3 className="section-title" style={{ fontSize: '1rem', opacity: 0.8 }}>✨ Recommended for You</h3>
                <div className="flex gap-3 overflow-x-auto pb-2 scrollbar-hidden">
                  {recommendations.basedOnInterest.map(s => (
                    <div key={s._id} className="card p-3 min-w-[200px] border-accent flex-between align-center card-hover">
                      <div>
                        <div className="font-bold text-sm">{s.name}</div>
                        <div className="text-xs text-muted">{s.category}</div>
                      </div>
                      <Link to={`/explore?search=${s.name}`}>
                        <button className="btn btn-xs btn-primary">Find Mentor</button>
                      </Link>
                    </div>
                  ))}
                  {recommendations.popular.map(s => (
                    <div key={s._id} className="card p-3 min-w-[200px] flex-between align-center card-hover">
                      <div>
                        <div className="font-bold text-sm">{s.name}</div>
                        <div className="text-xs text-muted">Trending in {s.category}</div>
                      </div>
                      <Link to={`/explore?search=${s.name}`}>
                        <button className="btn btn-xs btn-secondary">Explore</button>
                      </Link>
                    </div>
                  ))}
                </div>
              </div>
            )}

            <div className="grid-4 mb-3">
              {[
                { label: 'Credits', value: profile?.credits, color: 'var(--accent-light)', icon: '⚡' },
                { label: 'Teaching', value: offered.length, color: 'var(--accent2)', icon: '🎓' },
                { label: 'Learning', value: wanted.length, color: 'var(--accent3)', icon: '📚' },
                { label: 'Rating', value: profile?.averageRating?.toFixed(1) || '—', color: 'var(--warning)', icon: '⭐' },
              ].map((s, i) => (
                <div key={i} className="stat-card">
                  <div style={{ fontSize: '1.5rem', marginBottom: 4 }}>{s.icon}</div>
                  <div className="stat-value" style={{ color: s.color }}>{s.value}</div>
                  <div className="stat-label">{s.label}</div>
                </div>
              ))}
            </div>

            <div className="grid-2">
              <div className="card">
                <div className="flex-between mb-2">
                   <h3 className="section-title mb-0" style={{ fontSize: '1.1rem' }}>🎓 Skills I Offer</h3>
                   <button className="btn btn-xs btn-secondary" onClick={() => setTab('skills')}>Manage</button>
                </div>
                {offered.length === 0 ? (
                  <div className="text-center py-4">
                    <p className="text-muted text-sm mb-2">No skills added yet.</p>
                    <button className="btn btn-xs btn-primary" onClick={() => setShowAddSkill(true)}>Add Skill to Verify</button>
                  </div>
                ) : offered.map(s => (
                  <div key={s._id} className="skill-row">
                    <div>
                      <span className="font-bold">{s.skill?.name}</span>
                      <span className="text-muted text-sm"> • {s.proficiencyLevel}</span>
                      {s.verified ? (
                        <div className="flex align-center gap-2 mt-1">
                          <span className="badge badge-green ml-0" style={{ fontSize: '0.65rem' }}>✓ PLATFORM VERIFIED</span>
                          <Link to={`/certificate/${s.skill?._id}`} className="text-xs text-accent hover-underline font-bold">🎓 My Certificate</Link>
                        </div>
                      ) : (
                        <div className="mt-2 p-2 rounded bg-alt border-accent" style={{ background: 'rgba(255, 193, 7, 0.05)' }}>
                           <div className="flex-between align-center">
                              <span className="text-xs font-bold text-warning flex align-center gap-1">⚠ Verification Pending</span>
                              <Link to="/verification" className="btn btn-xs btn-primary font-bold px-3">Verification Center →</Link>
                           </div>
                           <p className="text-xs text-muted mt-1 opacity-70">Add certificates, links or take the quiz.</p>
                        </div>
                      )}
                    </div>
                    <span className="badge badge-purple">⚡ {s.creditsPerSession}/session</span>
                  </div>
                ))}
              </div>
              <div className="card">
                <div className="flex-between mb-2">
                   <h3 className="section-title mb-0" style={{ fontSize: '1.1rem' }}>📚 Skills I Want to Learn</h3>
                   <button className="btn btn-xs btn-secondary" onClick={() => setTab('skills')}>Manage</button>
                </div>
                {wanted.length === 0 ? (
                  <div className="text-center py-4">
                    <p className="text-muted text-sm mb-2">No skills added yet.</p>
                    <button className="btn btn-xs btn-secondary" onClick={() => setTab('skills')}>Browse Topics</button>
                  </div>
                ) : wanted.map(s => (
                  <div key={s._id} className="skill-row">
                    <span className="font-bold">{s.skill?.name}</span>
                    <span className="badge badge-gray">{s.proficiencyLevel}</span>
                  </div>
                ))}
              </div>
            </div>

            {user?.role !== 'admin' && (
              <div className="mt-4 p-4 card" style={{ background: 'rgba(255, 255, 255, 0.03)', border: '1px dashed rgba(108, 99, 255, 0.3)' }}>
                 <h4 className="text-sm font-bold mb-3">🚀 Trusted Learning Hub</h4>
                 <div className="flex gap-3" style={{ flexWrap: 'wrap' }}>
                    <Link to="/verification" className="flex-1 min-w-[150px]">
                       <button className="btn btn-primary btn-block">🏅 Verification Center</button>
                    </Link>
                    <Link to="/exchange" className="flex-1 min-w-[150px]">
                       <button className="btn btn-secondary btn-block">📥 Barter Requests</button>
                    </Link>
                    <Link to="/credits" className="flex-1 min-w-[150px]">
                       <button className="btn btn-secondary btn-block">⚡ Credits: {user?.credits}</button>
                    </Link>
                 </div>
              </div>
            )}
          </div>
        )}

        {/* Skills */}
        {tab === 'skills' && (
          <div>
            <div className="flex-between mb-3">
              <h2>My Skills</h2>
              <button className="btn btn-primary btn-sm" onClick={() => setShowAddSkill(true)}>+ Add Skill</button>
            </div>
            <div className="grid-2">
              <div className="card">
                <h3 className="section-title" style={{ fontSize: '1.1rem' }}>🎓 Offering ({offered.length})</h3>
                {offered.map(s => (
                  <div key={s._id} className="skill-row">
                    <div>
                      <div className="font-bold">{s.skill?.name}</div>
                      <div className="text-muted text-xs">{s.skill?.category} • {s.proficiencyLevel} {s.verified ? '• ✅ Verified' : ''}</div>
                      {s.description && <div className="text-sm mt-1">{s.description}</div>}
                    </div>
                    <button className="btn btn-danger btn-sm" onClick={() => removeSkill(s._id)}>Remove</button>
                  </div>
                ))}
                {offered.length === 0 && <p className="text-muted text-sm">None yet.</p>}
              </div>
              <div className="card">
                <h3 className="section-title" style={{ fontSize: '1.1rem' }}>📚 Learning ({wanted.length})</h3>
                {wanted.map(s => (
                  <div key={s._id} className="skill-row">
                    <div>
                      <div className="font-bold">{s.skill?.name}</div>
                      <div className="text-muted text-xs">{s.skill?.category} • {s.proficiencyLevel}</div>
                    </div>
                    <button className="btn btn-danger btn-sm" onClick={() => removeSkill(s._id)}>Remove</button>
                  </div>
                ))}
                {wanted.length === 0 && <p className="text-muted text-sm">None yet.</p>}
              </div>
            </div>
          </div>
        )}
        {/* Feedback */}
        {tab === 'feedback' && (
          <div className="animate-up">
            <h2 className="section-title">Peer Feedback ({feedback.length})</h2>
            <div className="grid-2">
              {feedback.length > 0 ? feedback.map(f => (
                <div key={f._id} className="card feedback-card mb-2">
                  <div className="flex-between mb-2">
                    <div className="flex gap-2 align-center">
                      <div className="avatar avatar-sm">{f.from?.name[0]}</div>
                      <div>
                        <div className="font-bold text-sm">{f.from?.name}</div>
                        <div className="text-xs text-muted">{new Date(f.createdAt).toLocaleDateString()}</div>
                      </div>
                    </div>
                    <div className="badge badge-yellow">⭐ {f.rating}</div>
                  </div>
                  <p className="text-sm italic">"{f.comment || 'Perfect session!'}"</p>
                </div>
              )) : <p className="text-muted">No feedback received yet.</p>}
            </div>
          </div>
        )}

        {/* Edit Profile */}
        {tab === 'edit' && (
          <div className="card" style={{ maxWidth: 500 }}>
            <h2 className="section-title">Edit Profile</h2>
            {msg && <div className="alert alert-success">{msg}</div>}
            <form onSubmit={saveProfile}>
              <div className="form-group">
                <label className="form-label">Name</label>
                <input className="form-control" value={editForm.name} onChange={e => setEditForm({ ...editForm, name: e.target.value })} required />
              </div>
              <div className="form-group">
                <label className="form-label">Bio</label>
                <textarea className="form-control" placeholder="Tell others about yourself…" value={editForm.bio}
                  onChange={e => setEditForm({ ...editForm, bio: e.target.value })} />
              </div>
              <div className="form-group">
                <label className="form-label">Preferred Language</label>
                <select className="form-control" value={editForm.preferredLanguage} onChange={e => setEditForm({ ...editForm, preferredLanguage: e.target.value })}>
                  {['English','Hindi','Spanish','French','German','Chinese','Japanese','Other'].map(l => <option key={l} value={l}>{l}</option>)}
                </select>
              </div>
              <button className="btn btn-primary" type="submit">Save Changes</button>
            </form>
          </div>
        )}

        {/* Add Skill Modal */}
        {showAddSkill && (
          <div className="modal-overlay" onClick={() => setShowAddSkill(false)}>
            <div className="modal" onClick={e => e.stopPropagation()}>
              <h2 className="section-title">Add Skill</h2>
              <form onSubmit={addSkill}>
                <div className="form-group">
                  <label className="form-label">Skill</label>
                  <select className="form-control" value={skillForm.skillId} onChange={e => setSkillForm({ ...skillForm, skillId: e.target.value })} required>
                    <option value="">Select a skill…</option>
                    {allSkills.map(s => <option key={s._id} value={s._id}>{s.name} ({s.category})</option>)}
                  </select>
                </div>
                <div className="form-group">
                  <label className="form-label">Type</label>
                  <select className="form-control" value={skillForm.type} onChange={e => setSkillForm({ ...skillForm, type: e.target.value })}>
                    <option value="offering">I can teach this</option>
                    <option value="learning">I want to learn this</option>
                  </select>
                </div>
                <div className="form-group">
                  <label className="form-label">Proficiency</label>
                  <select className="form-control" value={skillForm.proficiencyLevel} onChange={e => setSkillForm({ ...skillForm, proficiencyLevel: e.target.value })}>
                    {['beginner','intermediate','advanced','expert'].map(l => <option key={l} value={l}>{l}</option>)}
                  </select>
                </div>
                {skillForm.type === 'offering' && (
                  <div className="form-group">
                    <label className="form-label">Credits per Session</label>
                    <input className="form-control" type="number" min="1" max="100" value={skillForm.creditsPerSession}
                      onChange={e => setSkillForm({ ...skillForm, creditsPerSession: +e.target.value })} />
                  </div>
                )}
                {skillForm.type === 'offering' && (
                  <div className="form-group">
                    <label className="form-label">Verification Proof (URL or Text)</label>
                    <textarea className="form-control" value={skillForm.proof} placeholder="Certificate link, Portfolio URL, or detailed experience…"
                      onChange={e => setSkillForm({ ...skillForm, proof: e.target.value })} />
                    <p className="text-xs text-muted mt-1">Proof will be reviewed by an admin for verification badge.</p>
                  </div>
                )}
                <div className="flex gap-3">
                  <button className="btn btn-primary" type="submit">Add Skill</button>
                  <button className="btn btn-secondary" type="button" onClick={() => setShowAddSkill(false)}>Cancel</button>
                </div>
              </form>
            </div>
          </div>
        )}

        {selectedSession && (
          <FeedbackModal 
            session={selectedSession} 
            onClose={() => setSelectedSession(null)} 
            onSubmitted={() => {
              setSelectedSession(null);
              fetchPendingFeedback();
              fetchFeedback();
              fetchProfile();
            }} 
          />
        )}
      </div>
    </div>
  );
}
