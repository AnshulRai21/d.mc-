const mongoose = require('mongoose');

const walletTransactionSchema = new mongoose.Schema(
  {
    transactionId: {
      type: String,
      required: true,
      unique: true,
    },
    walletId: {
      type: String,
      required: true,
    },
    type: {
      type: String,
      enum: ['credit', 'debit', 'refund', 'reversal', 'adjustment'],
      required: true,
    },
    amount: {
      type: Number,
      required: true,
    },
    description: String,
    balanceBefore: Number,
    balanceAfter: Number,
    status: {
      type: String,
      enum: ['pending', 'completed', 'failed'],
      default: 'completed',
    },
    performedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
    },
    performedAt: {
      type: Date,
      default: Date.now,
    },
  },
  {
    timestamps: true,
  }
);

module.exports = mongoose.model('WalletTransaction', walletTransactionSchema);
