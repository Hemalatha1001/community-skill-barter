import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import api from '../api/axios';
import AdminSidebar from '../components/AdminSidebar';
import AdminStats from '../components/AdminStats';
import AdminSkills from '../components/AdminSkills';
import AdminUsers from '../components/AdminUsers';
import AdminLeaderboard from '../components/AdminLeaderboard';
import AdminVerifications from '../components/AdminVerifications';
import AdminSettings from '../components/AdminSettings';
import AdminResources from '../components/AdminResources';
import { Bell, Search, Settings, ExternalLink, Activity as ActivityIcon, ShieldCheck, LogOut } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import './AdminDashboard.css';

export default function AdminDashboard() {
  const { logout } = useAuth();
  const navigate = useNavigate();
  const [stats, setStats] = useState(null);
  const [users, setUsers] = useState([]);
  const [skills, setSkills] = useState([]);
  const [activities, setActivities] = useState([]);
  const [activeTab, setActiveTab] = useState('stats');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchInitialData();
  }, []);

  useEffect(() => {
    if (activeTab === 'users') fetchUsers();
    if (activeTab === 'skills_mgmt') fetchAllSkills();
    if (activeTab === 'stats') fetchStats();
  }, [activeTab]);

  const fetchInitialData = async () => {
    setLoading(true);
    await Promise.all([fetchStats(), fetchActivities()]);
    setLoading(false);
  };

  const fetchStats = async () => {
    try {
      const { data } = await api.get('/admin/stats');
      setStats(data);
    } catch (err) { console.error(err); }
  };

  const fetchUsers = async () => {
    try {
      const { data } = await api.get('/admin/users');
      setUsers(data);
    } catch (err) { console.error(err); }
  };

  const fetchAllSkills = async () => {
    try {
      const { data } = await api.get('/skills');
      setSkills(data);
    } catch (err) { console.error(err); }
  };

  const fetchActivities = async () => {
    try {
      const { data } = await api.get('/admin/activities');
      setActivities(data);
    } catch (err) { console.error(err); }
  };

  const handleToggleUser = async (id) => {
    try {
      await api.put(`/admin/users/${id}/toggle`);
      fetchUsers();
    } catch (err) { alert('Operation failed'); }
  };

  const getPageTitle = () => {
    switch(activeTab) {
      case 'stats': return 'Mission Control';
      case 'users': return 'Entity Repository';
      case 'skills_mgmt': return 'Core Protocols';
      case 'verifications': return 'Security Clearance';
      case 'feedback': return 'Comms Log';
      case 'leaderboard': return 'Elite Rankings';
      case 'resources': return 'Resource Repository';
      case 'settings': return 'System Configuration';
      default: return 'SkillBarter Command';
    }
  };

  if (loading && !stats) return (
    <div className="admin-page flex-center">
      <div className="spinner-border text-emerald" role="status">
        <span className="visually-hidden">Loading...</span>
      </div>
    </div>
  );

  return (
    <div className="admin-page">
      <AdminSidebar activeTab={activeTab} setActiveTab={setActiveTab} />
      
      <main className="admin-main">
        {/* Top Navbar Refined */}
        <header className="admin-top-bar px-2">
          <div className="admin-title-area">
            <h1>{getPageTitle()}</h1>
            <p className="text-secondary text-xs font-mono uppercase tracking-widest">
              Security Level: ⧇ System Administrator • System Uptime: 99.9%
            </p>
          </div>
          
          <div className="flex gap-4 align-center">
             <div className="position-relative d-none d-lg-block">
                <Search size={16} className="position-absolute text-muted" style={{ top: '10px', left: '12px' }} />
                <input className="form-control ps-5 bg-dark border-secondary bg-opacity-25 text-white" placeholder="Global system search..." style={{ width: '250px', fontSize: '0.8rem' }} />
             </div>
             <button className="btn btn-soft-secondary position-relative p-2 rounded-circle">
                <Bell size={20} />
                <span className="position-absolute top-0 start-100 translate-middle p-1 bg-danger border border-light rounded-circle"></span>
             </button>
             <button className="btn btn-soft-secondary p-2 rounded-circle" title="System Settings"><Settings size={20} /></button>
             <button className="btn btn-soft-danger p-2 rounded-circle ms-2" title="Logout" onClick={() => { logout(); navigate('/login'); }}>
                <LogOut size={20} />
             </button>
          </div>
        </header>

        <div className="admin-content-layout">
          <div className="admin-tab-viewport">
            {activeTab === 'stats' && <AdminStats stats={stats} />}
            {activeTab === 'users' && <AdminUsers users={users} onToggleStatus={handleToggleUser} />}
            {activeTab === 'skills_mgmt' && <AdminSkills skills={skills} onRefresh={fetchAllSkills} />}
            {activeTab === 'leaderboard' && <AdminLeaderboard users={users.length ? users : []} />}
            {activeTab === 'verifications' && <AdminVerifications />}
            {activeTab === 'settings' && <AdminSettings />}
            {activeTab === 'resources' && <AdminResources />}
          </div>

          {/* Right Sidebar - Recent Activities */}
          <aside className="admin-recent-sidebar d-none d-xl-block">
             <h6 className="text-xs uppercase mb-4 tracking-widest text-emerald font-bold d-flex align-center gap-2">
                <ActivityIcon size={14} /> Live Telemetry
             </h6>
             <div className="activity-feed custom-scrollbar">
                {activities.map((act, i) => (
                  <div key={i} className="activity-item mb-3 p-2 rounded hover-bg-white-5 transition-all">
                    <div className="d-flex align-items-start gap-2">
                       <div className="text-emerald font-mono mt-1" style={{ fontSize: '0.6rem' }}>[{new Date(act.createdAt).toLocaleTimeString([], { hour12: false })}]</div>
                       <div className="flex-1">
                          <div className="text-xs text-white opacity-90 leading-tight mb-1">
                             <span className="text-secondary opacity-50 me-1">&gt;</span>
                             {act.description}
                          </div>
                          {act.user && (
                             <div className="text-xxs text-emerald opacity-50 font-mono uppercase tracking-widest">
                                Origin: {act.user.name}
                             </div>
                          )}
                       </div>
                    </div>
                  </div>
                ))}
                {activities.length === 0 && (
                   <div className="text-center py-5 opacity-20">
                      <ActivityIcon size={24} className="mx-auto mb-2" />
                      <div className="text-xxs font-mono">IDLE_STATE: LISTENING...</div>
                   </div>
                )}
             </div>
          </aside>
        </div>
      </main>
    </div>
  );
}

