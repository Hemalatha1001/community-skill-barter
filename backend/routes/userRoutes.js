const express = require('express');
const router = express.Router();
const { getProfile, updateProfile, getUserById, addUserSkill, removeUserSkill, getMatches, getQuizBySkill, submitQuiz, updateSkillVerification } = require('../controllers/userController');
const { protect } = require('../middleware/authMiddleware');

router.get('/profile', protect, getProfile);
router.put('/profile', protect, updateProfile);
router.get('/matches', protect, getMatches);
router.post('/skills', protect, addUserSkill);
router.delete('/skills/:id', protect, removeUserSkill);
router.get('/quiz/:skillId', protect, getQuizBySkill);
router.post('/quiz/:skillId/submit', protect, submitQuiz);
router.put('/skill/:userSkillId/verify', protect, updateSkillVerification);
router.get('/:id', getUserById);

module.exports = router;
