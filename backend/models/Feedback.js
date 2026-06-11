const mongoose = require('mongoose');

const feedbackSchema = new mongoose.Schema(
  {
    from: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    to: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    session: { type: mongoose.Schema.Types.ObjectId, ref: 'LiveSession', required: true },
    rating: { type: Number, required: true, min: 1, max: 5 },
    comment: { type: String, trim: true },
  },
  { timestamps: true }
);

// Prevent multiple feedbacks for the same session from the same user to the same recipient
feedbackSchema.index({ from: 1, to: 1, session: 1 }, { unique: true });

module.exports = mongoose.model('Feedback', feedbackSchema);
