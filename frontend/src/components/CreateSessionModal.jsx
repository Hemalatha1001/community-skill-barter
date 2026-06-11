import { useState, useEffect } from 'react';
import api from '../api/axios';

export default function CreateSessionModal({ onClose, onCreated }) {
  const [profile, setProfile] = useState(null);
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    skillId: '',
    scheduledAt: '',
    duration: 60,
    maxParticipants: 5,
    creditsPerParticipant: 10,
    isPublic: true
  });
  const [loading, setLoading] = useState(false);
  const [skillsLoading, setSkillsLoading] = useState(true);

  useEffect(() => {
    fetchProfile();
  }, []);

  const fetchProfile = async () => {
    try {
      const { data } = await api.get('/users/profile');
      setProfile(data);
      if (data.skillsOffered.length > 0) {
        setFormData(prev => ({ ...prev, skillId: data.skillsOffered[0].skill._id }));
      }
    } catch (err) {
      console.error('Failed to fetch profile', err);
    } finally {
      setSkillsLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await api.post('/sessions', formData);
      onCreated(res.data);
      onClose();
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to create session');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal" onClick={e => e.stopPropagation()} style={{ maxWidth: '550px' }}>
        <div className="flex-between align-center mb-4">
          <h2 className="text-lg gradient-text">🚀 Create Teaching Session</h2>
          <button className="btn btn-secondary btn-sm" style={{ padding: '4px 8px', borderRadius: '50%' }} onClick={onClose}>&times;</button>
        </div>

        {skillsLoading ? (
          <div className="spinner" />
        ) : profile?.skillsOffered.length === 0 ? (
          <div className="alert alert-warning">
            You haven't added any skills to offer yet. Please add a skill to your profile first!
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="flex flex-col gap-3">
            <div className="form-group">
              <label className="text-xs font-bold mb-1 block">Session Title</label>
              <input 
                type="text" 
                className="form-control" 
                placeholder="e.g., Intro to Advanced React Hooks" 
                value={formData.title}
                onChange={e => setFormData({ ...formData, title: e.target.value })}
                required
              />
            </div>

            <div className="form-group">
              <label className="text-xs font-bold mb-1 block">Description</label>
              <textarea 
                className="form-control" 
                rows="3"
                placeholder="What will participants learn?" 
                value={formData.description}
                onChange={e => setFormData({ ...formData, description: e.target.value })}
                required
              ></textarea>
            </div>

            <div className="grid-2">
              <div className="form-group">
                <label className="text-xs font-bold mb-1 block">Skill to Teach</label>
                <select 
                  className="form-control" 
                  value={formData.skillId}
                  onChange={e => setFormData({ ...formData, skillId: e.target.value })}
                  required
                >
                  {profile?.skillsOffered.map(s => (
                    <option key={s._id} value={s.skill._id}>{s.skill.name}</option>
                  ))}
                </select>
              </div>
              <div className="form-group">
                <label className="text-xs font-bold mb-1 block">Scheduled Date & Time</label>
                <input 
                  type="datetime-local" 
                  className="form-control" 
                  value={formData.scheduledAt}
                  onChange={e => setFormData({ ...formData, scheduledAt: e.target.value })}
                  required
                />
              </div>
            </div>

            <div className="grid-3">
              <div className="form-group">
                <label className="text-xs font-bold mb-1 block">Duration (min)</label>
                <input 
                  type="number" 
                  className="form-control" 
                  value={formData.duration}
                  onChange={e => setFormData({ ...formData, duration: e.target.value })}
                  required
                />
              </div>
              <div className="form-group">
                <label className="text-xs font-bold mb-1 block">Max Students</label>
                <input 
                  type="number" 
                  className="form-control" 
                  value={formData.maxParticipants}
                  onChange={e => setFormData({ ...formData, maxParticipants: e.target.value })}
                  required
                />
              </div>
              <div className="form-group">
                <label className="text-xs font-bold mb-1 block">Credits Each</label>
                <input 
                  type="number" 
                  className="form-control" 
                  value={formData.creditsPerParticipant}
                  onChange={e => setFormData({ ...formData, creditsPerParticipant: e.target.value })}
                  required
                />
              </div>
            </div>

            <div className="flex gap-2 mt-4">
              <button type="button" className="btn btn-secondary btn-block" onClick={onClose}>Cancel</button>
              <button type="submit" className="btn btn-primary btn-block" disabled={loading}>
                {loading ? 'Creating...' : 'Create Session'}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
