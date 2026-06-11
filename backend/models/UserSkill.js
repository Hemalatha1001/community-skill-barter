const mongoose = require('mongoose');

const userSkillSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    skill: { type: mongoose.Schema.Types.ObjectId, ref: 'Skill', required: true },
    type: { type: String, enum: ['offering', 'learning'], required: true },
    proficiencyLevel: { type: String, enum: ['beginner', 'intermediate', 'advanced', 'expert'], default: 'intermediate' },
    verified: { type: Boolean, default: false },
    verified: { type: Boolean, default: false },
    verifiedAt: { type: Date },
    verifiedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    description: { type: String, default: '' },
    creditsPerSession: { type: Number, default: 10 },
    externalCertificates: [{ type: String }],
    portfolioLinks: [{ type: String }],
    proof: { type: String, default: '' },
  },
  { timestamps: true }
);

module.exports = mongoose.model('UserSkill', userSkillSchema);
