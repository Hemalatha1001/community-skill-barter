import { useState, useRef, useEffect } from 'react';
import { useNotifications } from '../context/NotificationContext';
import { Link } from 'react-router-dom';
import './NotificationCenter.css';

export default function NotificationCenter() {
  const { notifications, unreadCount, markAsRead, markAllRead } = useNotifications();
  const [isOpen, setIsOpen] = useState(false);
  const dropdownRef = useRef(null);

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  return (
    <div className="notification-center" ref={dropdownRef}>
      <button className="noti-trigger" onClick={() => setIsOpen(!isOpen)}>
        🔔 {unreadCount > 0 && <span className="noti-badge">{unreadCount}</span>}
      </button>

      {isOpen && (
        <div className="noti-dropdown card">
          <div className="noti-header">
            <h3>Notifications</h3>
            {unreadCount > 0 && (
              <button className="btn-text" onClick={markAllRead}>Mark all read</button>
            )}
          </div>
          <div className="noti-list">
            {notifications.length > 0 ? (
              notifications.map((n) => (
                <div 
                  key={n._id} 
                  className={`noti-item ${n.isRead ? 'read' : 'unread'}`}
                  onClick={() => markAsRead(n._id)}
                >
                  <div className="noti-icon">{n.type === 'success' ? '✅' : n.type === 'warning' ? '⚠️' : 'ℹ️'}</div>
                  <div className="noti-body">
                    <div className="noti-title">{n.title}</div>
                    <div className="noti-msg">{n.message}</div>
                    <div className="noti-time">{new Date(n.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</div>
                  </div>
                  {!n.isRead && <div className="noti-dot" />}
                </div>
              ))
            ) : (
              <div className="empty-noti">No notifications yet.</div>
            )}
          </div>
          <div className="noti-footer">
            <button className="btn-text">View all history</button>
          </div>
        </div>
      )}
    </div>
  );
}
