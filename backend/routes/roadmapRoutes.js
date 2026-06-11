const express = require('express');
const router = express.Router();
const {
  getPublicRoadmaps,
  getMyRoadmaps,
  getRoadmapById,
  createRoadmap,
  updateRoadmap,
  toggleMilestone,
  addMilestone,
  deleteMilestone,
  deleteRoadmap,
} = require('../controllers/roadmapController');
const { protect } = require('../middleware/authMiddleware');

router.get('/', protect, getPublicRoadmaps);
router.get('/my', protect, getMyRoadmaps);
router.get('/:id', protect, getRoadmapById);
router.post('/', protect, createRoadmap);
router.put('/:id', protect, updateRoadmap);
router.delete('/:id', protect, deleteRoadmap);
router.post('/:id/milestones', protect, addMilestone);
router.patch('/:id/milestones/:milestoneId', protect, toggleMilestone);
router.delete('/:id/milestones/:milestoneId', protect, deleteMilestone);

module.exports = router;
