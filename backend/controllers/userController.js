const User = require('../models/User');
const UserSkill = require('../models/UserSkill');
const Skill = require('../models/Skill');

// @route GET /api/users/profile
const getProfile = async (req, res) => {
  try {
    const user = await User.findById(req.user._id)
      .populate({ path: 'skillsOffered', populate: { path: 'skill' } })
      .populate({ path: 'skillsWanted', populate: { path: 'skill' } });
    res.json(user);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// @route PUT /api/users/profile
const updateProfile = async (req, res) => {
  try {
    const { name, bio, avatar, preferredLanguage } = req.body;
    const user = await User.findByIdAndUpdate(
      req.user._id,
      { name, bio, avatar, preferredLanguage },
      { new: true }
    ).select('-password');
    res.json(user);

    // Self-notification
    const { sendNotification } = require('../utils/notificationHelper');
    await sendNotification(req.user._id, {
      title: 'Profile Updated',
      message: 'Your profile changes have been saved successfully.',
      type: 'success'
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// @route GET /api/users/:id
const getUserById = async (req, res) => {
  try {
    const user = await User.findById(req.params.id)
      .select('-password -email')
      .populate({ path: 'skillsOffered', populate: { path: 'skill' } })
      .populate({ path: 'skillsWanted', populate: { path: 'skill' } });
    if (!user) return res.status(404).json({ message: 'User not found' });
    res.json(user);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// @route POST /api/users/skills
const addUserSkill = async (req, res) => {
  try {
    const { skillId, type, proficiencyLevel, description, creditsPerSession, proof } = req.body;
    const skill = await Skill.findById(skillId);
    if (!skill) return res.status(404).json({ message: 'Skill not found' });

    const existing = await UserSkill.findOne({ user: req.user._id, skill: skillId, type });
    if (existing) return res.status(400).json({ message: 'Skill already added' });

    const userSkill = await UserSkill.create({
      user: req.user._id,
      skill: skillId,
      type,
      proficiencyLevel: proficiencyLevel || 'intermediate',
      description: proof ? `${description || ''}\n\nPROOF: ${proof}` : description,
      creditsPerSession: creditsPerSession || 10,
    });

    const field = type === 'offering' ? 'skillsOffered' : 'skillsWanted';
    const user = await User.findById(req.user._id);
    user[field].push(userSkill._id);
    
    // Reward for platform growth
    user.credits += 10;
    await user.save();

    await require('../models/CreditTransaction').create({
      user: req.user._id,
      amount: 10,
      type: 'bonus',
      description: `Skill added reward: ${userSkill.skill.name}`,
      balance: user.credits
    });

    await userSkill.populate('skill');
    res.status(201).json(userSkill);

    // Self-notification
    const { sendNotification } = require('../utils/notificationHelper');
    await sendNotification(req.user._id, {
      title: 'Skill Added! +10 ⚡',
      message: `Successfully added ${userSkill.skill.name} to your ${type} list. You earned 10 bonus credits!`,
      type: 'success'
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// @route DELETE /api/users/skills/:id
const removeUserSkill = async (req, res) => {
  try {
    const userSkill = await UserSkill.findById(req.params.id);
    if (!userSkill) return res.status(404).json({ message: 'Skill not found' });
    if (userSkill.user.toString() !== req.user._id.toString())
      return res.status(403).json({ message: 'Not authorized' });

    const field = userSkill.type === 'offering' ? 'skillsOffered' : 'skillsWanted';
    await User.findByIdAndUpdate(req.user._id, { $pull: { [field]: userSkill._id } });
    await userSkill.deleteOne();
    res.json({ message: 'Skill removed' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// @route GET /api/users/matches - find users based on mutual skill matching
const getMatches = async (req, res) => {
  try {
    const user = await User.findById(req.user._id)
      .populate('skillsWanted')
      .populate('skillsOffered');

    const wantedSkillIds = user.skillsWanted.map((s) => s.skill.toString());
    const offeredSkillIds = user.skillsOffered.map((s) => s.skill.toString());

    // Find users who offer what I want
    const mentorSkills = await UserSkill.find({
      skill: { $in: wantedSkillIds },
      type: 'offering',
      user: { $ne: req.user._id },
    }).populate({
      path: 'user',
      match: { role: { $ne: 'admin' } },
      select: '-password'
    }).populate('skill');

    // Filter out if user didn't match (is admin)
    const filteredMentors = mentorSkills.filter(s => s.user);

    // Find users who want what I offer (learners)
    const learnerSkills = await UserSkill.find({
      skill: { $in: offeredSkillIds },
      type: 'learning',
      user: { $ne: req.user._id },
    }).populate({
      path: 'user',
      match: { role: { $ne: 'admin' } },
      select: '-password'
    }).populate('skill');

    const filteredLearners = learnerSkills.filter(s => s.user);

    // If no specific matches found, provide broad recommendations
    if (filteredMentors.length === 0) {
      const topOffered = await UserSkill.find({ 
        type: 'offering', 
        user: { $ne: req.user._id } 
      }).populate({
        path: 'user',
        match: { role: { $ne: 'admin' } },
        select: '-password -email'
      }).populate('skill').limit(6);
      filteredMentors.push(...topOffered.filter(s => s.user));
    }

    if (filteredLearners.length === 0) {
      const topWanted = await UserSkill.find({ 
        type: 'learning', 
        user: { $ne: req.user._id } 
      }).populate({
        path: 'user',
        match: { role: { $ne: 'admin' } },
        select: '-password -email'
      }).populate('skill').limit(6);
      filteredLearners.push(...topWanted.filter(s => s.user));
    }

    res.json({ mentors: filteredMentors, learners: filteredLearners });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// @route GET /api/users/quiz/:skillId
const getQuizBySkill = async (req, res) => {
  try {
    const Quiz = require('../models/Quiz');
    const quiz = await Quiz.findOne({ skill: req.params.skillId }).populate('skill');
    if (!quiz) return res.status(404).json({ message: 'No quiz available for this skill' });
    // Remove correct answers when sending to user!
    const userQuiz = {
      ...quiz.toObject(),
      questions: quiz.questions.map(({ question, options }) => ({ question, options }))
    };
    res.json(userQuiz);
  } catch (err) { res.status(500).json({ message: err.message }); }
};

// @route POST /api/users/quiz/:skillId/submit
const submitQuiz = async (req, res) => {
  try {
    const { answers } = req.body; // Array of option indices
    const Quiz = require('../models/Quiz');
    const quiz = await Quiz.findOne({ skill: req.params.skillId });
    if (!quiz) return res.status(404).json({ message: 'Quiz not found' });

    let score = 0;
    quiz.questions.forEach((q, i) => {
      if (answers[i] === q.correctAnswer) score++;
    });

    const percentage = (score / quiz.questions.length) * 100;
    const passed = percentage >= quiz.passingScore;

    if (passed) {
      await UserSkill.findOneAndUpdate(
        { user: req.user._id, skill: req.params.skillId, type: 'offering' },
        { verified: true, verifiedAt: new Date() }
      );
      
      const user = await User.findById(req.user._id);
      user.credits += 50;
      await user.save();

      await require('../models/CreditTransaction').create({
        user: req.user._id,
        amount: 50,
        type: 'bonus',
        description: `Verified in ${quiz.skill.name}`,
        balance: user.credits
      });
    }

    // Self-notification
    const { sendNotification } = require('../utils/notificationHelper');
    await sendNotification(req.user._id, {
      title: passed ? 'Quiz Passed! ✅ +50 ⚡' : 'Quiz Failed ❌',
      message: passed ? `Congratulations! You scored ${percentage}% and earned 50 bonus credits.` : `You scored ${percentage}%. Keep practicing and try again!`,
      type: passed ? 'success' : 'warning'
    });

    res.json({ score, percentage, passed, message: passed ? 'Congratulations! Your skill is now verified.' : 'Sorry, you did not pass. Try again later.' });
  } catch (err) { res.status(500).json({ message: err.message }); }
};
// @route PUT /api/users/skill/:userSkillId/verify
const updateSkillVerification = async (req, res) => {
  try {
    const { externalCertificates, portfolioLinks, proof } = req.body;
    const UserSkill = require('../models/UserSkill');
    const userSkill = await UserSkill.findOne({ _id: req.params.userSkillId, user: req.user._id });
    if (!userSkill) return res.status(404).json({ message: 'Skill entry not found' });

    if (externalCertificates) userSkill.externalCertificates = externalCertificates;
    if (portfolioLinks) userSkill.portfolioLinks = portfolioLinks;
    if (proof) userSkill.proof = proof;

    await userSkill.save();
    res.json({ message: 'Verification details updated', userSkill });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

module.exports = { getProfile, updateProfile, getUserById, addUserSkill, removeUserSkill, getMatches, getQuizBySkill, submitQuiz, updateSkillVerification };
