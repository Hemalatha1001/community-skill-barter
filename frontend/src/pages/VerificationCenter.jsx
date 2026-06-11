import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import api from '../api/axios';
import './Dashboard.css'; // Reuse container and card styles

export default function VerificationCenter() {
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [editingSkill, setEditingSkill] = useState(null);
  const [formData, setFormData] = useState({
    externalCertificates: '',
    portfolioLinks: '',
    proof: ''
  });
  const [msg, setMsg] = useState({ type: '', text: '' });

  useEffect(() => {
    fetchProfile();
  }, []);

  const fetchProfile = async () => {
    try {
      const { data } = await api.get('/users/profile');
      setProfile(data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleEdit = (skill) => {
    setEditingSkill(skill);
    setFormData({
      externalCertificates: skill.externalCertificates?.join(', ') || '',
      portfolioLinks: skill.portfolioLinks?.join(', ') || '',
      proof: skill.proof || ''
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await api.put(`/users/skill/${editingSkill._id}/verify`, {
        externalCertificates: formData.externalCertificates.split(',').map(s => s.trim()).filter(s => s),
        portfolioLinks: formData.portfolioLinks.split(',').map(s => s.trim()).filter(s => s),
        proof: formData.proof
      });
      setMsg({ type: 'success', text: 'Verification evidence submitted successfully!' });
      setEditingSkill(null);
      fetchProfile();
      setTimeout(() => setMsg({ type: '', text: '' }), 3000);
    } catch (err) {
      setMsg({ type: 'error', text: err.response?.data?.message || 'Failed to update' });
    }
  };

  if (loading) return <div className="spinner" />;

  const offered = profile?.skillsOffered || [];

  return (
    <div className="page hero-bg">
      <div className="container" style={{maxWidth: 1000}}>
        <div className="flex-between align-center mb-5">
          <div>
            <Link to="/dashboard" className="text-accent text-xs hover:underline mb-1" style={{ display: 'block' }}>← Back to Dashboard</Link>
            <h1 className="gradient-text" style={{fontSize: '2.5rem'}}>Skill Verification Center</h1>
            <p className="text-muted">Fortify your expertise with certificates, portfolios, and quizzes.</p>
          </div>
          <div className="badge badge-purple p-3">
             <div className="text-xs opacity-70">Total Verified Skills</div>
             <div className="text-xl font-bold">{offered.filter(s => s.verified).length} / {offered.length}</div>
          </div>
        </div>

        {msg.text && <div className={`alert alert-${msg.type === 'success' ? 'success' : 'error'} mb-4`}>{msg.text}</div>}

        <div className="grid-2">
          {offered.map(s => (
            <div key={s._id} className="card verification-card p-4">
              <div className="flex-between mb-3">
                <div className="flex align-center gap-2">
                   <div className="tag tag-purple">{s.skill?.name}</div>
                   {s.verified ? (
                     <span className="badge badge-green text-xs">✓ PLATFORM VERIFIED</span>
                   ) : (
                     <span className="badge badge-yellow text-xs">⚠ Needs Evidence</span>
                   )}
                </div>
                <div className="status-indicator">
                   <div className={`status-dot ${s.verified ? 'bg-green' : 'bg-yellow'}`}></div>
                </div>
              </div>

              <div className="verification-details bg-alt p-3 rounded mb-4">
                  <div className="mb-2">
                    <div className="text-xs font-bold uppercase opacity-50 mb-1">Expertise Proof</div>
                    <p className="text-sm italic text-secondary">
                      {s.proof || 'No professional summary provided yet.'}
                    </p>
                  </div>
                  <div className="grid-2 gap-4">
                    <div>
                      <div className="text-xs font-bold uppercase opacity-50 mb-1">Certs ({s.externalCertificates?.length || 0})</div>
                      {s.externalCertificates?.length > 0 ? s.externalCertificates.map((c, i) => (
                        <div key={i} className="text-xs text-accent truncate">● {c}</div>
                      )) : <div className="text-xs opacity-40">Not provided</div>}
                    </div>
                    <div>
                      <div className="text-xs font-bold uppercase opacity-50 mb-1">Portfolios ({s.portfolioLinks?.length || 0})</div>
                      {s.portfolioLinks?.length > 0 ? s.portfolioLinks.map((l, i) => (
                        <div key={i} className="text-xs text-accent truncate">● {l}</div>
                      )) : <div className="text-xs opacity-40">Not provided</div>}
                    </div>
                  </div>
              </div>

              <div className="flex gap-2">
                <button className="btn btn-secondary btn-sm flex-1" onClick={() => handleEdit(s)}>Manage Evidence</button>
                {!s.verified && (
                  <Link to={`/quiz/${s.skill?._id}`} className="btn btn-primary btn-sm flex-1 text-center">Take Expert Quiz</Link>
                )}
                {s.verified && (
                  <Link to={`/certificate/${s.skill?._id}`} className="btn btn-success btn-sm flex-1 text-center">View Certificate</Link>
                )}
              </div>
            </div>
          ))}
          {offered.length === 0 && (
            <div className="card text-center py-5 col-span-2">
               <div className="text-4xl mb-4">🛠️</div>
               <h3>No Offering Skills Found</h3>
               <p className="text-muted mb-4">You must add a skill you offer in your profile before you can verify it.</p>
               <Link to="/dashboard" className="btn btn-primary">Add New Skill</Link>
            </div>
          )}
        </div>
      </div>

      {editingSkill && (
        <div className="modal-overlay" onClick={() => setEditingSkill(null)}>
          <div className="modal" style={{maxWidth: 600}} onClick={(e) => e.stopPropagation()}>
            <h3 className="section-title">Verify: {editingSkill.skill?.name}</h3>
            <p className="text-sm text-secondary mb-4">Submit proof of your expertise for admin review and platform credibility.</p>
            
            <form onSubmit={handleSubmit}>
              <div className="form-group mb-3">
                <label className="form-label">Professional Summary (Proof)</label>
                <textarea 
                  className="form-control" 
                  rows="3" 
                  placeholder="Summarize your experience in this field..." 
                  value={formData.proof}
                  onChange={(e) => setFormData({...formData, proof: e.target.value})}
                />
              </div>

              <div className="form-group mb-3">
                <label className="form-label">Certificate Links (Comma separated)</label>
                <input 
                  className="form-control" 
                  placeholder="e.g. AWS Certified, Google UX Design..." 
                  value={formData.externalCertificates}
                  onChange={(e) => setFormData({...formData, externalCertificates: e.target.value})}
                />
              </div>

              <div className="form-group mb-4">
                <label className="form-label">Portfolio / GitHub Links (Comma separated)</label>
                <input 
                  className="form-control" 
                  placeholder="e.g. github.com/user, behance.net/work..." 
                  value={formData.portfolioLinks}
                  onChange={(e) => setFormData({...formData, portfolioLinks: e.target.value})}
                />
              </div>

              <div className="flex gap-2">
                <button className="btn btn-primary" type="submit">Save Evidence</button>
                <button className="btn btn-secondary" type="button" onClick={() => setEditingSkill(null)}>Cancel</button>
              </div>
            </form>
          </div>
        </div>
      )}

      <style>{`
        .bg-alt { background: rgba(255, 255, 255, 0.05); }
        .verification-card { border-left: 4px solid var(--accent); transition: transform 0.2s; }
        .verification-card:hover { transform: translateY(-5px); }
        .status-dot { width: 10px; height: 10px; border-radius: 50%; box-shadow: 0 0 10px currentColor; }
        .bg-green { background: #10b981; color: #10b981; }
        .bg-yellow { background: #f59e0b; color: #f59e0b; }
      `}</style>
    </div>
  );
}
