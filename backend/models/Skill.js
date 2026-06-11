const mongoose = require('mongoose');

const skillSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, unique: true, trim: true },
    category: { type: String, required: true },
    description: { type: String, default: '' },
    icon: { type: String, default: '' }, // URL or class name
    level: { 
      type: String, 
      enum: ['Beginner', 'Intermediate', 'Advanced'], 
      default: 'Beginner' 
    },
    tags: [{ type: String }],
    status: { type: String, enum: ['active', 'hidden'], default: 'active' }
  },
  { timestamps: true }
);

module.exports = mongoose.model('Skill', skillSchema);

