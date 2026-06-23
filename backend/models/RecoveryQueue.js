const mongoose = require('mongoose');

const recoveryQueueSchema = new mongoose.Schema({
  orderId: { type: mongoose.Schema.Types.ObjectId, ref: 'Order', required: true },
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  gatewayName: { type: String, required: true },
  transactionId: { type: String, required: true },
  error: { type: String },
  status: { type: String, enum: ['pending', 'resolved', 'failed'], default: 'pending' },
  attempts: { type: Number, default: 1 },
  lastAttempt: { type: Date, default: Date.now }
}, { timestamps: true });

module.exports = mongoose.model('RecoveryQueue', recoveryQueueSchema);
