import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import api from '../api/axios';
import { useAuth } from '../context/AuthContext';
import './Roadmap.css';

export default function Roadmap() {
  const { user } = useAuth();
  const [tab, setTab] = useState('my');
  const [myRoadmaps, setMyRoadmaps] = useState([]);
  const [publicRoadmaps, setPublicRoadmaps] = useState([]);
  const [skills, setSkills] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedRoadmap, setSelectedRoadmap] = useState(null);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [showAddMilestone, setShowAddMilestone] = useState(false);
  const [createForm, setCreateForm] = useState({ title: '', description: '', skillId: '', isPublic: false, tags: '' });
  const [msForm, setMsForm] = useState({ title: '', description: '', resourceTitle: '', resourceUrl: '' });
  const [msg, setMsg] = useState('');

  useEffect(() => {
    fetchData();
    api.get('/skills').then(r => setSkills(r.data)).catch(() => {});
  }, []);

  const fetchData = async () => {
    setLoading(true);
    try {
      const [myRes, pubRes] = await Promise.all([
        api.get('/roadmaps/my'),
        api.get('/roadmaps'),
      ]);
      setMyRoadmaps(myRes.data);
      setPublicRoadmaps(pubRes.data);
      // Refresh selected roadmap if open
      if (selectedRoadmap) {
        const updated = myRes.data.find(r => r._id === selectedRoadmap._id);
        if (updated) setSelectedRoadmap(updated);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const createRoadmap = async (e) => {
    e.preventDefault();
    try {
      const tagArr = createForm.tags ? createForm.tags.split(',').map(t => t.trim()).filter(Boolean) : [];
      const res = await api.post('/roadmaps', { ...createForm, tags: tagArr });
      setMyRoadmaps(prev => [res.data, ...prev]);
      setShowCreateModal(false);
      setCreateForm({ title: '', description: '', skillId: '', isPublic: false, tags: '' });
      setSelectedRoadmap(res.data);
      setTab('my');
      flash('Roadmap created! 🎉');
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to create');
    }
  };

  const toggleMilestone = async (roadmapId, milestoneId) => {
    try {
      const res = await api.patch(`/roadmaps/${roadmapId}/milestones/${milestoneId}`);
      updateLocalRoadmap(res.data);
    } catch (err) {
      alert('Failed to update milestone');
    }
  };

  const addMilestone = async (e) => {
    e.preventDefault();
    try {
      const resources = msForm.resourceTitle && msForm.resourceUrl
        ? [{ title: msForm.resourceTitle, url: msForm.resourceUrl }]
        : [];
      const res = await api.post(`/roadmaps/${selectedRoadmap._id}/milestones`, {
        title: msForm.title,
        description: msForm.description,
        resources,
      });
      updateLocalRoadmap(res.data);
      setMsForm({ title: '', description: '', resourceTitle: '', resourceUrl: '' });
      setShowAddMilestone(false);
      flash('Milestone added!');
    } catch (err) {
      alert('Failed to add milestone');
    }
  };

  const deleteMilestone = async (milestoneId) => {
    if (!window.confirm('Remove this milestone?')) return;
    try {
      const res = await api.delete(`/roadmaps/${selectedRoadmap._id}/milestones/${milestoneId}`);
      updateLocalRoadmap(res.data);
    } catch (err) {
      alert('Failed to delete');
    }
  };

  const deleteRoadmap = async (id) => {
    if (!window.confirm('Delete this roadmap?')) return;
    try {
      await api.delete(`/roadmaps/${id}`);
      setMyRoadmaps(prev => prev.filter(r => r._id !== id));
      if (selectedRoadmap?._id === id) setSelectedRoadmap(null);
      flash('Roadmap deleted.');
    } catch (err) {
      alert('Failed to delete');
    }
  };

  const togglePublic = async (roadmap) => {
    try {
      const res = await api.put(`/roadmaps/${roadmap._id}`, { isPublic: !roadmap.isPublic });
      updateLocalRoadmap(res.data);
      flash(res.data.isPublic ? 'Roadmap is now public 🌍' : 'Roadmap set to private 🔒');
    } catch (err) {
      alert('Failed to update');
    }
  };

  const updateLocalRoadmap = (updated) => {
    setMyRoadmaps(prev => prev.map(r => r._id === updated._id ? updated : r));
    if (selectedRoadmap?._id === updated._id) setSelectedRoadmap(updated);
  };

  const flash = (text) => {
    setMsg(text);
    setTimeout(() => setMsg(''), 3000);
  };

  const progressColor = (p) => {
    if (p >= 80) return 'var(--accent2)';
    if (p >= 40) return 'var(--accent-light)';
    return 'var(--accent3)';
  };

  if (loading) return <div className="spinner" />;

  return (
    <div className="page">
      {/* Header */}
      <div className="roadmap-hero">
        <div className="container">
          <div className="flex-between align-center" style={{ flexWrap: 'wrap', gap: '1rem' }}>
            <div>
              <Link to="/dashboard" className="text-accent text-xs" style={{ display: 'block', marginBottom: 4 }}>
                ← Back to Dashboard
              </Link>
              <h1 className="roadmap-hero-title">🗺️ Learning Roadmaps</h1>
              <p className="text-sm text-secondary">Plan your skill journey, milestone by milestone.</p>
            </div>
            <button className="btn btn-primary" onClick={() => setShowCreateModal(true)}>
              + New Roadmap
            </button>
          </div>
        </div>
      </div>

      {msg && (
        <div className="container mt-2">
          <div className="alert alert-success animate-up">{msg}</div>
        </div>
      )}

      <div className="container mt-4">
        {/* Tabs */}
        <div className="tabs mb-4">
          <button className={`tab ${tab === 'my' ? 'active' : ''}`} onClick={() => setTab('my')}>
            📋 My Roadmaps ({myRoadmaps.length})
          </button>
          <button className={`tab ${tab === 'public' ? 'active' : ''}`} onClick={() => setTab('public')}>
            🌍 Community Roadmaps
          </button>
        </div>

        {tab === 'my' && (
          <div className={`roadmap-layout ${selectedRoadmap ? 'has-detail' : ''}`}>
            {/* Roadmap List */}
            <div className="roadmap-list">
              {myRoadmaps.length === 0 ? (
                <div className="card text-center" style={{ padding: '3rem' }}>
                  <div style={{ fontSize: '3rem', marginBottom: '1rem' }}>🗺️</div>
                  <h3>No roadmaps yet</h3>
                  <p className="text-muted text-sm mb-3">Create your first learning roadmap to start tracking your progress.</p>
                  <button className="btn btn-primary" onClick={() => setShowCreateModal(true)}>Create Roadmap</button>
                </div>
              ) : myRoadmaps.map(rm => (
                <div
                  key={rm._id}
                  className={`roadmap-card card ${selectedRoadmap?._id === rm._id ? 'selected' : ''}`}
                  onClick={() => setSelectedRoadmap(selectedRoadmap?._id === rm._id ? null : rm)}
                >
                  <div className="flex-between align-center mb-2">
                    <div className="flex gap-2 align-center">
                      {rm.skill && <span className="badge badge-purple" style={{ fontSize: '0.65rem' }}>{rm.skill.name}</span>}
                      {rm.isPublic && <span className="badge badge-green" style={{ fontSize: '0.65rem' }}>🌍 Public</span>}
                    </div>
                    <span className="text-xs text-muted">{new Date(rm.updatedAt).toLocaleDateString()}</span>
                  </div>
                  <h3 className="roadmap-card-title">{rm.title}</h3>
                  {rm.description && <p className="text-xs text-secondary mb-2" style={{ lineHeight: 1.4 }}>{rm.description}</p>}
                  
                  {/* Progress */}
                  <div className="progress-section">
                    <div className="flex-between mb-1">
                      <span className="text-xs text-muted">{rm.milestones.filter(m => m.completed).length}/{rm.milestones.length} milestones</span>
                      <span className="text-xs font-bold" style={{ color: progressColor(rm.progress) }}>{rm.progress}%</span>
                    </div>
                    <div className="progress-bar">
                      <div className="progress-fill" style={{ width: `${rm.progress}%`, background: progressColor(rm.progress) }} />
                    </div>
                  </div>

                  {rm.tags?.length > 0 && (
                    <div className="flex gap-1 flex-wrap mt-2">
                      {rm.tags.map(tag => (
                        <span key={tag} className="badge badge-gray" style={{ fontSize: '0.6rem' }}>{tag}</span>
                      ))}
                    </div>
                  )}
                </div>
              ))}
            </div>

            {/* Roadmap Detail Panel */}
            {selectedRoadmap && (
              <div className="roadmap-detail card animate-up">
                <div className="detail-header">
                  <div>
                    <h2 className="detail-title">{selectedRoadmap.title}</h2>
                    {selectedRoadmap.description && <p className="text-sm text-secondary mt-1">{selectedRoadmap.description}</p>}
                  </div>
                  <div className="flex gap-2">
                    <button
                      className={`btn btn-sm ${selectedRoadmap.isPublic ? 'btn-secondary' : 'btn-secondary'}`}
                      onClick={() => togglePublic(selectedRoadmap)}
                      title={selectedRoadmap.isPublic ? 'Make Private' : 'Make Public'}
                    >
                      {selectedRoadmap.isPublic ? '🔒 Private' : '🌍 Public'}
                    </button>
                    <button className="btn btn-sm btn-danger" onClick={() => deleteRoadmap(selectedRoadmap._id)}>
                      🗑
                    </button>
                  </div>
                </div>

                {/* Progress Bar Big */}
                <div className="detail-progress mb-4">
                  <div className="flex-between mb-1">
                    <span className="text-sm font-bold">Progress</span>
                    <span className="font-bold" style={{ color: progressColor(selectedRoadmap.progress) }}>
                      {selectedRoadmap.progress}% Complete
                    </span>
                  </div>
                  <div className="progress-bar" style={{ height: 10 }}>
                    <div
                      className="progress-fill"
                      style={{
                        width: `${selectedRoadmap.progress}%`,
                        background: `linear-gradient(90deg, ${progressColor(selectedRoadmap.progress)}, var(--accent-light))`,
                        transition: 'width 0.6s ease'
                      }}
                    />
                  </div>
                </div>

                {/* Milestones Timeline */}
                <div className="milestones-header flex-between mb-3">
                  <h3 className="text-md">🎯 Milestones ({selectedRoadmap.milestones.length})</h3>
                  <button className="btn btn-primary btn-sm" onClick={() => setShowAddMilestone(true)}>
                    + Add Step
                  </button>
                </div>

                {selectedRoadmap.milestones.length === 0 ? (
                  <div className="empty-state-small">
                    <p className="text-muted text-sm text-center">No milestones yet. Add your first step!</p>
                  </div>
                ) : (
                  <div className="timeline">
                    {selectedRoadmap.milestones.map((ms, idx) => (
                      <div key={ms._id} className={`timeline-item ${ms.completed ? 'done' : ''}`}>
                        <div className="timeline-dot" onClick={() => toggleMilestone(selectedRoadmap._id, ms._id)}>
                          {ms.completed ? '✓' : idx + 1}
                        </div>
                        <div className="timeline-content">
                          <div className="flex-between align-center">
                            <h4
                              className={`timeline-title ${ms.completed ? 'line-through text-muted' : ''}`}
                              onClick={() => toggleMilestone(selectedRoadmap._id, ms._id)}
                              style={{ cursor: 'pointer' }}
                            >
                              {ms.title}
                            </h4>
                            <button
                              className="btn-icon-sm"
                              onClick={() => deleteMilestone(ms._id)}
                              title="Remove"
                            >
                              ✕
                            </button>
                          </div>
                          {ms.description && (
                            <p className="text-xs text-secondary mt-1">{ms.description}</p>
                          )}
                          {ms.resources?.length > 0 && (
                            <div className="ms-resources mt-1">
                              {ms.resources.map((r, ri) => (
                                <a key={ri} href={r.url} target="_blank" rel="noopener noreferrer" className="resource-link">
                                  🔗 {r.title}
                                </a>
                              ))}
                            </div>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                )}

                {/* Add Milestone Inline Form */}
                {showAddMilestone && (
                  <div className="milestone-form card mt-3 animate-up">
                    <h4 className="text-sm font-bold mb-3">➕ New Milestone</h4>
                    <form onSubmit={addMilestone}>
                      <div className="form-group">
                        <input
                          className="form-control"
                          placeholder="Milestone title *"
                          value={msForm.title}
                          onChange={e => setMsForm({ ...msForm, title: e.target.value })}
                          required
                        />
                      </div>
                      <div className="form-group">
                        <textarea
                          className="form-control"
                          placeholder="Description (optional)"
                          rows={2}
                          value={msForm.description}
                          onChange={e => setMsForm({ ...msForm, description: e.target.value })}
                        />
                      </div>
                      <div className="grid-2">
                        <div className="form-group">
                          <input
                            className="form-control"
                            placeholder="Resource name (optional)"
                            value={msForm.resourceTitle}
                            onChange={e => setMsForm({ ...msForm, resourceTitle: e.target.value })}
                          />
                        </div>
                        <div className="form-group">
                          <input
                            className="form-control"
                            placeholder="Resource URL (optional)"
                            value={msForm.resourceUrl}
                            onChange={e => setMsForm({ ...msForm, resourceUrl: e.target.value })}
                          />
                        </div>
                      </div>
                      <div className="flex gap-2">
                        <button className="btn btn-primary btn-sm" type="submit">Add Step</button>
                        <button className="btn btn-secondary btn-sm" type="button" onClick={() => setShowAddMilestone(false)}>Cancel</button>
                      </div>
                    </form>
                  </div>
                )}
              </div>
            )}
          </div>
        )}

        {tab === 'public' && (
          <div>
            <p className="text-sm text-secondary mb-4">Explore learning roadmaps shared by the community.</p>
            {publicRoadmaps.length === 0 ? (
              <div className="card text-center" style={{ padding: '3rem' }}>
                <div style={{ fontSize: '3rem', marginBottom: '1rem' }}>🌍</div>
                <p className="text-muted">No public roadmaps yet. Be the first to share!</p>
              </div>
            ) : (
              <div className="grid-3">
                {publicRoadmaps.map(rm => (
                  <div key={rm._id} className="card roadmap-public-card">
                    <div className="flex-between align-center mb-2">
                      <div className="flex align-center gap-2">
                        <div className="avatar avatar-sm">{rm.user?.name?.[0]}</div>
                        <span className="text-xs font-bold">{rm.user?.name}</span>
                      </div>
                      {rm.skill && <span className="badge badge-purple" style={{ fontSize: '0.65rem' }}>{rm.skill.name}</span>}
                    </div>
                    <h3 className="roadmap-card-title mb-1">{rm.title}</h3>
                    {rm.description && <p className="text-xs text-secondary mb-2">{rm.description}</p>}
                    
                    <div className="progress-section">
                      <div className="flex-between mb-1">
                        <span className="text-xs text-muted">{rm.milestones?.length || 0} steps</span>
                        <span className="text-xs font-bold" style={{ color: progressColor(rm.progress) }}>{rm.progress}%</span>
                      </div>
                      <div className="progress-bar">
                        <div className="progress-fill" style={{ width: `${rm.progress}%`, background: progressColor(rm.progress) }} />
                      </div>
                    </div>

                    {rm.tags?.length > 0 && (
                      <div className="flex gap-1 flex-wrap mt-2">
                        {rm.tags.map(tag => (
                          <span key={tag} className="badge badge-gray" style={{ fontSize: '0.6rem' }}>{tag}</span>
                        ))}
                      </div>
                    )}

                    <div className="roadmap-milestones-preview mt-3">
                      {rm.milestones?.slice(0, 3).map((ms, i) => (
                        <div key={ms._id} className={`preview-step ${ms.completed ? 'done' : ''}`}>
                          <span className="preview-dot">{ms.completed ? '✓' : i + 1}</span>
                          <span className="text-xs">{ms.title}</span>
                        </div>
                      ))}
                      {rm.milestones?.length > 3 && (
                        <div className="text-xs text-muted mt-1">+{rm.milestones.length - 3} more steps</div>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </div>

      {/* Create Roadmap Modal */}
      {showCreateModal && (
        <div className="modal-overlay" onClick={() => setShowCreateModal(false)}>
          <div className="modal" onClick={e => e.stopPropagation()}>
            <h2 className="section-title">🗺️ Create Roadmap</h2>
            <form onSubmit={createRoadmap}>
              <div className="form-group">
                <label className="form-label">Title *</label>
                <input
                  className="form-control"
                  placeholder="e.g. Become a React Developer"
                  value={createForm.title}
                  onChange={e => setCreateForm({ ...createForm, title: e.target.value })}
                  required
                />
              </div>
              <div className="form-group">
                <label className="form-label">Description</label>
                <textarea
                  className="form-control"
                  placeholder="What is this roadmap about?"
                  rows={2}
                  value={createForm.description}
                  onChange={e => setCreateForm({ ...createForm, description: e.target.value })}
                />
              </div>
              <div className="form-group">
                <label className="form-label">Target Skill (optional)</label>
                <select
                  className="form-control"
                  value={createForm.skillId}
                  onChange={e => setCreateForm({ ...createForm, skillId: e.target.value })}
                >
                  <option value="">Select a skill…</option>
                  {skills.map(s => <option key={s._id} value={s._id}>{s.name} ({s.category})</option>)}
                </select>
              </div>
              <div className="form-group">
                <label className="form-label">Tags (comma-separated)</label>
                <input
                  className="form-control"
                  placeholder="e.g. frontend, javascript, beginner"
                  value={createForm.tags}
                  onChange={e => setCreateForm({ ...createForm, tags: e.target.value })}
                />
              </div>
              <div className="form-group flex align-center gap-2">
                <input
                  type="checkbox"
                  id="isPublic"
                  checked={createForm.isPublic}
                  onChange={e => setCreateForm({ ...createForm, isPublic: e.target.checked })}
                />
                <label htmlFor="isPublic" className="text-sm" style={{ cursor: 'pointer' }}>
                  🌍 Share publicly with the community
                </label>
              </div>
              <div className="flex gap-3 mt-2">
                <button className="btn btn-primary" type="submit">Create Roadmap</button>
                <button className="btn btn-secondary" type="button" onClick={() => setShowCreateModal(false)}>Cancel</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
