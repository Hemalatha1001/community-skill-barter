const ExchangeRequest = require('../models/ExchangeRequest');
const LiveSession = require('../models/LiveSession');
const { v4: uuidv4 } = require('crypto');
const { sendNotification } = require('../utils/notificationHelper');

// @route POST /api/exchange
const createRequest = async (req, res) => {
  try {
    const { mentorId, skillId, userSkillId, message, proposedCredits, scheduledAt } = req.body;
    if (req.user._id.toString() === mentorId)
      return res.status(400).json({ message: 'Cannot request yourself' });

    const request = await ExchangeRequest.create({
      requester: req.user._id,
      mentor: mentorId,
      skill: skillId,
      userSkill: userSkillId,
      message,
      proposedCredits: proposedCredits || 10,
      scheduledAt,
    });
    await request.populate(['requester', 'mentor', 'skill']);

    // Notify mentor
    await sendNotification(mentorId, {
      title: 'New Barter Request',
      message: `${req.user.name} wants to learn ${request.skill.name} from you!`,
      type: 'info',
      relatedId: request._id,
      relatedModel: 'ExchangeRequest'
    });

    // Create initial chat message to start conversation
    const ChatMessage = require('../models/ChatMessage');
    await ChatMessage.create({
      recipient: mentorId,
      sender: req.user._id,
      message: message || `Hi! I'd like to barter for your ${request.skill.name} skill.`,
    });

    res.status(201).json(request);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// @route GET /api/exchange
const getMyRequests = async (req, res) => {
  try {
    const sent = await ExchangeRequest.find({ requester: req.user._id })
      .populate('mentor', 'name avatar averageRating')
      .populate('skill')
      .sort('-createdAt');
    const received = await ExchangeRequest.find({ mentor: req.user._id })
      .populate('requester', 'name avatar averageRating')
      .populate('skill')
      .sort('-createdAt');
    res.json({ sent, received });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// @route PUT /api/exchange/:id/accept
const acceptRequest = async (req, res) => {
  try {
    const request = await ExchangeRequest.findById(req.params.id);
    if (!request) return res.status(404).json({ message: 'Request not found' });
    if (request.mentor.toString() !== req.user._id.toString())
      return res.status(403).json({ message: 'Not authorized' });

    request.status = 'accepted';
    await request.save();

    // Auto-create a live session
    const roomId = require('crypto').randomBytes(8).toString('hex');
    const session = await LiveSession.create({
      title: `Skill Session`,
      mentor: req.user._id,
      skill: request.skill,
      exchangeRequest: request._id,
      participants: [request.requester],
      scheduledAt: request.scheduledAt || new Date(),
      roomId,
      creditsPerParticipant: request.proposedCredits,
    });
    request.session = session._id;
    await request.save();

    // Notify requester
    await sendNotification(request.requester, {
      title: 'Request Accepted!',
      message: `${req.user.name} accepted your request for ${session.title}.`,
      type: 'success',
      relatedId: session._id,
      relatedModel: 'LiveSession'
    });

    // Create a chat message for the session
    const ChatMessage = require('../models/ChatMessage');
    await ChatMessage.create({
      recipient: request.requester,
      sender: req.user._id,
      message: `I've accepted your barter request for ${request.skill.name}! You can join the session here: [Session Link](/live/${session.roomId})`,
    });

    res.json({ request, session });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// @route PUT /api/exchange/:id/reject
const rejectRequest = async (req, res) => {
  try {
    const request = await ExchangeRequest.findById(req.params.id);
    if (!request) return res.status(404).json({ message: 'Request not found' });
    if (request.mentor.toString() !== req.user._id.toString())
      return res.status(403).json({ message: 'Not authorized' });
    request.status = 'rejected';
    await request.save();

    // Notify requester
    await sendNotification(request.requester, {
      title: 'Request Declined',
      message: `${req.user.name} declined your barter request.`,
      type: 'warning',
    });

    res.json(request);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// @route PUT /api/exchange/:id/cancel
const cancelRequest = async (req, res) => {
  try {
    const request = await ExchangeRequest.findById(req.params.id);
    if (!request) return res.status(404).json({ message: 'Request not found' });
    if (request.requester.toString() !== req.user._id.toString())
      return res.status(403).json({ message: 'Not authorized' });
    request.status = 'cancelled';
    await request.save();
    res.json(request);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// @route PUT /api/exchange/:id/complete
const completeRequest = async (req, res) => {
  try {
    const request = await ExchangeRequest.findById(req.params.id);
    if (!request) return res.status(404).json({ message: 'Request not found' });
    if (request.mentor.toString() !== req.user._id.toString())
      return res.status(403).json({ message: 'Not authorized' });
    
    const User = require('../models/User');
    const requester = await User.findById(request.requester);
    const mentorUser = await User.findById(request.mentor);

    if (requester.credits < request.proposedCredits) {
      return res.status(400).json({ message: 'Requester has insufficient credits to complete this barter.' });
    }

    requester.credits -= request.proposedCredits;
    mentorUser.credits += request.proposedCredits;

    await requester.save();
    await mentorUser.save();
    
    request.status = 'completed';
    await request.save();

    // Notify requester
    await sendNotification(request.requester, {
      title: 'Barter Completed! ⚡',
      message: `${req.user.name} marked the barter for ${request.skill.name} as completed. ${request.proposedCredits} credits have been transferred.`,
      type: 'success',
      relatedId: request._id,
      relatedModel: 'ExchangeRequest'
    });

    res.json({ message: 'Barter completed and credits transferred', request });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

module.exports = { createRequest, getMyRequests, acceptRequest, rejectRequest, cancelRequest, completeRequest };
