import React, { useState } from 'react';
import { Plus, Edit2, Trash2, Search, Filter } from 'lucide-react';
import api from '../api/axios';

const AdminSkills = ({ skills, onRefresh }) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('All');
  const [showModal, setShowModal] = useState(false);
  const [editingSkill, setEditingSkill] = useState(null);
  const [form, setForm] = useState({
    name: '',
    category: 'Programming',
    description: '',
    level: 'Beginner',
    tags: '',
  });

  const categories = ['Programming', 'Design', 'Music', 'Language', 'Business', 'Science', 'Arts', 'Sports', 'Cooking', 'Other'];

  const filtered = skills.filter(s => {
    const matchesSearch = s.name.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesCat = categoryFilter === 'All' || s.category === categoryFilter;
    return matchesSearch && matchesCat;
  });

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const payload = { 
        ...form, 
        tags: form.tags.split(',').map(t => t.trim()).filter(Boolean) 
      };
      
      if (editingSkill) {
        await api.put(`/admin/skills/${editingSkill._id}`, payload);
      } else {
        await api.post('/admin/skills', payload);
      }
      
      setShowModal(false);
      setEditingSkill(null);
      setForm({ name: '', category: 'Programming', description: '', level: 'Beginner', tags: '' });
      onRefresh();
    } catch (err) {
      alert(err.response?.data?.message || 'Operation failed');
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this skill? This may affect users.')) return;
    try {
      await api.delete(`/admin/skills/${id}`);
      onRefresh();
    } catch (err) {
      alert('Delete failed');
    }
  };

  const handleEdit = (s) => {
    setEditingSkill(s);
    setForm({
      name: s.name,
      category: s.category,
      description: s.description || '',
      level: s.level || 'Beginner',
      tags: s.tags?.join(', ') || '',
    });
    setShowModal(true);
  };

  return (
    <div className="animate-up">
      <div className="flex-between align-center mb-4">
        <div className="flex gap-3">
          <div className="position-relative">
            <Search size={18} className="position-absolute text-muted" style={{ top: '10px', left: '12px' }} />
            <input 
              className="form-control ps-5" 
              placeholder="Search skills..." 
              value={searchTerm}
              onChange={e => setSearchTerm(e.target.value)}
              style={{ width: '250px' }}
            />
          </div>
          <select 
            className="form-control" 
            value={categoryFilter}
            onChange={e => setCategoryFilter(e.target.value)}
          >
            <option value="All">All Categories</option>
            {categories.map(c => <option key={c} value={c}>{c}</option>)}
          </select>
        </div>
        <button className="btn btn-primary" onClick={() => { setEditingSkill(null); setShowModal(true); }}>
          <Plus size={18} /> New Skill
        </button>
      </div>

      <div className="skill-mgmt-grid">
        {filtered.map(s => (
          <div key={s._id} className="admin-skill-card">
            <div className="flex-between mb-2">
               <span className="admin-badge admin-badge-warning">{s.category}</span>
               <div className="flex gap-2">
                 <button className="btn btn-xs btn-secondary p-1" onClick={() => handleEdit(s)}><Edit2 size={12} /></button>
                 <button className="btn btn-xs btn-soft-danger p-1" onClick={() => handleDelete(s._id)}><Trash2 size={12} /></button>
               </div>
            </div>
            <h4 className="mb-1">{s.name}</h4>
            <div className="text-secondary text-xs mb-3 font-mono">LEVEL: {s.level?.toUpperCase()}</div>
            <p className="text-sm text-secondary mb-3">{s.description}</p>
            <div className="flex gap-2 flex-wrap">
              {s.tags?.map((t, idx) => (
                <span key={idx} className="badge bg-dark text-secondary font-mono border border-secondary" style={{ fontSize: '0.65rem' }}>#{t}</span>
              ))}
            </div>
          </div>
        ))}
      </div>

      {showModal && (
        <div className="admin-modal-overlay" onClick={() => setShowModal(false)}>
          <div className="admin-modal" onClick={e => e.stopPropagation()}>
            <h3 className="mb-4">{editingSkill ? 'Update Skill' : 'Generate New Skill'}</h3>
            <form onSubmit={handleSubmit}>
               {/* Form Fields matched to User Request */}
               <div className="row g-3">
                  <div className="col-12">
                    <label className="form-label text-xs uppercase letter-spacing">Skill Name</label>
                    <input className="form-control" value={form.name} onChange={e => setForm({...form, name: e.target.value})} required />
                  </div>
                  <div className="col-md-6">
                    <label className="form-label text-xs uppercase letter-spacing">Category</label>
                    <select className="form-control" value={form.category} onChange={e => setForm({...form, category: e.target.value})}>
                      {categories.map(c => <option key={c} value={c}>{c}</option>)}
                    </select>
                  </div>
                  <div className="col-md-6">
                    <label className="form-label text-xs uppercase letter-spacing">Complexity Level</label>
                    <select className="form-control" value={form.level} onChange={e => setForm({...form, level: e.target.value})}>
                      <option value="Beginner">Beginner</option>
                      <option value="Intermediate">Intermediate</option>
                      <option value="Advanced">Advanced</option>
                    </select>
                  </div>
                  <div className="col-12">
                     <label className="form-label text-xs uppercase letter-spacing">Tags (comma separated)</label>
                     <input className="form-control" value={form.tags} onChange={e => setForm({...form, tags: e.target.value})} placeholder="e.g. react, web, logic" />
                  </div>
                  <div className="col-12">
                    <label className="form-label text-xs uppercase letter-spacing">Description</label>
                    <textarea className="form-control" rows={3} value={form.description} onChange={e => setForm({...form, description: e.target.value})} />
                  </div>
               </div>
               <div className="flex gap-2 mt-4 pt-4 border-t opacity-50">
                  <button className="btn btn-primary flex-1" type="submit">{editingSkill ? 'Save Changes' : 'Create Record'}</button>
                  <button className="btn btn-secondary" type="button" onClick={() => setShowModal(false)}>Cancel</button>
               </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminSkills;
