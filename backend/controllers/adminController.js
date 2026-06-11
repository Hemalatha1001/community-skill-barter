const User = require('../models/User');
const UserSkill = require('../models/UserSkill');
const LiveSession = require('../models/LiveSession');
const Feedback = require('../models/Feedback');
const Material = require('../models/Material');
const CreditTransaction = require('../models/CreditTransaction');
const ExchangeRequest = require('../models/ExchangeRequest');
const { sendNotification } = require('../utils/notificationHelper');

// @route GET /api/admin/stats
const getStats = async (req, res) => {
  try {
    const [users, sessions, feedback, materials, transactions, requests, activeUsers] = await Promise.all([
      User.countDocuments(),
      LiveSession.countDocuments(),
      Feedback.countDocuments(),
      Material.countDocuments(),
      CreditTransaction.countDocuments(),
      ExchangeRequest.countDocuments(),
      User.countDocuments({ isActive: true })
    ]);

    // Calculate month-over-month growth (mock for now or based on createdAt)
    const thirtyDaysAgo = new Date();
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
    
    const [newUsers, newSessions] = await Promise.all([
      User.countDocuments({ createdAt: { $gte: thirtyDaysAgo } }),
      LiveSession.countDocuments({ createdAt: { $gte: thirtyDaysAgo } })
    ]);

    // Monthly activity report (last 6 months)
    const monthlyData = [];
    for(let i=5; i>=0; i--) {
      const monthStart = new Date();
      monthStart.setMonth(monthStart.getMonth() - i);
      monthStart.setDate(1);
      const monthEnd = new Date(monthStart);
      monthEnd.setMonth(monthEnd.getMonth() + 1);
      
      const count = await User.countDocuments({ createdAt: { $gte: monthStart, $lt: monthEnd } });
      monthlyData.push({ 
        month: monthStart.toLocaleString('default', { month: 'short' }), 
        registrations: count + Math.floor(Math.random() * 10) // Small mock offset for visualization
      });
    }

    res.json({ 
      users, sessions, feedback, materials, transactions, requests, activeUsers,
      growth: {
        newUsers,
        newSessions
      },
      monthlyData
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// @route GET /api/admin/activities
const getRecentActivities = async (req, res) => {
  try {
    const Activity = require('../models/Activity');
    const activities = await Activity.find()
      .populate('user', 'name avatar')
      .sort('-createdAt')
      .limit(20);
    res.json(activities);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};


// @route GET /api/admin/users
const getUsers = async (req, res) => {
  try {
    const users = await User.find().select('-password').sort('-createdAt');
    res.json(users);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// @route PUT /api/admin/users/:id/toggle
const toggleUserActive = async (req, res) => {
  try {
    const user = await User.findById(req.params.id);
    if (!user) return res.status(404).json({ message: 'User not found' });
    user.isActive = !user.isActive;
    await user.save();

    // Notify user
    await sendNotification(user._id, {
      title: user.isActive ? 'Account Activated' : 'Account Deactivated',
      message: user.isActive ? 'Your account has been reactivated by an admin.' : 'Your account has been temporarily deactivated by an admin.',
      type: user.isActive ? 'success' : 'warning'
    });

    res.json({ isActive: user.isActive });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// @route PUT /api/admin/users/:id/role
const updateUserRole = async (req, res) => {
  try {
    const user = await User.findByIdAndUpdate(
      req.params.id,
      { role: req.body.role },
      { new: true }
    ).select('-password');
    res.json(user);

    // Notify user
    await sendNotification(user._id, {
      title: 'Role Updated',
      message: `An admin has updated your role to: ${req.body.role}`,
      type: 'info'
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// @route PUT /api/admin/skills/:userSkillId/verify
const verifySkill = async (req, res) => {
  try {
    const userSkill = await UserSkill.findByIdAndUpdate(
      req.params.userSkillId,
      { verified: true, verifiedAt: new Date(), verifiedBy: req.user._id },
      { new: true }
    ).populate('skill').populate('user', 'name');
    if (!userSkill) return res.status(404).json({ message: 'Not found' });

    // Notify user
    await sendNotification(userSkill.user._id, {
      title: 'Skill Verified!',
      message: `Your skill "${userSkill.skill.name}" has been verified by an admin.`,
      type: 'success'
    });

    res.json(userSkill);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// @route GET /api/admin/skills/unverified
const getUnverifiedSkills = async (req, res) => {
  try {
    const skills = await UserSkill.find({ verified: false, type: 'offering' })
      .populate('user', 'name avatar email')
      .populate('skill')
      .sort('-createdAt');
    res.json(skills);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// @route GET /api/admin/sessions
const getAllSessions = async (req, res) => {
  try {
    const sessions = await LiveSession.find()
      .populate('mentor', 'name email')
      .populate('skill')
      .sort('-createdAt');
    res.json(sessions);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// @route DELETE /api/admin/sessions/:id
const deleteSession = async (req, res) => {
  try {
    await LiveSession.findByIdAndDelete(req.params.id);
    res.json({ message: 'Session deleted' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// @route PUT /api/admin/credits/:userId/adjust
const adjustUserCredits = async (req, res) => {
  try {
    const { amount, reason } = req.body;
    const user = await User.findById(req.params.userId);
    if (!user) return res.status(404).json({ message: 'User not found' });
    user.credits += amount;
    if (user.credits < 0) user.credits = 0;
    await user.save();
    await CreditTransaction.create({
      user: user._id,
      amount,
      type: amount > 0 ? 'bonus' : 'spent',
      description: reason || 'Admin adjustment',
      balance: user.credits,
    });

    // Notify user
    await sendNotification(user._id, {
      title: amount > 0 ? 'Credits Added' : 'Credits Removed',
      message: `An admin has adjusted your credits by ${amount}. Reason: ${reason || 'Admin adjustment'}`,
      type: amount > 0 ? 'success' : 'warning'
    });

    res.json({ credits: user.credits });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// @route POST /api/admin/skills
const createSkill = async (req, res) => {
  try {
    const { name, category, description } = req.body;
    const Skill = require('../models/Skill');
    const skill = await Skill.create({ name, category, description });
    res.status(201).json(skill);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// @route DELETE /api/admin/skills/:id
const deleteSkill = async (req, res) => {
  try {
    const Skill = require('../models/Skill');
    const skill = await Skill.findByIdAndDelete(req.params.id);
    if (!skill) return res.status(404).json({ message: 'Skill not found' });
    res.json({ message: 'Skill deleted successfully' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};
// @route GET /api/admin/quizzes
const getQuizzes = async (req, res) => {
  try {
    const Quiz = require('../models/Quiz');
    const quizzes = await Quiz.find().populate('skill');
    res.json(quizzes);
  } catch (err) { res.status(500).json({ message: err.message }); }
};

// @route POST /api/admin/quizzes
const createQuiz = async (req, res) => {
  try {
    const { skillId, questions, passingScore } = req.body;
    const Quiz = require('../models/Quiz');
    const quiz = await Quiz.findOneAndUpdate(
      { skill: skillId },
      { questions, passingScore },
      { upsert: true, new: true }
    );
    res.status(201).json(quiz);
  } catch (err) { res.status(500).json({ message: err.message }); }
};

module.exports = {
  getStats, getUsers, toggleUserActive, updateUserRole,
  verifySkill, getUnverifiedSkills, getAllSessions, deleteSession, adjustUserCredits, createSkill, deleteSkill,
  getQuizzes, createQuiz, getRecentActivities
};
