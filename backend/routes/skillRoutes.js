const express = require('express');
const router = express.Router();
const { getSkills, createSkill, deleteSkill, getCategories, getRecommendations } = require('../controllers/skillController');
const { protect, adminOnly } = require('../middleware/authMiddleware');

router.get('/', getSkills);
router.get('/recommendations', protect, getRecommendations);
router.get('/categories', getCategories);
router.post('/', protect, createSkill);
router.delete('/:id', protect, adminOnly, deleteSkill);

module.exports = router;
