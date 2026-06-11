import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import api from '../api/axios';
import './Dashboard.css'; // Reusing some base styles

export default function Credits() {
  const [history, setHistory] = useState([]);
  const [balance, setBalance] = useState(0);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const [histRes, balRes] = await Promise.all([
        api.get('/credits/history'),
        api.get('/credits/balance')
      ]);
      setHistory(histRes.data);
      setBalance(balRes.data.credits);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  if (loading) return <div className="spinner" />;

  return (
    <div className="page">
      <div className="container">
        <div className="flex-between align-center mb-4">
            <div>
              <Link to="/dashboard" className="text-accent text-xs hover-underline mb-1" style={{ display: 'block' }}>← Back to Dashboard</Link>
              <h1 className="section-title">Credit History</h1>
            </div>
            <div className="stat-card" style={{ minWidth: 150 }}>
                <div className="stat-value" style={{ color: 'var(--accent-light)' }}>⚡ {balance}</div>
                <div className="stat-label">Current Balance</div>
            </div>
        </div>

        <div className="card">
          <table className="admin-tab-table">
            <thead>
              <tr>
                <th>Date</th>
                <th>Description</th>
                <th>Amount</th>
                <th>Balance</th>
              </tr>
            </thead>
            <tbody>
              {history.length > 0 ? history.map((t) => (
                <tr key={t._id}>
                  <td className="text-xs text-muted">{new Date(t.createdAt).toLocaleDateString()}</td>
                  <td>
                    <div className="font-medium">{t.description}</div>
                    {t.relatedUser && <div className="text-xs text-muted">With: {t.relatedUser.name}</div>}
                  </td>
                  <td>
                    <span className={`badge ${t.amount > 0 ? 'badge-green' : 'badge-red'}`}>
                      {t.amount > 0 ? '+' : ''}{t.amount} ⚡
                    </span>
                  </td>
                  <td className="font-bold">{t.balance}</td>
                </tr>
              )) : (
                <tr>
                  <td colSpan="4" className="text-center p-4 text-muted">No transaction history found.</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        <div className="mt-4 card bg-alt">
            <h3 className="mb-2">How to earn credits?</h3>
            <ul className="text-sm text-secondary">
                <li>Teach a skill to others in a live session.</li>
                <li>Receive bonuses for highly-rated sessions.</li>
                <li>Participate in community events and challenges.</li>
            </ul>
        </div>
      </div>
    </div>
  );
}
