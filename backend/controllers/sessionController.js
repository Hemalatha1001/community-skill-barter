const LiveSession = require('../models/LiveSession');
const User = require('../models/User');
const CreditTransaction = require('../models/CreditTransaction');
const ExchangeRequest = require('../models/ExchangeRequest');
const { sendNotification } = require('../utils/notificationHelper');

// @route GET /api/sessions
const getSessions = async (req, res) => {
  try {
    const { status, skillId } = req.query;
    let query = { isPublic: true };
    if (status) query.status = status;
    if (skillId) query.skill = skillId;
    const sessions = await LiveSession.find(query)
      .populate('mentor', 'name avatar averageRating')
      .populate('skill')
      .sort('-scheduledAt');
    res.json(sessions);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// @route GET /api/sessions/:id
const getSessionById = async (req, res) => {
  try {
    const session = await LiveSession.findById(req.params.id)
      .populate('mentor', 'name avatar averageRating bio')
      .populate('skill')
      .populate('participants', 'name avatar')
      .populate({ path: 'materials' });
    if (!session) return res.status(404).json({ message: 'Session not found' });
    res.json(session);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// @route POST /api/sessions
const createSession = async (req, res) => {
  try {
    const { title, description, skillId, scheduledAt, duration, maxParticipants, creditsPerParticipant, isPublic } = req.body;
    const roomId = require('crypto').randomBytes(8).toString('hex');
    const session = await LiveSession.create({
      title,
      description,
      mentor: req.user._id,
      skill: skillId,
      scheduledAt,
      duration,
      maxParticipants,
      creditsPerParticipant: creditsPerParticipant || 10,
      isPublic: isPublic !== undefined ? isPublic : true,
      roomId,
    });
    await session.populate(['mentor', 'skill']);
    res.status(201).json(session);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// @route POST /api/sessions/:id/join
const joinSession = async (req, res) => {
  try {
    const session = await LiveSession.findById(req.params.id);
    if (!session) return res.status(404).json({ message: 'Session not found' });
    if (session.status === 'ended') return res.status(400).json({ message: 'Session already ended' });
    if (session.participants.includes(req.user._id))
      return res.status(400).json({ message: 'Already joined' });
    if (session.participants.length >= session.maxParticipants)
      return res.status(400).json({ message: 'Session is full' });
    if (session.mentor.toString() === req.user._id.toString())
      return res.status(400).json({ message: 'You are the mentor' });

    // Deduct credits
    const user = await User.findById(req.user._id);
    if (user.credits < session.creditsPerParticipant)
      return res.status(400).json({ message: 'Insufficient credits' });

    user.credits -= session.creditsPerParticipant;
    await user.save();

    await CreditTransaction.create({
      user: req.user._id,
      amount: -session.creditsPerParticipant,
      type: 'spent',
      description: `Joined session: ${session.title}`,
      session: session._id,
      relatedUser: session.mentor,
      balance: user.credits,
    });

    // Award credits to mentor
    const mentor = await User.findById(session.mentor);
    mentor.credits += session.creditsPerParticipant;
    await mentor.save();

    await CreditTransaction.create({
      user: session.mentor,
      amount: session.creditsPerParticipant,
      type: 'earned',
      description: `Learner joined your session: ${session.title}`,
      session: session._id,
      relatedUser: req.user._id,
      balance: mentor.credits,
    });

    session.participants.push(req.user._id);
    await session.save();
    await session.populate(['mentor', 'skill']);

    // Notify mentor
    await sendNotification(session.mentor, {
      title: 'New Participant Joined',
      message: `${req.user.name} joined your session: ${session.title}`,
      type: 'info',
      relatedId: session._id,
      relatedModel: 'LiveSession'
    });

    res.json({ message: 'Joined session', session, roomId: session.roomId, creditsDeducted: session.creditsPerParticipant });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// @route PUT /api/sessions/:id/start
const startSession = async (req, res) => {
  try {
    const session = await LiveSession.findById(req.params.id);
    if (!session) return res.status(404).json({ message: 'Session not found' });
    const isMentor = session.mentor.toString() === req.user._id.toString();
    const isParticipant = session.participants.some(p => p.toString() === req.user._id.toString());
    
    if (!isMentor && !isParticipant)
      return res.status(403).json({ message: 'Only mentor or participants can start' });
    session.status = 'live';
    await session.save();

    // Emit socket event to notify participants session is live
    const io = req.app.get('io');
    if (io) {
      io.to(session.roomId).emit('session-started', { sessionId: session._id, title: session.title });
    }

    res.json(session);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// @route PUT /api/sessions/:id/end
const endSession = async (req, res) => {
  try {
    const session = await LiveSession.findById(req.params.id);
    if (!session) return res.status(404).json({ message: 'Session not found' });
    const isMentor = session.mentor.toString() === req.user._id.toString();
    const isParticipant = session.participants.some(p => p.toString() === req.user._id.toString());
    
    if (!isMentor && !isParticipant)
      return res.status(403).json({ message: 'Only mentor or participants can end' });
    console.log('Ending session:', session._id);
    session.status = 'ended';
    await session.save();

    // 1. Update the associated ExchangeRequest if it exists
    if (session.exchangeRequest) {
      console.log('Updating ExchangeRequest:', session.exchangeRequest);
      await ExchangeRequest.findByIdAndUpdate(session.exchangeRequest, { status: 'completed' });
    }

    // 2. Emit socket event
    const io = req.app.get('io');
    console.log('IO instance from app:', !!io);
    if (io) {
      io.to(session.roomId).emit('session-ended', { sessionId: session._id, title: session.title });
    }

    // 3. Send notifications to learners
    for (const participantId of session.participants) {
      await sendNotification(participantId, {
        title: 'Session Completed',
        message: `The session "${session.title}" has ended. Please share your feedback!`,
        type: 'success',
        link: `/live/${session.roomId}` // Link to provide feedback
      });
    }

    res.json(session);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// @route GET /api/sessions/my
const getMySessions = async (req, res) => {
  try {
    const asMentor = await LiveSession.find({ mentor: req.user._id })
      .populate('mentor', 'name avatar').populate('skill').populate('participants', 'name avatar').sort('-scheduledAt');
    const asParticipant = await LiveSession.find({ participants: req.user._id })
      .populate('mentor', 'name avatar').populate('skill').sort('-scheduledAt');
    res.json({ asMentor, asParticipant });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

module.exports = { getSessions, getSessionById, createSession, joinSession, startSession, endSession, getMySessions };
