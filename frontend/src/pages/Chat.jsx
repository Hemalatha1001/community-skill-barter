import { useState, useEffect, useRef } from 'react';
import { useLocation, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import api from '../api/axios';
import io from 'socket.io-client';
import './Chat.css';

export default function Chat() {
  const { user } = useAuth();
  const [conversations, setConversations] = useState([]);
  const [activeChat, setActiveChat] = useState(null);
  const [messages, setMessages] = useState([]);
  const [newMessage, setNewMessage] = useState('');
  const [socket, setSocket] = useState(null);
  const [loading, setLoading] = useState(true);
  const scrollRef = useRef();

  const location = useLocation();
  const queryUserId = new URLSearchParams(location.search).get('user');

  useEffect(() => {
    fetchConversations(queryUserId);
    const socketUrl = import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000';
    const newSocket = io(socketUrl);
    setSocket(newSocket);
    newSocket.emit('join-notifications', user._id);

    newSocket.on('new-private-message', (msg) => {
      setMessages(prev => [...prev, msg]);
      fetchConversations();
    });

    return () => newSocket.disconnect();
  }, [user, queryUserId]);

  useEffect(() => {
    if (activeChat) {
      fetchMessages(activeChat._id);
    }
  }, [activeChat]);

  useEffect(() => {
    scrollRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const fetchConversations = async (targetUserId) => {
    try {
      const { data } = await api.get('/chat/conversations');
      let updatedConversations = data;

      // If we are coming from Explore with a target user, and they aren't in the list
      if (targetUserId && !data.find(c => c._id === targetUserId)) {
        try {
          const { data: userData } = await api.get(`/users/${targetUserId}`);
          updatedConversations = [{ ...userData, lastMessage: null }, ...data];
        } catch (e) {
          console.error('Could not fetch target user info', e);
        }
      }

      setConversations(updatedConversations);
      
      if (targetUserId) {
        const target = updatedConversations.find(c => c._id === targetUserId);
        if (target) setActiveChat(target);
      } else if (!activeChat && updatedConversations.length > 0) {
        // Option: setActiveChat(updatedConversations[0]);
      }

      setLoading(false);
    } catch (err) { console.error(err); }
  };

  const fetchMessages = async (recipientId) => {
    try {
      const { data } = await api.get(`/chat/${recipientId}`);
      setMessages(data);
    } catch (err) { console.error(err); }
  };

  const handleSend = (e) => {
    e.preventDefault();
    if (!newMessage.trim() || !activeChat) return;

    socket.emit('send-private-message', {
      recipientId: activeChat._id,
      senderId: user._id,
      message: newMessage
    });
    setNewMessage('');
  };

  if (loading) return <div className="spinner" />;

  return (
    <div className="page chat-page">
      <div className="container chat-container card">
        <aside className="chat-sidebar">
          <div className="chat-sidebar-header">
            <div className="flex-between align-center">
              <h3 className="mb-0">Messages</h3>
              <Link to="/dashboard" className="text-accent text-xs">Back 🏠</Link>
            </div>
          </div>
          <div className="conversation-list">
            {conversations.map(c => (
              <div 
                key={c._id} 
                className={`conversation-item ${activeChat?._id === c._id ? 'active' : ''}`}
                onClick={() => setActiveChat(c)}
              >
                <div className="avatar avatar-sm">{c.name[0]}</div>
                <div className="flex-1">
                  <div className="font-bold">{c.name}</div>
                  <div className="text-xs text-muted truncate">{c.lastMessage?.message || 'Start chatting...'}</div>
                </div>
              </div>
            ))}
          </div>
        </aside>

        <main className="chat-main">
          {activeChat ? (
            <>
              <header className="chat-header">
                <div className="avatar avatar-sm">{activeChat.name[0]}</div>
                <h4>{activeChat.name}</h4>
              </header>
              <div className="message-list">
                {messages.map((m, i) => (
                  <div key={i} className={`message-wrap ${m.sender === user._id || m.sender._id === user._id ? 'sent' : 'received'}`}>
                    <div className="message-bubble">
                      {m.message}
                      <div className="message-time">{new Date(m.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</div>
                    </div>
                  </div>
                ))}
                <div ref={scrollRef} />
              </div>
              <form className="chat-input-area" onSubmit={handleSend}>
                <input 
                  className="form-control" 
                  value={newMessage} 
                  onChange={e => setNewMessage(e.target.value)} 
                  placeholder="Type a message..."
                />
                <button className="btn btn-primary" type="submit">Send</button>
              </form>
            </>
          ) : (
            <div className="empty-chat">
               <div className="icon">💬</div>
               <p>Select a contact to start messaging</p>
            </div>
          )}
        </main>
      </div>
    </div>
  );
}
