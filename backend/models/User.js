const mongoose = require('mongoose');

const userSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    email: { type: String, required: true, unique: true, lowercase: true },
    password: { type: String, required: true },
    avatar: { type: String, default: '' },
    bio: { type: String, default: '' },
    role: { type: String, enum: ['user', 'admin'], default: 'user' },
    credits: { type: Number, default: 50 },
    averageRating: { type: Number, default: 0 },
    totalRatings: { type: Number, default: 0 },
    skillsOffered: [{ type: mongoose.Schema.Types.ObjectId, ref: 'UserSkill' }],
    skillsWanted: [{ type: mongoose.Schema.Types.ObjectId, ref: 'UserSkill' }],
    isActive: { type: Boolean, default: true },
    resetPasswordToken: { type: String },
    resetPasswordExpires: { type: Date },
    otp: { type: String },
    otpExpires: { type: Date },
    preferredLanguage: { type: String, default: 'English' },
    points: { type: Number, default: 0 },
    xp: { type: Number, default: 0 },
    rank: { type: String, default: 'Novice' },
    achievements: [{
      title: String,
      icon: String,
      earnedAt: { type: Date, default: Date.now }
    }],
    sessionsCompleted: { type: Number, default: 0 },
    exchangesCompleted: { type: Number, default: 0 },
  },
  { timestamps: true }
);

module.exports = mongoose.model('User', userSchema);
