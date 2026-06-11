const Feedback = require('../models/Feedback');
const User = require('../models/User');
const LiveSession = require('../models/LiveSession');

// @route POST /api/feedback
const postFeedback = async (req, res) => {
  try {
    const { to, session, rating, comment, type } = req.body;
    const ExchangeRequest = require('../models/ExchangeRequest');

    let authorized = false;

    if (type === 'exchange') {
      // Validate against barter exchange
      const exchange = await ExchangeRequest.findById(session);
      if (!exchange) return res.status(404).json({ message: 'Exchange not found' });

      const isMentor = exchange.mentor.toString() === req.user._id.toString();
      const isRequester = exchange.requester.toString() === req.user._id.toString();
      authorized = isMentor || isRequester;
    } else {
      // Validate against live session
      const liveSession = await LiveSession.findById(session);
      if (!liveSession) return res.status(404).json({ message: 'Session not found' });

      const isMentor = liveSession.mentor.toString() === req.user._id.toString();
      const isParticipant = liveSession.participants.some(p => p.toString() === req.user._id.toString());
      authorized = isMentor || isParticipant;
    }

    if (!authorized) {
      return res.status(403).json({ message: 'You were not part of this session or barter' });
    }

    const feedback = await Feedback.create({
      from: req.user._id,
      to,
      session,
      rating,
      comment
    });

    // Update recipient's average rating
    const allFeedback = await Feedback.find({ to });
    const totalRating = allFeedback.reduce((acc, f) => acc + f.rating, 0);
    const avgRating = allFeedback.length > 0 ? totalRating / allFeedback.length : rating;
    
    await User.findByIdAndUpdate(to, {
      averageRating: avgRating || 0,
      totalRatings: allFeedback.length
    });

    const { sendNotification } = require('../utils/notificationHelper');
    await sendNotification(to, {
      title: 'New Feedback Received ⭐',
      message: `${req.user.name} left you a ${rating}-star review.`,
      type: 'success',
      relatedId: session,
      relatedModel: type === 'exchange' ? 'ExchangeRequest' : 'LiveSession'
    });

    res.status(201).json(feedback);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// @route GET /api/feedback/user/:userId
const getUserFeedback = async (req, res) => {
  try {
    const feedback = await Feedback.find({ to: req.params.userId })
      .populate('from', 'name avatar')
      .sort('-createdAt');
    res.json(feedback);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// @route GET /api/feedback/all (Admin only)
const getAllFeedback = async (req, res) => {
  try {
    const feedback = await Feedback.find()
      .populate('from', 'name avatar')
      .populate('to', 'name avatar')
      .populate('session', 'title')
      .sort('-createdAt');
    res.json(feedback);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// @route GET /api/feedback/pending
const getPendingFeedback = async (req, res) => {
  try {
    const userId = req.user._id;
    
    // 1. Find all ended sessions where user was mentor or participant
    const endedSessions = await LiveSession.find({
      status: 'ended',
      $or: [
        { mentor: userId },
        { participants: userId }
      ]
    }).populate('mentor', 'name avatar').populate('participants', 'name avatar');

    // NEW: Find all completed exchange requests where user was requester or mentor
    const completedExchanges = await ExchangeRequest.find({
      status: 'completed',
      $or: [
        { requester: userId },
        { mentor: userId }
      ]
    }).populate('requester', 'name avatar').populate('mentor', 'name avatar').populate('skill');

    // 2. Find feedback already given by this user
    const givenFeedback = await Feedback.find({ from: userId });
    const sessionIdsWithFeedback = givenFeedback.map(f => f.session?.toString());
    // Also track relatedId if feedback relates to exchange (feedback model might need adjustment)
    // For now, let's assume session is the main link. If it's a barter, we can use a dummy session or link it.
    
    // 3. Filter sessions
    const pendingSessions = endedSessions.filter(s => !sessionIdsWithFeedback.includes(s._id.toString()));

    // 4. Map exchanges to a common format for UI
    const pendingExchanges = completedExchanges.filter(e => {
        // Find if feedback exists for this exchange's mentor/requester in the context of this barter
        // (This is a simplified check: has user given feedback for this session ID? 
        //  We'll need to make sure feedback model supports exchange too)
        return !sessionIdsWithFeedback.includes(e._id.toString());
    }).map(e => ({
        _id: e._id,
        title: `Barter: ${e.skill.name}`,
        mentor: e.mentor,
        participants: [e.requester],
        type: 'exchange'
    }));

    res.json([...pendingSessions, ...pendingExchanges]);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

module.exports = { postFeedback, getUserFeedback, getAllFeedback, getPendingFeedback };
