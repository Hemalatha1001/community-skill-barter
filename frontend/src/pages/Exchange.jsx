import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import api from '../api/axios';
import { useAuth } from '../context/AuthContext';
import FeedbackModal from '../components/FeedbackModal';
import './Exchange.css';

export default function Exchange() {
  const { refreshUser } = useAuth();
  const [sent, setSent] = useState([]);
  const [received, setReceived] = useState([]);
  const [loading, setLoading] = useState(true);
  const [tab, setTab] = useState('received');
  const [completedExchange, setCompletedExchange] = useState(null);

  useEffect(() => {
    fetchRequests();
  }, []);

  const fetchRequests = async () => {
    try {
      const { data } = await api.get('/exchange');
      setSent(data.sent);
      setReceived(data.received);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleAction = async (id, action, exchangeObj) => {
    try {
      await api.put(`/exchange/${id}/${action}`);
      if (action === 'complete') {
        refreshUser();
        setCompletedExchange(exchangeObj); // open feedback modal
      }
      fetchRequests();
    } catch (err) {
      alert(err.response?.data?.message || 'Action failed');
    }
  };

  if (loading) return <div className="spinner" />;

  const list = tab === 'received' ? received : sent;

  return (
    <div className="page">
      <div className="container">
        <div className="flex-between align-center mb-4">
          <div>
            <Link to="/dashboard" className="text-accent text-xs hover:underline mb-1" style={{ display: 'block' }}>← Back to Dashboard</Link>
            <h1 className="section-title">Barter Requests</h1>
          </div>
        </div>

        <div className="tabs mb-3">
          <button className={`tab ${tab === 'received' ? 'active' : ''}`} onClick={() => setTab('received')}>
            📥 Received ({received.length})
          </button>
          <button className={`tab ${tab === 'sent' ? 'active' : ''}`} onClick={() => setTab('sent')}>
            📤 Sent ({sent.length})
          </button>
        </div>

        <div className="requests-container">
          {list.length > 0 ? list.map((r) => (
            <div key={r._id} className="card mb-2 request-card">
              <div className="flex-between">
                <div className="flex gap-3">
                  <div className="avatar avatar-md">{(tab === 'received' ? r.requester.name : r.mentor.name)[0]}</div>
                  <div>
                    <div className="font-bold">{tab === 'received' ? r.requester.name : r.mentor.name}</div>
                    <div className="text-xs text-muted">
                        Requesting: <span className="text-accent">{r.skill.name}</span> • ⚡ {r.proposedCredits}
                    </div>
                  </div>
                </div>
                <div className={`badge ${r.status === 'accepted' ? 'badge-green' : r.status === 'pending' ? 'badge-yellow' : 'badge-red'}`}>
                  {r.status.toUpperCase()}
                </div>
              </div>
              
              <div className="request-message mt-2 text-sm">
                "{r.message || 'No message provided'}"
              </div>

              {tab === 'received' && r.status === 'pending' && (
                <div className="flex gap-2 mt-3">
                  <button className="btn btn-success btn-sm" onClick={() => handleAction(r._id, 'accept', r)}>Accept</button>
                  <button className="btn btn-danger btn-sm" onClick={() => handleAction(r._id, 'reject', r)}>Reject</button>
                </div>
              )}
              
              {tab === 'received' && r.status === 'accepted' && (
                <div className="flex gap-2 mt-3">
                   <button className="btn btn-primary btn-sm" onClick={() => handleAction(r._id, 'complete', r)}>✅ Mark as Complete</button>
                   <Link to={r.session ? `/live/${r.session.roomId}` : '#'} className={!r.session ? "pointer-events-none opacity-50" : ""}>
                     <button className="btn btn-secondary btn-sm" disabled={!r.session}>Go to Session</button>
                   </Link>
                </div>
              )}

              {r.status === 'completed' && (
                <div className="mt-3 p-2 rounded" style={{ background: 'rgba(16, 185, 129, 0.08)', border: '1px solid rgba(16,185,129,0.2)' }}>
                  <div className="flex-between align-center">
                    <span className="text-xs text-success font-bold">✅ Barter Completed</span>
                    <button className="btn btn-xs btn-primary" onClick={() => setCompletedExchange(r)}>⭐ Leave Feedback</button>
                  </div>
                </div>
              )}
              
              {tab === 'sent' && r.status === 'pending' && (
                <div className="mt-3">
                  <button className="btn btn-secondary btn-sm" onClick={() => handleAction(r._id, 'cancel', r)}>Cancel Request</button>
                </div>
              )}
            </div>
          )) : (
            <div className="empty-state">
              <div className="empty-state-icon">📩</div>
              <p>No {tab} requests yet.</p>
            </div>
          )}
        </div>
      </div>

      {completedExchange && (
        <FeedbackModal
          exchange={completedExchange}
          onClose={() => setCompletedExchange(null)}
          onSubmitted={() => {
            setCompletedExchange(null);
            fetchRequests();
          }}
        />
      )}
    </div>
  );
}
