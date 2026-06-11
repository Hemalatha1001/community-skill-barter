const express = require('express');
const router = express.Router();
const {
  getStats, getUsers, toggleUserActive, updateUserRole,
  verifySkill, getUnverifiedSkills, getAllSessions, deleteSession, adjustUserCredits, createSkill, deleteSkill,
  getQuizzes, createQuiz, getRecentActivities
} = require('../controllers/adminController');
const { adminUpload } = require('../controllers/adminMaterialController');
const { protect, adminOnly } = require('../middleware/authMiddleware');
const multer = require('multer');
const path = require('path');

const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, 'uploads/'),
  filename: (req, file, cb) => cb(null, Date.now() + path.extname(file.originalname))
});
const upload = multer({ storage });

router.use(protect, adminOnly);

router.post('/upload', upload.single('file'), adminUpload);

router.get('/stats', getStats);
router.get('/users', getUsers);
router.put('/users/:id/toggle', toggleUserActive);
router.put('/users/:id/role', updateUserRole);
router.get('/skills/unverified', getUnverifiedSkills);
router.put('/skills/:userSkillId/verify', verifySkill);
router.get('/sessions', getAllSessions);
router.get('/materials', async (req, res) => {
  try {
    const materials = await require('../models/Material').find().populate('uploader', 'name');
    res.json(materials);
  } catch (err) { res.status(500).json({ message: err.message }); }
});
router.delete('/sessions/:id', deleteSession);
router.put('/credits/:userId/adjust', adjustUserCredits);

router.get('/quizzes', getQuizzes);
router.post('/quizzes', createQuiz);

router.get('/activities', getRecentActivities);

router.post('/skills', protect, adminOnly, createSkill);
router.delete('/skills/:id', protect, adminOnly, deleteSkill);

module.exports = router;
