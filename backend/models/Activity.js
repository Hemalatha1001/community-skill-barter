const mongoose = require('mongoose');

const activitySchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    type: { 
      type: String, 
      enum: ['login', 'skill_exchange', 'session_join', 'session_create', 'feedback_given', 'verification_request'],
      required: true 
    },
    description: { type: String, required: true },
    pointsEarned: { type: Number, default: 0 },
    relatedId: { type: mongoose.Schema.Types.ObjectId },
    relatedModel: { type: String }
  },
  { timestamps: true }
);

module.exports = mongoose.model('Activity', activitySchema);
