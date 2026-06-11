const express = require('express');
const router = express.Router();
const { getSessions, getSessionById, createSession, joinSession, startSession, endSession, getMySessions } = require('../controllers/sessionController');
const { protect } = require('../middleware/authMiddleware');

router.get('/', getSessions);
router.get('/my', protect, getMySessions);
router.post('/', protect, createSession);
router.get('/:id', getSessionById);
router.post('/:id/join', protect, joinSession);
router.put('/:id/start', protect, startSession);
router.put('/:id/end', protect, endSession);

module.exports = router;
