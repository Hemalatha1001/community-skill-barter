import React, { useState, useEffect } from 'react';
import { ShieldCheck, UserCheck, UserX, Clock, Filter, Search } from 'lucide-react';
import api from '../api/axios';

const AdminVerifications = () => {
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchRequests();
  }, []);

  const fetchRequests = async () => {
    try {
      // Simulation or actual API call
      // const { data } = await api.get('/admin/verifications');
      // setRequests(data);
      
      // Mock data for beautiful UI demonstration
      setRequests([
        { id: 1, name: 'Alice Smith', skill: 'React Expert', status: 'pending', date: '2024-05-20' },
        { id: 2, name: 'Bob Johnson', skill: 'Python Mentor', status: 'pending', date: '2024-05-21' },
        { id: 3, name: 'Charlie Brown', skill: 'Guitar Master', status: 'approved', date: '2024-05-18' },
      ]);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleAction = (id, action) => {
    alert(`Protocol ${action} for request ID: ${id}`);
    // Implement actual API call here
  };

  return (
    <div className="animate-up">
      <div className="flex-between align-center mb-5">
        <div>
           <h2 className="text-emerald flex align-center gap-3">
              <ShieldCheck size={28} /> Security Clearance Console
           </h2>
           <p className="text-secondary text-sm">Validate and authorize entity skill certifications.</p>
        </div>
        <div className="flex gap-2">
           <button className="btn btn-outline-emerald btn-sm px-4">BATCH APPROVE</button>
           <button className="btn btn-soft-secondary btn-sm"><Filter size={14} /></button>
        </div>
      </div>

      <div className="admin-table-container">
        <table className="admin-tab-table">
          <thead>
            <tr>
              <th>Entity Profile</th>
              <th>Certification Protocol</th>
              <th>Timestamp</th>
              <th>System Status</th>
              <th>Authorization</th>
            </tr>
          </thead>
          <tbody>
            {requests.map(req => (
              <tr key={req.id}>
                <td>
                  <div className="flex align-center gap-3">
                    <div className="avatar avatar-sm border border-emerald border-opacity-30">{req.name[0]}</div>
                    <div className="font-bold">{req.name}</div>
                  </div>
                </td>
                <td><span className="text-secondary font-mono text-xs">{req.skill}</span></td>
                <td><div className="text-xs text-muted font-mono">{req.date}</div></td>
                <td>
                  <span className={`admin-badge ${req.status === 'approved' ? 'admin-badge-success' : 'admin-badge-warning'}`}>
                    {req.status === 'approved' ? 'CLEARED' : 'PENDING'}
                  </span>
                </td>
                <td>
                  <div className="flex gap-2">
                    <button className="btn btn-xs btn-soft-success p-2" onClick={() => handleAction(req.id, 'APPROVE')}>
                      <UserCheck size={14} />
                    </button>
                    <button className="btn btn-xs btn-soft-danger p-2" onClick={() => handleAction(req.id, 'REJECT')}>
                      <UserX size={14} />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default AdminVerifications;
