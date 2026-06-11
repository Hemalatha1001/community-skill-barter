const mongoose = require('mongoose');

const exchangeRequestSchema = new mongoose.Schema(
  {
    requester: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    mentor: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    skill: { type: mongoose.Schema.Types.ObjectId, ref: 'Skill', required: true },
    userSkill: { type: mongoose.Schema.Types.ObjectId, ref: 'UserSkill' },
    message: { type: String, default: '' },
    proposedCredits: { type: Number, default: 10 },
    status: { type: String, enum: ['pending', 'accepted', 'rejected', 'cancelled', 'completed'], default: 'pending' },
    scheduledAt: { type: Date },
    session: { type: mongoose.Schema.Types.ObjectId, ref: 'LiveSession' },
  },
  { timestamps: true }
);

module.exports = mongoose.model('ExchangeRequest', exchangeRequestSchema);
