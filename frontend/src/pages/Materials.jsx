import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import api from '../api/axios';
import { useAuth } from '../context/AuthContext';
import './Materials.css';

export default function Materials() {
  const { user } = useAuth();
  const [materials, setMaterials] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('all');

  useEffect(() => {
    fetchMaterials();
  }, [filter]);

  const fetchMaterials = async () => {
    setLoading(true);
    try {
      const typeParam = filter !== 'all' ? `?type=${filter}` : '';
      const { data } = await api.get(`/materials${typeParam}`);
      setMaterials(data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const [showUpload, setShowUpload] = useState(false);
  const [uploadForm, setUploadForm] = useState({ title: '', type: 'document', file: null });
  const [uploading, setUploading] = useState(false);

  const downloadFile = (id, fileName) => {
    const baseUrl = import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000';
    window.open(`${baseUrl}/api/materials/${id}/download`, '_blank');
  };

  const handleUpload = async (e) => {
    e.preventDefault();
    if (!uploadForm.file) return alert('Select a file');
    setUploading(true);
    const formData = new FormData();
    formData.append('title', uploadForm.title);
    formData.append('type', uploadForm.type);
    formData.append('file', uploadForm.file);

    try {
      await api.post('/materials/upload', formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });
      setUploadForm({ title: '', type: 'document', file: null });
      setShowUpload(false);
      fetchMaterials();
      alert('Material uploaded successfully!');
    } catch (err) { alert('Upload failed'); }
    finally { setUploading(false); }
  };

  const getIcon = (type) => {
    switch(type) {
      case 'video': return '📽️';
      case 'pdf': return '📄';
      case 'image': return '🖼️';
      default: return '📁';
    }
  };

  if (loading) return <div className="spinner" />;

  return (
    <div className="page">
      <div className="container">
        <header className="mb-4">
          <div className="flex-between align-center mb-2">
            <div>
              <Link to="/dashboard" className="text-accent text-xs hover:underline mb-1" style={{ display: 'block' }}>← Back to Dashboard</Link>
              <h1 className="section-title">Session Materials</h1>
            </div>
            <button className="btn btn-primary" onClick={() => setShowUpload(!showUpload)}>
               {showUpload ? '✖ Close' : '📤 Upload Material'}
            </button>
          </div>
          <div className="flex gap-2">
            <div className="divider-v"></div>
            {['all', 'video', 'pdf', 'document'].map(t => (
              <button 
                key={t} 
                className={`btn btn-sm ${filter === t ? 'btn-primary' : 'btn-secondary'}`}
                onClick={() => setFilter(t)}
              >
                {t.toUpperCase()}
              </button>
            ))}
          </div>
        </header>

        {showUpload && (
          <div className="card mb-4 animate-up" style={{ maxWidth: '600px' }}>
            <h3 className="mb-3">Share a Resource</h3>
            <form onSubmit={handleUpload}>
               <div className="form-group">
                  <label className="form-label">Material Title</label>
                  <input className="form-control" value={uploadForm.title} onChange={e => setUploadForm({...uploadForm, title: e.target.value})} placeholder="e.g. JavaScript Basics Video" required />
               </div>
               <div className="grid-2">
                  <div className="form-group">
                     <label className="form-label">Type</label>
                     <select className="form-control" value={uploadForm.type} onChange={e => setUploadForm({...uploadForm, type: e.target.value})}>
                        <option value="video">Video</option>
                        <option value="pdf">PDF Document</option>
                        <option value="document">Slides/Other</option>
                     </select>
                  </div>
                  <div className="form-group">
                     <label className="form-label">File</label>
                     <input type="file" className="form-control" onChange={e => setUploadForm({...uploadForm, file: e.target.files[0]})} required />
                  </div>
               </div>
               <button className="btn btn-primary btn-block" type="submit" disabled={uploading}>
                  {uploading ? 'Uploading...' : 'Upload & Share'}
               </button>
            </form>
          </div>
        )}

        <div className="grid-3">
          {materials.length > 0 ? materials.map(m => (
            <div key={m._id} className="card material-card">
              <div className="material-icon">{getIcon(m.type)}</div>
              <h3 className="text-sm mt-2">{m.title}</h3>
              <p className="text-xs text-muted mb-3">{m.skill?.name || 'General'}</p>
              
              <div className="flex-between mt-auto">
                <span className="text-xs text-secondary">⬇️ {m.downloadCount} downloads</span>
                <button className="btn btn-primary btn-sm" onClick={() => downloadFile(m._id, m.fileName)}>Download</button>
              </div>
            </div>
          )) : (
            <div className="empty-state card" style={{ gridColumn: '1 / -1' }}>
              <p>No materials found matching your filter.</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
