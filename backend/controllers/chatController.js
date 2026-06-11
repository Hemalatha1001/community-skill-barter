const ChatMessage = require('../models/ChatMessage');
const User = require('../models/User');
const mongoose = require('mongoose');

// @route GET /api/chat/conversations
const getConversations = async (req, res) => {
  try {
    // Find all users you've sent/received messages to/from
    const messages = await ChatMessage.find({
      $or: [{ sender: req.user._id }, { recipient: req.user._id }]
    }).sort('-createdAt');

    const userIds = new Set();
    messages.forEach(m => {
      if (m.sender.toString() !== req.user._id.toString()) userIds.add(m.sender.toString());
      if (m.recipient && m.recipient.toString() !== req.user._id.toString()) userIds.add(m.recipient.toString());
    });

    const users = await User.find({ _id: { $in: Array.from(userIds) } }).select('name avatar');
    
    // Attach last message
    const results = users.map(u => {
      const lastMsg = messages.find(m => 
        (m.sender.toString() === u._id.toString() || m.recipient?.toString() === u._id.toString())
      );
      return { ...u.toObject(), lastMessage: lastMsg };
    });

    res.json(results);
  } catch (err) { res.status(500).json({ message: err.message }); }
};

// @route GET /api/chat/:recipientId
const getMessages = async (req, res) => {
  try {
    const messages = await ChatMessage.find({
      $or: [
        { sender: req.user._id, recipient: req.params.recipientId },
        { sender: req.params.recipientId, recipient: req.user._id },
        { session: req.params.recipientId } // Also check if it's a session ID
      ]
    }).sort('createdAt').populate('sender', 'name avatar');
    res.json(messages);
  } catch (err) { res.status(500).json({ message: err.message }); }
};

module.exports = { getConversations, getMessages };
