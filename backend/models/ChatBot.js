const mongoose = require('mongoose');

const chatBotSchema = new mongoose.Schema(
  {
    botId: { type: String, unique: true, required: true },
    botName: { type: String, required: true },
    botDescription: String,
    configuration: {
      isActive: { type: Boolean, default: true },
      botType: { type: String, default: 'ai_powered' },
    },
    personality: {
      tone: { type: String, default: 'friendly' },
      displayName: { type: String, default: 'Gemini Assist' },
    },
    isDeleted: { type: Boolean, default: false },
  },
  { timestamps: true }
);

module.exports = mongoose.model('ChatBot', chatBotSchema);
