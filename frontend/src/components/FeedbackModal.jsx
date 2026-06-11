import { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import api from '../api/axios';
import '../pages/Dashboard.css';

export default function FeedbackModal({ session, exchange, onClose, onSubmitted }) {
  const { user } = useAuth();
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      let recipientId, entityId;

      if (exchange) {
        // Barter feedback: requester rates the mentor and vice-versa
        const mentorId = exchange.mentor?._id || exchange.mentor;
        const requesterId = exchange.requester?._id || exchange.requester;
        const isMentor = user._id === mentorId.toString();
        recipientId = isMentor ? requesterId : mentorId;
        entityId = exchange._id;
      } else {
        // Live session feedback
        const mentorId = session.mentor?._id || session.mentor;
        const isMentor = user._id === mentorId.toString();
        recipientId = isMentor
          ? (session.participants?.[0]?._id || session.participants?.[0])
          : mentorId;
        entityId = session._id;
      }

      if (!recipientId) throw new Error('Recipient not found.');

      await api.post('/feedback', {
        to: recipientId,
        session: entityId,
        rating,
        comment,
        type: exchange ? 'exchange' : 'session'
      });
      onSubmitted();
    } catch (err) {
      console.error('Feedback Error:', err);
      alert(err.response?.data?.message || err.message || 'Failed to submit feedback');
    } finally {
      setLoading(false);
    }
  };

  const title = exchange
    ? `Rate your Barter: ${exchange.skill?.name || ''}`
    : `Rate Session: ${session?.title || ''}`;

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal" onClick={e => e.stopPropagation()}>
        <h2 className="section-title">⭐ Leave Feedback</h2>
        <p className="text-sm text-secondary mb-3">{title}</p>
        
        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label className="form-label">Rating</label>
            <div className="flex gap-2 mb-2">
              {[1, 2, 3, 4, 5].map(star => (
                <button 
                  key={star} 
                  type="button"
                  className={`btn btn-sm ${rating >= star ? 'btn-primary' : 'btn-secondary'}`}
                  onClick={() => setRating(star)}
                >
                  ⭐
                </button>
              ))}
            </div>
          </div>
          <div className="form-group">
            <label className="form-label">Comment</label>
            <textarea 
              className="form-control" 
              placeholder="Share your experience..." 
              value={comment}
              onChange={e => setComment(e.target.value)}
              required
            />
          </div>
          <div className="flex gap-2">
            <button className="btn btn-primary" type="submit" disabled={loading}>Submit Feedback</button>
            <button className="btn btn-secondary" type="button" onClick={onClose}>Cancel</button>
          </div>
        </form>
      </div>
    </div>
  );
}
