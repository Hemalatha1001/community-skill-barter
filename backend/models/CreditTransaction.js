const mongoose = require('mongoose');

const creditTransactionSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    amount: { type: Number, required: true }, // positive = earned, negative = spent
    type: { type: String, enum: ['earned', 'spent', 'bonus', 'refund'], required: true },
    description: { type: String, required: true },
    session: { type: mongoose.Schema.Types.ObjectId, ref: 'LiveSession' },
    relatedUser: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    balance: { type: Number, required: true }, // balance after transaction
  },
  { timestamps: true }
);

module.exports = mongoose.model('CreditTransaction', creditTransactionSchema);
