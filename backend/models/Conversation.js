const mongoose = require('mongoose');

const conversationSchema = new mongoose.Schema(
  {
    conversationId: { type: String, unique: true, required: true },
    conversationTitle: String,
    conversationType: { type: String, default: 'customer_support' },
    conversationStatus: { type: String, default: 'active' },
    participants: [
      {
        userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
        userName: String,
        userRole: String,
      },
    ],
    initiator: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    recipient: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    messageCount: { type: Number, default: 0 },
    lastMessageAt: Date,
    lastMessageContent: String,
    isDeleted: { type: Boolean, default: false },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Conversation', conversationSchema);
