import { useState, useEffect, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import io from 'socket.io-client';
import { useAuth } from '../context/AuthContext';
import api from '../api/axios';
import FeedbackModal from '../components/FeedbackModal';
import './LiveSession.css';

export default function LiveSession() {
  const { roomId } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState('');
  const [session, setSession] = useState(null);
  const [activeUsers, setActiveUsers] = useState([]);
  const [activeTab, setActiveTab] = useState('chat');
  const [materials, setMaterials] = useState([]);
  const [showFeedbackModal, setShowFeedbackModal] = useState(false);
  const socketRef = useRef();
  const jitsiContainerRef = useRef();
  const jitsiApiRef = useRef();
  const sessionRef = useRef(null);

  useEffect(() => {
    fetchSession();
    
    // Connect to socket
    const socketUrl = import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000';
    socketRef.current = io(socketUrl);
    
    socketRef.current.emit('join-session', {
      sessionId: roomId,
      userId: user._id,
      userName: user.name
    });

    socketRef.current.on('new-message', (msg) => {
      setMessages(prev => [...prev, msg]);
      
      // Auto-end session if "completed" is typed
      if (msg.message?.toLowerCase().includes('completed')) {
        const currentSession = sessionRef.current;
        if (currentSession && currentSession.status === 'live') {
          // Trigger the ending flow (backend handles authorization)
          handleEndSessionSilent();
        }
      }
    });

    socketRef.current.on('existing-users', (users) => {
      setActiveUsers(users);
    });

    socketRef.current.on('user-joined', (user) => {
      setActiveUsers(prev => [...prev, user]);
    });

    socketRef.current.on('user-left', ({ socketId }) => {
      setActiveUsers(prev => prev.filter(u => u.socketId !== socketId));
    });

    socketRef.current.on('session-ended', ({ title }) => {
      // If we are not the mentor, we should show feedback modal and maybe disable Jitsi
      const currentSession = sessionRef.current;
      if (currentSession && (currentSession.mentor?._id || currentSession.mentor) !== user._id) {
        setShowFeedbackModal(true);
        if (jitsiApiRef.current) jitsiApiRef.current.dispose();
      }
    });

    socketRef.current.on('session-started', () => {
      fetchSession();
    });

    // Load Jitsi script
    const script = document.createElement('script');
    script.src = 'https://meet.jit.si/external_api.js';
    script.async = true;
    script.onload = initJitsi;
    document.body.appendChild(script);

    return () => {
      if (jitsiApiRef.current) jitsiApiRef.current.dispose();
      socketRef.current.emit('leave-session', { sessionId: roomId });
      socketRef.current.disconnect();
      document.body.removeChild(script);
    };
  }, [roomId]);

  const initJitsi = () => {
    const domain = 'meet.jit.si';
    const options = {
      roomName: `SkillBarter_${roomId}`,
      width: '100%',
      height: '100%',
      parentNode: jitsiContainerRef.current,
      userInfo: {
        displayName: user.name,
      },
      configOverwrite: {
        disableDeepLinking: true,
        startWithAudioMuted: true,
        startWithVideoMuted: false,
      },
      interfaceConfigOverwrite: {
        TOOLBAR_BUTTONS: [
          'microphone', 'camera', 'desktop', 'fullscreen',
          'fmf', 'raisehand', 'videoquality', 'filmstrip',
          'tileview', 'mute-everyone', 'security'
        ],
      }
    };
    jitsiApiRef.current = new window.JitsiMeetExternalAPI(domain, options);
  };

  const fetchSession = async () => {
    try {
      const res = await api.get(`/sessions/my`);
      const found = [...res.data.asMentor, ...res.data.asParticipant].find(s => s.roomId === roomId);
      setSession(found);
      sessionRef.current = found;
      
      if (found) {
        const msgRes = await api.get(`/chat/${found._id}`);
        setMessages(msgRes.data);
        
        const matRes = await api.get(`/materials?sessionId=${found._id}`);
        setMaterials(matRes.data);
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleSendMessage = (e) => {
    e.preventDefault();
    if (!input.trim()) return;
    socketRef.current.emit('send-message', {
      sessionId: roomId,
      userId: user._id,
      message: input
    });
    setInput('');
  };

  const handleFileUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    const formData = new FormData();
    formData.append('file', file);
    formData.append('title', file.name);
    formData.append('sessionId', session._id);

    try {
      await api.post('/materials/upload', formData);
      fetchSession(); // Refresh materials
    } catch (err) {
      alert('Upload failed');
    }
  };

  const handleEndSession = async () => {
    if (window.confirm('Are you sure you want to end this session?')) {
      await handleEndSessionSilent();
    }
  };

  const handleEndSessionSilent = async () => {
    try {
      if (sessionRef.current?.status === 'ended') return;
      await api.put(`/sessions/${sessionRef.current._id}/end`);
      setShowFeedbackModal(true);
    } catch (err) {
      console.error('Failed to end session:', err);
      alert(err.response?.data?.message || 'Failed to end session');
    }
  };

  return (
    <div className="live-page">
      <div className="live-main">
        <div id="jitsi-container" ref={jitsiContainerRef}></div>
        <div className="live-controls-info card">
            <div className="flex-between align-center">
              <div>
                <div className="flex align-center gap-2 mb-1">
                  <h2 className="text-md mb-0">{session?.title}</h2>
                  <span className={`badge ${session?.status === 'live' ? 'badge-green' : session?.status === 'ended' ? 'badge-red' : 'badge-yellow'}`}>
                    {session?.status?.toUpperCase()}
                  </span>
                </div>
                <div className="flex gap-2 flex-wrap">
                   <span className="badge badge-purple">👤 {session?.mentor?.name}</span>
                   <span className="badge badge-gray">🕒 {session?.scheduledAt ? new Date(session.scheduledAt).toLocaleString() : ''}</span>
                   <span className="badge badge-gray">⏳ {session?.duration} min</span>
                   <span className="badge badge-gray font-mono">🔑 {roomId}</span>
                </div>
              </div>
              
              <div className="flex gap-2">
                {/* Mentor Controls */}
                {(session?.mentor?._id || session?.mentor) === user._id ? (
                  <>
                    {session?.status === 'scheduled' && (
                      <button 
                        className="btn btn-primary btn-sm" 
                        onClick={async () => {
                          try {
                            await api.put(`/sessions/${session._id}/start`);
                            fetchSession();
                          } catch (err) {
                            alert('Failed to start session');
                          }
                        }}
                      >
                        🚀 Start Live Session
                      </button>
                    )}
                    {session?.status !== 'ended' && !showFeedbackModal && (
                      <button 
                        className="btn btn-error btn-sm" 
                        onClick={handleEndSession}
                      >
                        🛑 End Session
                      </button>
                    )}
                  </>
                ) : (
                  /* Participant Controls */
                  <>
                    {session?.status === 'live' && (
                      <button className="btn btn-secondary btn-sm" onClick={() => setShowFeedbackModal(true)}>
                        🚪 Leave Session
                      </button>
                    )}
                  </>
                )}
              </div>
            </div>
        </div>

        {showFeedbackModal && (
          <FeedbackModal 
            session={session} 
            onClose={() => navigate('/sessions')} 
            onSubmitted={() => {
              alert('Feedback submitted!');
              navigate('/sessions');
            }} 
          />
        )}
      </div>

      <div className="live-sidebar">
        <div className="sidebar-tabs">
            <button className={`sidebar-tab ${activeTab === 'chat' ? 'active' : ''}`} onClick={() => setActiveTab('chat')}>💬 Chat</button>
            <button className={`sidebar-tab ${activeTab === 'materials' ? 'active' : ''}`} onClick={() => setActiveTab('materials')}>📚 Notes</button>
        </div>
        
        {activeTab === 'chat' && session?.status === 'live' && (
          <div className="chat-actions p-3 border-b border-light" style={{ background: 'rgba(255, 60, 60, 0.05)' }}>
            <button className="btn btn-error btn-block btn-sm font-bold" onClick={handleEndSession}>
              🛑 End & Settle Session
            </button>
            <p className="text-xs text-muted text-center mt-1">This will formally close the barter exchange.</p>
          </div>
        )}
        
        <div className="tab-content">
            {activeTab === 'chat' ? (
                <>
                    <div className="chat-messages">
                        {messages.map((m, i) => (
                            <div key={i} className={`chat-bubble ${m.sender?._id === user._id ? 'own' : ''}`}>
                                <div className="chat-sender">{m.sender?.name}</div>
                                <div className="chat-text">{m.message}</div>
                            </div>
                        ))}
                    </div>
                    <form className="chat-input" onSubmit={handleSendMessage}>
                        <input className="form-control" placeholder="Type a message..." value={input} onChange={(e) => setInput(e.target.value)} />
                        <button className="btn btn-primary" type="submit">Send</button>
                    </form>
                </>
            ) : (
                <>
                    <div className="materials-list">
                        {materials.map((m) => (
                            <div key={m._id} className="material-item">
                                <div className="material-icon">{m.type === 'pdf' ? '📜' : '📄'}</div>
                                <div className="material-info">
                                    <div className="material-title">{m.title}</div>
                                    <div className="material-meta">{(m.fileSize / 1024).toFixed(1)} KB • {m.uploader?.name}</div>
                                </div>
                                <a href={`${import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000'}/uploads/${m.filePath.split('/').pop()}`} target="_blank" rel="noopener noreferrer">
                                    <button className="btn btn-secondary btn-sm">View</button>
                                </a>
                            </div>
                        ))}
                        {materials.length === 0 && <p className="text-center text-muted p-4">No materials uploaded yet.</p>}
                    </div>
                    <div className="upload-section">
                        <label className="upload-btn">
                            📁 Upload Notes/File
                            <input type="file" hidden onChange={handleFileUpload} />
                        </label>
                    </div>
                </>
            )}
        </div>
      </div>
    </div>
  );
}
