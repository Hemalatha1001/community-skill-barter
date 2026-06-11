const mongoose = require('mongoose');

const liveSessionSchema = new mongoose.Schema(
  {
    title: { type: String, required: true },
    description: { type: String, default: '' },
    mentor: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    skill: { type: mongoose.Schema.Types.ObjectId, ref: 'Skill', required: true },
    exchangeRequest: { type: mongoose.Schema.Types.ObjectId, ref: 'ExchangeRequest' },
    participants: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],
    maxParticipants: { type: Number, default: 10 },
    scheduledAt: { type: Date, required: true },
    duration: { type: Number, default: 60 }, // minutes
    status: { type: String, enum: ['scheduled', 'live', 'ended', 'cancelled'], default: 'scheduled' },
    roomId: { type: String, unique: true },
    creditsPerParticipant: { type: Number, default: 10 },
    isPublic: { type: Boolean, default: true },
    materials: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Material' }],
  },
  { timestamps: true }
);

module.exports = mongoose.model('LiveSession', liveSessionSchema);
