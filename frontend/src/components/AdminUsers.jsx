import React, { useState } from 'react';
import { Search, Shield, ShieldOff, Download, UserMinus, Eye } from 'lucide-react';
import jsPDF from 'jspdf';
import 'jspdf-autotable';

const AdminUsers = ({ users, onToggleStatus }) => {
  const [searchTerm, setSearchTerm] = useState('');

  const filtered = users.filter(u => 
    u.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
    u.email.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const exportPDF = () => {
    const doc = new jsPDF();
    doc.text("SkillBarter Platform - User Report", 14, 15);
    
    const tableColumn = ["Name", "Email", "Role", "Credits", "Joined"];
    const tableRows = filtered.map(u => [
      u.name,
      u.email,
      u.role.toUpperCase(),
      u.credits,
      new Date(u.createdAt).toLocaleDateString()
    ]);

    doc.autoTable(tableColumn, tableRows, { startY: 20 });
    doc.save(`users_report_${new Date().toISOString().split('T')[0]}.pdf`);
  };

  return (
    <div className="animate-up">
      <div className="flex-between align-center mb-4">
        <div className="position-relative">
          <Search size={16} className="position-absolute text-muted" style={{ top: '10px', left: '12px' }} />
          <input 
            className="form-control ps-5 bg-dark border-secondary bg-opacity-10 text-white" 
            placeholder="Search Entity Repository..." 
            value={searchTerm}
            onChange={e => setSearchTerm(e.target.value)}
            style={{ width: '320px', fontSize: '0.8rem', borderRadius: '8px' }}
          />
        </div>
        <button className="btn btn-emerald btn-sm px-3 d-flex align-center gap-2" onClick={exportPDF} style={{ borderRadius: '8px' }}>
          <Download size={14} /> EXPORT DATA.PDF
        </button>
      </div>

      <div className="admin-table-container">
        <table className="admin-tab-table">
          <thead>
            <tr>
              <th>Profile Identity</th>
              <th>System Role</th>
              <th>Intel Credits</th>
              <th>Status</th>
              <th>Operational Actions</th>
            </tr>
          </thead>
          <tbody>
            {filtered.map(u => (
              <tr key={u._id}>
                <td>
                  <div className="flex gap-3 align-center">
                    <div className="avatar avatar-sm">{u.name[0]}</div>
                    <div>
                      <div className="font-bold">{u.name}</div>
                      <div className="text-xs font-mono opacity-50">{u.email}</div>
                    </div>
                  </div>
                </td>
                <td>
                  <span className={`admin-badge ${u.role === 'admin' ? 'admin-badge-warning' : 'admin-badge-success'}`}>
                    {u.role.toUpperCase()}
                  </span>
                </td>
                <td><b>{u.credits}</b> ⚡</td>
                <td>
                  <span className={`admin-badge ${u.isActive ? 'admin-badge-success' : 'admin-badge-danger'}`}>
                    {u.isActive ? 'ACTIVE' : 'RESTRICTED'}
                  </span>
                </td>
                <td>
                  <div className="flex gap-2">
                    <button 
                      className={`btn btn-xs ${u.isActive ? 'btn-soft-danger' : 'btn-soft-success'} p-2`} 
                      onClick={() => onToggleStatus(u._id)}
                      title={u.isActive ? 'Restrict Access' : 'Restore Access'}
                    >
                      {u.isActive ? <ShieldOff size={14} /> : <Shield size={14} />}
                    </button>
                    <button className="btn btn-xs btn-secondary p-2" title="View Profile">
                      <Eye size={14} />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {filtered.length === 0 && <div className="p-5 text-center text-muted font-mono">NO RECORDS MATCHING QUERY</div>}
      </div>
    </div>
  );
};

export default AdminUsers;
