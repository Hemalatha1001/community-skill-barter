const Skill = require('../models/Skill');
const User = require('../models/User');

// @route GET /api/skills
const getSkills = async (req, res) => {
  try {
    const { category, search } = req.query;
    let query = {};
    if (category) query.category = category;
    if (search) query.name = { $regex: search, $options: 'i' };
    const skills = await Skill.find(query).sort('name');
    res.json(skills);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// @route POST /api/skills
const createSkill = async (req, res) => {
  try {
    const { name, category, description, icon } = req.body;
    const exists = await Skill.findOne({ name: { $regex: `^${name}$`, $options: 'i' } });
    if (exists) return res.status(400).json({ message: 'Skill already exists' });
    const skill = await Skill.create({ name, category, description, icon });
    res.status(201).json(skill);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// @route DELETE /api/skills/:id (admin)
const deleteSkill = async (req, res) => {
  try {
    await Skill.findByIdAndDelete(req.params.id);
    res.json({ message: 'Skill deleted' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

const getCategories = async (req, res) => {
  try {
    const cats = await Skill.distinct('category');
    res.json(cats);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

const getRecommendations = async (req, res) => {
  try {
    const userId = req.user._id;
    const user = await User.findById(userId).populate({
      path: 'skillsWanted skillsOffered',
      populate: { path: 'skill' }
    });

    if (!user) return res.status(404).json({ message: 'User not found' });

    // Collect all skill IDs already in user's profile
    const userSkillIds = [
      ...user.skillsOffered.map(s => s.skill?._id.toString()),
      ...user.skillsWanted.map(s => s.skill?._id.toString())
    ].filter(Boolean);

    // Identify categories the user is interested in (from wanted skills)
    const interestCategories = [
      ...new Set(user.skillsWanted.map(s => s.skill?.category))
    ].filter(Boolean);

    // 1. Recommended based on interests
    let basedOnInterest = await Skill.find({
      category: { $in: interestCategories },
      _id: { $nin: userSkillIds }
    }).limit(6);

    // 2. Popular/Diverse recommendations
    let popular = await Skill.find({
      _id: { $nin: [...userSkillIds, ...basedOnInterest.map(s => s._id.toString())] }
    }).limit(6);

    res.json({ basedOnInterest, popular });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

module.exports = { getSkills, createSkill, deleteSkill, getCategories, getRecommendations };
