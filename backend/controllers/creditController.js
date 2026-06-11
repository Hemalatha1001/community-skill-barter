const CreditTransaction = require('../models/CreditTransaction');
const User = require('../models/User');

// @route GET /api/credits/history
const getCreditHistory = async (req, res) => {
  try {
    const history = await CreditTransaction.find({ user: req.user._id })
      .populate('relatedUser', 'name avatar')
      .populate('session', 'title')
      .sort('-createdAt');
    res.json(history);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// @route GET /api/credits/balance
const getBalance = async (req, res) => {
  try {
    const user = await User.findById(req.user._id).select('credits');
    res.json({ credits: user.credits });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

module.exports = { getCreditHistory, getBalance };
