import React from 'react';
import { Trophy, Star, Target, Zap } from 'lucide-react';

const AdminLeaderboard = ({ users }) => {
  // Sort by points or credits for the demo
  const sorted = [...users].sort((a, b) => (b.points || b.credits) - (a.points || a.credits)).slice(0, 10);

  const getRankBadge = (idx) => {
    if (idx === 0) return { icon: <Trophy className="text-warning" />, label: 'Gold', class: 'border-warning shadow' };
    if (idx === 1) return { icon: <Trophy className="text-secondary" />, label: 'Silver', class: 'border-secondary shadow' };
    if (idx === 2) return { icon: <Trophy style={{ color: '#cd7f32' }} />, label: 'Bronze', class: 'border-bronze shadow' };
    return { icon: null, label: `#${idx + 1}`, class: 'border-secondary opacity-50' };
  };

  return (
    <div className="animate-up">
      <div className="row g-4 mb-5">
        {sorted.slice(0, 3).map((u, i) => {
          const rank = getRankBadge(i);
          return (
            <div key={u._id} className="col-md-4">
              <div className={`admin-stat-card border-2 ${rank.class} text-center flex-column py-4`}>
                <div className="mb-3" style={{ fontSize: '2.5rem' }}>{rank.icon || rank.label}</div>
                <div className="avatar avatar-lg mx-auto mb-2 border-2 border-primary">{u.name[0]}</div>
                <h4 className="mb-1">{u.name}</h4>
                <div className="text-accent font-bold mb-3">⚡ {u.points || u.credits} Points</div>
                <div className="flex-center gap-2">
                   <div className="badge admin-badge-success">{u.rank || 'Champion'}</div>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      <div className="admin-table-container">
        <header className="p-3 border-b border-light flex-between bg-dark bg-opacity-25">
          <h5 className="mb-0 text-sm font-mono tracking-widest text-secondary">GLOBAL SURVIVORS LEADERBOARD</h5>
          <span className="text-xs text-muted">Auto-refreshed: {new Date().toLocaleTimeString()}</span>
        </header>
        <table className="admin-tab-table">
          <thead>
            <tr>
              <th style={{ width: '80px' }}>Rank</th>
              <th>Combatant</th>
              <th>XP Level</th>
              <th>Points</th>
              <th>Activity Rate</th>
            </tr>
          </thead>
          <tbody>
            {sorted.map((u, i) => (
              <tr key={u._id} className={i < 3 ? 'bg-opacity-10 bg-primary' : ''}>
                <td className="text-center">
                   <div className="font-mono font-bold" style={{ fontSize: i < 3 ? '1.2rem' : '0.9rem' }}>
                    {getRankBadge(i).label}
                   </div>
                </td>
                <td>
                  <div className="flex gap-3 align-center">
                    <div className="avatar avatar-sm">{u.name[0]}</div>
                    <div>
                      <div className="font-bold">{u.name}</div>
                      <div className="text-xs text-secondary italic">"{u.bio?.slice(0, 20) || 'Active Trader'}..."</div>
                    </div>
                  </div>
                </td>
                <td>
                  <div className="w-100" style={{ maxWidth: '150px' }}>
                    <div className="flex-between text-xs mb-1">
                      <span>LVL {Math.floor((u.xp || 100) / 100)}</span>
                      <span>{(u.xp || 0) % 100}%</span>
                    </div>
                    <div className="progress" style={{ height: '4px', background: 'rgba(255,255,255,0.1)' }}>
                      <div className="progress-bar bg-success" style={{ width: `${(u.xp || 0) % 100}%` }}></div>
                    </div>
                  </div>
                </td>
                <td><b className="text-accent">{u.points || u.credits}</b></td>
                <td>
                   <div className="flex align-center gap-1 text-success text-xs">
                     <Zap size={10} fill="currentColor" /> High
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

export default AdminLeaderboard;
