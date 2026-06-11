const Roadmap = require('../models/Roadmap');

// GET /api/roadmaps  — public roadmaps gallery
const getPublicRoadmaps = async (req, res) => {
  try {
    const roadmaps = await Roadmap.find({ isPublic: true })
      .populate('user', 'name avatar')
      .populate('skill', 'name category')
      .sort('-updatedAt')
      .limit(30);
    res.json(roadmaps);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// GET /api/roadmaps/my  — current user's roadmaps
const getMyRoadmaps = async (req, res) => {
  try {
    const roadmaps = await Roadmap.find({ user: req.user._id })
      .populate('skill', 'name category')
      .sort('-updatedAt');
    res.json(roadmaps);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// GET /api/roadmaps/:id
const getRoadmapById = async (req, res) => {
  try {
    const roadmap = await Roadmap.findById(req.params.id)
      .populate('user', 'name avatar')
      .populate('skill', 'name category');
    if (!roadmap) return res.status(404).json({ message: 'Roadmap not found' });
    // Only owner or public roadmaps
    if (!roadmap.isPublic && roadmap.user._id.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Access denied' });
    }
    res.json(roadmap);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// POST /api/roadmaps  — create roadmap
const createRoadmap = async (req, res) => {
  try {
    const { title, description, skillId, milestones, isPublic, tags } = req.body;
    const roadmap = await Roadmap.create({
      user: req.user._id,
      title,
      description,
      skill: skillId || undefined,
      milestones: milestones || [],
      isPublic: isPublic || false,
      tags: tags || [],
    });
    await roadmap.populate('skill', 'name category');
    res.status(201).json(roadmap);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// PUT /api/roadmaps/:id  — update roadmap info
const updateRoadmap = async (req, res) => {
  try {
    const roadmap = await Roadmap.findById(req.params.id);
    if (!roadmap) return res.status(404).json({ message: 'Roadmap not found' });
    if (roadmap.user.toString() !== req.user._id.toString())
      return res.status(403).json({ message: 'Not authorized' });

    const { title, description, skillId, isPublic, tags } = req.body;
    if (title !== undefined) roadmap.title = title;
    if (description !== undefined) roadmap.description = description;
    if (skillId !== undefined) roadmap.skill = skillId;
    if (isPublic !== undefined) roadmap.isPublic = isPublic;
    if (tags !== undefined) roadmap.tags = tags;
    await roadmap.save();
    await roadmap.populate('skill', 'name category');
    res.json(roadmap);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// PATCH /api/roadmaps/:id/milestones/:milestoneId  — toggle milestone done
const toggleMilestone = async (req, res) => {
  try {
    const roadmap = await Roadmap.findById(req.params.id);
    if (!roadmap) return res.status(404).json({ message: 'Roadmap not found' });
    if (roadmap.user.toString() !== req.user._id.toString())
      return res.status(403).json({ message: 'Not authorized' });

    const ms = roadmap.milestones.id(req.params.milestoneId);
    if (!ms) return res.status(404).json({ message: 'Milestone not found' });
    ms.completed = !ms.completed;
    await roadmap.save();
    res.json(roadmap);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// POST /api/roadmaps/:id/milestones  — add milestone
const addMilestone = async (req, res) => {
  try {
    const roadmap = await Roadmap.findById(req.params.id);
    if (!roadmap) return res.status(404).json({ message: 'Roadmap not found' });
    if (roadmap.user.toString() !== req.user._id.toString())
      return res.status(403).json({ message: 'Not authorized' });

    const { title, description, resources } = req.body;
    roadmap.milestones.push({ title, description: description || '', order: roadmap.milestones.length, resources: resources || [] });
    await roadmap.save();
    res.json(roadmap);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// DELETE /api/roadmaps/:id/milestones/:milestoneId  — remove milestone
const deleteMilestone = async (req, res) => {
  try {
    const roadmap = await Roadmap.findById(req.params.id);
    if (!roadmap) return res.status(404).json({ message: 'Roadmap not found' });
    if (roadmap.user.toString() !== req.user._id.toString())
      return res.status(403).json({ message: 'Not authorized' });

    roadmap.milestones = roadmap.milestones.filter(m => m._id.toString() !== req.params.milestoneId);
    await roadmap.save();
    res.json(roadmap);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// DELETE /api/roadmaps/:id  — delete roadmap
const deleteRoadmap = async (req, res) => {
  try {
    const roadmap = await Roadmap.findById(req.params.id);
    if (!roadmap) return res.status(404).json({ message: 'Roadmap not found' });
    if (roadmap.user.toString() !== req.user._id.toString())
      return res.status(403).json({ message: 'Not authorized' });
    await roadmap.deleteOne();
    res.json({ message: 'Roadmap deleted' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

module.exports = {
  getPublicRoadmaps,
  getMyRoadmaps,
  getRoadmapById,
  createRoadmap,
  updateRoadmap,
  toggleMilestone,
  addMilestone,
  deleteMilestone,
  deleteRoadmap,
};
