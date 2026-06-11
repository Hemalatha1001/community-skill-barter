import React, { useState } from 'react';
import { FilePlus, Video, FileText, Trash2, ExternalLink, HardDrive } from 'lucide-react';

const AdminResources = () => {
  const [resources, setResources] = useState([
    { id: 1, name: 'React Architecture Guide.pdf', type: 'file', size: '2.4 MB', date: '2024-05-20' },
    { id: 2, name: 'Advanced JS Patterns.mp4', type: 'video', size: '145 MB', date: '2024-05-21' },
    { id: 3, name: 'System Design Interview.pdf', type: 'file', size: '1.8 MB', date: '2024-05-22' },
  ]);
  const [showAdd, setShowAdd] = useState(false);
  const [newRes, setNewRes] = useState({ name: '', type: 'file', size: '0 MB' });

  const handleDelete = (id) => {
    setResources(resources.filter(r => r.id !== id));
  };

  const handleAdd = (e) => {
    e.preventDefault();
    if (!newRes.name) return;
    setResources([{ ...newRes, id: Date.now(), date: new Date().toISOString().split('T')[0] }, ...resources]);
    setShowAdd(false);
    setNewRes({ name: '', type: 'file', size: '0 MB' });
  };

  return (
    <div className="animate-up">
      <div className="flex-between align-center mb-5">
        <div>
           <h2 className="text-emerald flex align-center gap-3">
              <HardDrive size={28} /> Central Resource Repository
           </h2>
           <p className="text-secondary text-sm">Manage educational assets, video binary files, and documentation.</p>
        </div>
        <div className="flex gap-2">
           <button className="btn btn-emerald btn-sm px-4 d-flex align-center gap-2" onClick={() => setShowAdd(true)}>
              <FilePlus size={16} /> ADD NEW RESOURCE
           </button>
        </div>
      </div>

      {showAdd && (
        <div className="admin-table-container p-4 mb-4 border-emerald border-opacity-30 animate-down">
          <h5 className="text-emerald text-sm uppercase mb-3">Protocol: Asset Injection</h5>
          <form className="row g-3" onSubmit={handleAdd}>
            <div className="col-md-5">
              <input className="form-control bg-dark border-secondary bg-opacity-25 text-white text-sm" placeholder="Asset Name" required value={newRes.name} onChange={e => setNewRes({...newRes, name: e.target.value})} />
            </div>
            <div className="col-md-3">
              <select className="form-control bg-dark border-secondary bg-opacity-25 text-white text-sm" value={newRes.type} onChange={e => setNewRes({...newRes, type: e.target.value})}>
                <option value="file">FILE / PDF</option>
                <option value="video">VIDEO STREAM</option>
              </select>
            </div>
            <div className="col-md-2">
              <input className="form-control bg-dark border-secondary bg-opacity-25 text-white text-sm" placeholder="Size (e.g. 5MB)" value={newRes.size} onChange={e => setNewRes({...newRes, size: e.target.value})} />
            </div>
            <div className="col-md-2 d-flex gap-2">
              <button type="submit" className="btn btn-emerald btn-sm w-100">CONFIRM</button>
              <button type="button" className="btn btn-soft-danger btn-sm" onClick={() => setShowAdd(false)}>CANCEL</button>
            </div>
          </form>
        </div>
      )}

      <div className="admin-table-container">
        <table className="admin-tab-table">
          <thead>
            <tr>
              <th>Asset Identity</th>
              <th>Format</th>
              <th>Data Volume</th>
              <th>Uploaded</th>
              <th>Operational Actions</th>
            </tr>
          </thead>
          <tbody>
            {resources.map(res => (
              <tr key={res.id}>
                <td>
                  <div className="flex align-center gap-3">
                    <div className="p-2 rounded bg-dark bg-opacity-30 border border-white border-opacity-5">
                       {res.type === 'video' ? <Video size={18} className="text-emerald" /> : <FileText size={18} className="text-blue-400" />}
                    </div>
                    <div className="font-bold">{res.name}</div>
                  </div>
                </td>
                <td><span className="text-xs font-mono uppercase opacity-50">{res.type}</span></td>
                <td><span className="text-xs font-mono">{res.size}</span></td>
                <td><span className="text-xs text-muted">{res.date}</span></td>
                <td>
                  <div className="flex gap-2">
                    <button className="btn btn-xs btn-soft-secondary p-2" title="View/Open">
                      <ExternalLink size={14} />
                    </button>
                    <button className="btn btn-xs btn-soft-danger p-2" onClick={() => handleDelete(res.id)} title="Delete">
                      <Trash2 size={14} />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {resources.length === 0 && <div className="p-5 text-center text-muted font-mono">REPOSITORY EMPTY. UPLOAD NEW ASSETS.</div>}
      </div>
    </div>
  );
};

export default AdminResources;
