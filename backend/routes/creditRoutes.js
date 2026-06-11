const express = require('express');
const router = express.Router();
const { getCreditHistory, getBalance } = require('../controllers/creditController');
const { protect } = require('../middleware/authMiddleware');

router.get('/history', protect, getCreditHistory);
router.get('/balance', protect, getBalance);

module.exports = router;
