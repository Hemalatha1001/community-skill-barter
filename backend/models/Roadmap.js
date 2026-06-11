const mongoose = require('mongoose');

const milestoneSchema = new mongoose.Schema({
  title: { type: String, required: true },
  description: { type: String, default: '' },
  completed: { type: Boolean, default: false },
  order: { type: Number, default: 0 },
  resources: [
    {
      title: { type: String },
      url: { type: String },
    }
  ],
}, { _id: true });

const roadmapSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    title: { type: String, required: true, trim: true },
    description: { type: String, default: '' },
    skill: { type: mongoose.Schema.Types.ObjectId, ref: 'Skill' },
    milestones: [milestoneSchema],
    isPublic: { type: Boolean, default: false },
    progress: { type: Number, default: 0 },  // 0-100 auto-calculated
    tags: [{ type: String }],
  },
  { timestamps: true }
);

// Auto-calculate progress before save
roadmapSchema.pre('save', function (next) {
  if (this.milestones.length === 0) {
    this.progress = 0;
  } else {
    const done = this.milestones.filter(m => m.completed).length;
    this.progress = Math.round((done / this.milestones.length) * 100);
  }
  next();
});

module.exports = mongoose.model('Roadmap', roadmapSchema);
