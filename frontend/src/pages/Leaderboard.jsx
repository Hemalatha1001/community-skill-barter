import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import api from '../api/axios';

export default function Leaderboard() {
  const [data, setData] = useState({ byCredits: [], byRating: [] });
  const [loading, setLoading] = useState(true);
  const [tab, setTab] = useState('credits');

  useEffect(() => {
    fetchLeaderboard();
  }, []);

  const fetchLeaderboard = async () => {
    try {
      const { data } = await api.get('/leaderboard');
      setData(data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  if (loading) return <div className="spinner" />;

  const list = tab === 'credits' ? data.byCredits : data.byRating;

  return (
    <div className="page">
      <div className="container">
        <div className="text-center mb-4">
          <Link to="/dashboard" className="text-accent text-xs hover:underline">← Back to Dashboard</Link>
          <h1 className="section-title mt-2">🏆 Top Contributors</h1>
        </div>
        
        <div className="tabs mb-4" style={{ maxWidth: 500, margin: '0 auto 32px' }}>
          <button className={`tab ${tab === 'credits' ? 'active' : ''}`} onClick={() => setTab('credits')}>⚡ Most Credits</button>
          <button className={`tab ${tab === 'rating' ? 'active' : ''}`} onClick={() => setTab('rating')}>⭐ Best Rated</button>
        </div>

        <div className="card" style={{ maxWidth: 800, margin: '0 auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse' }}>
            <thead>
              <tr style={{ textAlign: 'left', borderBottom: '1px solid var(--border)' }}>
                <th style={{ padding: '16px' }}>Rank</th>
                <th style={{ padding: '16px' }}>User</th>
                <th style={{ padding: '16px' }}>{tab === 'credits' ? 'Credits' : 'Rating'}</th>
                <th style={{ padding: '16px' }}>Reputation</th>
              </tr>
            </thead>
            <tbody>
              {list.map((u, i) => (
                <tr key={u._id} style={{ borderBottom: i === list.length - 1 ? 'none' : '1px solid var(--border)' }}>
                  <td style={{ padding: '16px' }}>
                    <span className={`badge ${i < 3 ? 'badge-purple' : 'badge-gray'}`} style={{ width: 28, height: 28, justifyContent: 'center' }}>
                      {i + 1}
                    </span>
                  </td>
                  <td style={{ padding: '16px' }}>
                    <div className="flex gap-3 align-center">
                      <div className="avatar avatar-sm">{u.name[0]}</div>
                      <span className="font-bold">{u.name}</span>
                    </div>
                  </td>
                  <td style={{ padding: '16px' }}>
                    {tab === 'credits' ? (
                      <span className="text-accent font-bold">⚡ {u.credits}</span>
                    ) : (
                      <span className="text-warning font-bold">⭐ {u.averageRating.toFixed(1)}</span>
                    )}
                  </td>
                  <td style={{ padding: '16px' }}>
                    <div className="text-xs text-muted">
                      {u.totalRatings} reviews
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
