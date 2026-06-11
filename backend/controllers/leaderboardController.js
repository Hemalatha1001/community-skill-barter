const User = require('../models/User');

// @route GET /api/leaderboard
const getLeaderboard = async (req, res) => {
  try {
    const byCredits = await User.find({ role: 'user', isActive: true })
      .select('name avatar credits averageRating totalRatings')
      .sort('-credits')
      .limit(20);

    const byRating = await User.find({ role: 'user', isActive: true, totalRatings: { $gt: 0 } })
      .select('name avatar credits averageRating totalRatings')
      .sort('-averageRating -totalRatings')
      .limit(20);

    res.json({ byCredits, byRating });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

module.exports = { getLeaderboard };
