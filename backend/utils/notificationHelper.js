const Notification = require('../models/Notification');

/**
 * Send a notification to a specific user
 * @param {string} userId - Target user ID
 * @param {Object} data - Notification details { title, message, type, relatedId, relatedModel }
 */
const sendNotification = async (userId, { title, message, type = 'info', relatedId = null, relatedModel = null }) => {
  try {
    const notification = await Notification.create({
      user: userId,
      title,
      message,
      type,
      relatedId,
      relatedModel,
    });

    const { io } = require('../server');
    if (io) {
      io.to(`user-${userId}`).emit('new-notification', notification);
    }
    
    return notification;
  } catch (err) {
    console.error('Error sending notification:', err);
  }
};

module.exports = { sendNotification };
