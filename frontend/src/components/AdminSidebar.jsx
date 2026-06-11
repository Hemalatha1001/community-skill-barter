import React from 'react';
import { 
  BarChart3, 
  Users, 
  ShieldCheck, 
  Zap, 
  Settings, 
  MessageSquare, 
  Award, 
  Activity,
  LogOut,
  Database,
  Cpu,
  HardDrive
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const AdminSidebar = ({ activeTab, setActiveTab }) => {
  const navigate = useNavigate();
  const { logout } = useAuth();

  const menuItems = [
    { id: 'stats', label: 'Mission Control', icon: <BarChart3 size={18} /> },
    { id: 'users', label: 'Entity Registry', icon: <Users size={18} /> },
    { id: 'skills_mgmt', label: 'Core Protocols', icon: <Zap size={18} /> },
    { id: 'verifications', label: 'Security Clearance', icon: <ShieldCheck size={18} /> },
    { id: 'leaderboard', label: 'Elite Rankings', icon: <Award size={18} /> },
    { id: 'resources', label: 'Resource Repository', icon: <HardDrive size={18} /> },
    { id: 'settings', label: 'System Config', icon: <Settings size={18} /> },
  ];

  return (
    <aside className="admin-sidebar">
      <div className="admin-sidebar-header">
        <div className="admin-logo">
           <Cpu className="text-emerald" size={24} />
           SkillBarter<span>OPS</span>
        </div>
        <div className="text-xs text-secondary mt-2 font-mono opacity-50 px-1">
           V2.4.0-STABLE
        </div>
      </div>

      <nav className="admin-nav flex-1">
        {menuItems.map((item) => (
          <button
            key={item.id}
            className={`admin-nav-item ${activeTab === item.id ? 'active' : ''}`}
            onClick={() => setActiveTab(item.id)}
          >
            <span className="admin-nav-icon">{item.icon}</span>
            <span className="admin-nav-label uppercase tracking-tighter text-xs font-bold">{item.label}</span>
          </button>
        ))}
      </nav>

      <div className="admin-sidebar-footer p-4 border-t border-white border-opacity-5">
        <div className="flex flex-column gap-3">
          <div className="admin-status d-flex align-center gap-2">
            <span className="status-dot pulse-emerald"></span>
            <span className="text-xs font-mono text-emerald">GATEWAY: LOCALHOST</span>
          </div>
          <button 
            onClick={() => { logout(); navigate('/login'); }}
            className="btn btn-outline-danger btn-sm border-opacity-25 w-100 d-flex align-center justify-content-center gap-2"
          >
            <LogOut size={14} /> DEACTIVATE SESSION
          </button>
        </div>
      </div>
    </aside>
  );
};

export default AdminSidebar;
