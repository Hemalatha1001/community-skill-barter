const mongoose = require('mongoose');

const quizSchema = new mongoose.Schema(
  {
    skill: { type: mongoose.Schema.Types.ObjectId, ref: 'Skill', required: true, unique: true },
    questions: [
      {
        question: { type: String, required: true },
        options: [{ type: String, required: true }],
        correctAnswer: { type: Number, required: true }, // Index of the correct option
      }
    ],
    passingScore: { type: Number, default: 70 }, // Percentage
  },
  { timestamps: true }
);

module.exports = mongoose.model('Quiz', quizSchema);
