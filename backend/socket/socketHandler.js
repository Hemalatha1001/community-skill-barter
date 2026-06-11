const ChatMessage = require('../models/ChatMessage');

const socketHandler = (io) => {
  // Track rooms and user connections
  const rooms = {};

  io.on('connection', (socket) => {
    console.log(`Socket connected: ${socket.id}`);

    // Join a private room for personal notifications
    socket.on('join-notifications', (userId) => {
      socket.join(`user-${userId}`);
      console.log(`User ${userId} joined notification room`);
    });

    // ---- Session Chat ----
    socket.on('join-session', ({ sessionId, userId, userName }) => {
      socket.join(sessionId);
      socket.sessionId = sessionId;
      socket.userId = userId;
      socket.userName = userName;

      if (!rooms[sessionId]) rooms[sessionId] = {};
      rooms[sessionId][socket.id] = { userId, userName };

      // Notify room of new user
      socket.to(sessionId).emit('user-joined', { userId, userName, socketId: socket.id });

      // Send existing users list to the newly joined user (for WebRTC signaling)
      const existingUsers = Object.entries(rooms[sessionId])
        .filter(([id]) => id !== socket.id)
        .map(([id, user]) => ({ socketId: id, ...user }));
      socket.emit('existing-users', existingUsers);
    });

    socket.on('leave-session', ({ sessionId }) => {
      socket.leave(sessionId);
      if (rooms[sessionId]) {
        delete rooms[sessionId][socket.id];
        if (Object.keys(rooms[sessionId]).length === 0) delete rooms[sessionId];
      }
      socket.to(sessionId).emit('user-left', { socketId: socket.id, userId: socket.userId });
    });

    // ---- Real-time Chat ----
    socket.on('send-message', async ({ sessionId, userId, message }) => {
      try {
        const savedMsg = await ChatMessage.create({
          session: sessionId,
          sender: userId,
          message,
        });
        await savedMsg.populate('sender', 'name avatar');
        io.to(sessionId).emit('new-message', savedMsg);
      } catch (err) {
        socket.emit('error', { message: 'Message not sent' });
      }
    });

    // ---- WebRTC Signaling ----
    socket.on('webrtc-offer', ({ targetSocketId, offer, fromSocketId }) => {
      io.to(targetSocketId).emit('webrtc-offer', { offer, fromSocketId });
    });

    socket.on('webrtc-answer', ({ targetSocketId, answer, fromSocketId }) => {
      io.to(targetSocketId).emit('webrtc-answer', { answer, fromSocketId });
    });

    socket.on('webrtc-ice-candidate', ({ targetSocketId, candidate }) => {
      io.to(targetSocketId).emit('webrtc-ice-candidate', { candidate, fromSocketId: socket.id });
    });

    // ---- Private Direct Messaging ----
    socket.on('send-private-message', async ({ recipientId, senderId, message }) => {
      try {
        const savedMsg = await ChatMessage.create({
          recipient: recipientId,
          sender: senderId,
          message,
        });
        await savedMsg.populate('sender', 'name avatar');
        // Send to recipient room
        io.to(`user-${recipientId}`).emit('new-private-message', savedMsg);
        // Also send back to sender for syncing across multiple tabs
        io.to(`user-${senderId}`).emit('new-private-message', savedMsg);

        // Send a generic notification too
        const { sendNotification } = require('../utils/notificationHelper');
        await sendNotification(recipientId, {
          title: 'New Message',
          message: `${savedMsg.sender.name}: ${message.substring(0, 50)}${message.length > 50 ? '...' : ''}`,
          type: 'info',
          relatedId: senderId,
          relatedModel: 'User'
        });
      } catch (err) {
        socket.emit('error', { message: 'DM failed' });
      }
    });

    // ---- Disconnect ----
    socket.on('disconnect', () => {
      if (socket.sessionId && rooms[socket.sessionId]) {
        delete rooms[socket.sessionId][socket.id];
        io.to(socket.sessionId).emit('user-left', { socketId: socket.id, userId: socket.userId });
      }
      console.log(`Socket disconnected: ${socket.id}`);
    });
  });
};

module.exports = socketHandler;
