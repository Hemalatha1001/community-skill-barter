const express = require('express');
const router = express.Router();
const { postFeedback, getUserFeedback, getAllFeedback, getPendingFeedback } = require('../controllers/feedbackController');
const { protect, adminOnly } = require('../middleware/authMiddleware');

router.post('/', protect, postFeedback);
router.get('/pending', protect, getPendingFeedback);
router.get('/user/:userId', getUserFeedback);
router.get('/all', protect, adminOnly, getAllFeedback);

module.exports = router;
