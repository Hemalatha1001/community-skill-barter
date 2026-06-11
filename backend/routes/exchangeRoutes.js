const express = require('express');
const router = express.Router();
const { createRequest, getMyRequests, acceptRequest, rejectRequest, cancelRequest, completeRequest } = require('../controllers/exchangeController');
const { protect } = require('../middleware/authMiddleware');

router.post('/', protect, createRequest);
router.get('/', protect, getMyRequests);
router.put('/:id/accept', protect, acceptRequest);
router.put('/:id/reject', protect, rejectRequest);
router.put('/:id/cancel', protect, cancelRequest);
router.put('/:id/complete', protect, completeRequest);

module.exports = router;
