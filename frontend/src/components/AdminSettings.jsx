import React, { useState } from 'react';
import { Settings, Save, RefreshCw, Shield, Globe, Bell, Database } from 'lucide-react';

const AdminSettings = () => {
  const [config, setConfig] = useState({
    systemName: 'SkillBarter Platform',
    maintenanceMode: false,
    registrationEnabled: true,
    defaultCredits: 100,
    securityLevel: 'Standard'
  });

  const handleSave = () => {
    alert('System configuration updated successfully!');
  };

  return (
    <div className="animate-up">
      <div className="flex-between align-center mb-5">
        <div>
           <h2 className="text-emerald flex align-center gap-3">
              <Settings size={28} /> System Config
           </h2>
           <p className="text-secondary text-sm">Calibrate core ecosystem parameters and security protocols.</p>
        </div>
        <button className="btn btn-emerald btn-sm px-4 d-flex align-center gap-2" onClick={handleSave}>
           <Save size={16} /> SAVE CONFIG
        </button>
      </div>

      <div className="grid grid-cols-2 gap-4">
        {/* General Settings */}
        <div className="admin-table-container p-4">
           <h6 className="text-emerald uppercase tracking-widest text-xs mb-4 flex align-center gap-2">
              <Globe size={14} /> Global Environmental Variables
           </h6>
           <div className="form-group mb-3">
              <label className="text-xxs uppercase text-secondary mb-1 d-block">Platform Identity</label>
              <input 
                className="form-control bg-dark border-secondary bg-opacity-10 text-white text-sm" 
                value={config.systemName}
                onChange={e => setConfig({...config, systemName: e.target.value})}
              />
           </div>
           <div className="form-group mb-3">
              <label className="text-xxs uppercase text-secondary mb-1 d-block">Default Entry Credits</label>
              <input 
                type="number"
                className="form-control bg-dark border-secondary bg-opacity-10 text-white text-sm" 
                value={config.defaultCredits}
                onChange={e => setConfig({...config, defaultCredits: e.target.value})}
              />
           </div>
        </div>

        {/* Security Settings */}
        <div className="admin-table-container p-4">
           <h6 className="text-emerald uppercase tracking-widest text-xs mb-4 flex align-center gap-2">
              <Shield size={14} /> Security Protocols
           </h6>
           <div className="flex-between align-center mb-4">
              <div>
                 <div className="text-sm font-bold">Maintenance Mode</div>
                 <div className="text-xxs text-secondary">Restrict all non-admin access</div>
              </div>
              <div className="form-check form-switch">
                 <input 
                   className="form-check-input" 
                   type="checkbox" 
                   checked={config.maintenanceMode}
                   onChange={e => setConfig({...config, maintenanceMode: e.target.checked})}
                 />
              </div>
           </div>
           <div className="flex-between align-center mb-4">
              <div>
                 <div className="text-sm font-bold">New Registrations</div>
                 <div className="text-xxs text-secondary">Allow new entity entry</div>
              </div>
              <div className="form-check form-switch">
                 <input 
                   className="form-check-input" 
                   type="checkbox" 
                   checked={config.registrationEnabled}
                   onChange={e => setConfig({...config, registrationEnabled: e.target.checked})}
                 />
              </div>
           </div>
        </div>

        {/* Database Stats */}
        <div className="admin-table-container p-4 col-span-2">
           <h6 className="text-emerald uppercase tracking-widest text-xs mb-4 flex align-center gap-2">
              <Database size={14} /> Data Integrity
           </h6>
           <div className="flex gap-5">
              <div className="p-3 bg-dark bg-opacity-20 rounded border border-white border-opacity-5 flex-1">
                 <div className="text-xxs text-secondary uppercase">Database Load</div>
                 <div className="text-xl font-mono text-emerald">12.4%</div>
              </div>
              <div className="p-3 bg-dark bg-opacity-20 rounded border border-white border-opacity-5 flex-1">
                 <div className="text-xxs text-secondary uppercase">Uptime</div>
                 <div className="text-xl font-mono text-emerald">14d 2h 5m</div>
              </div>
              <button className="btn btn-soft-secondary d-flex align-center gap-2 px-4">
                 <RefreshCw size={14} /> REINDEX DATA
              </button>
           </div>
        </div>
      </div>
    </div>
  );
};

export default AdminSettings;
