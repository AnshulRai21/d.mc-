const mongoose = require('mongoose');

const promotionSchema = new mongoose.Schema(
  {
    promotionId: { type: String, unique: true, required: true },
    vendor: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: false },
    products: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Product' }],
    promotionName: { type: String, required: true },
    promotionType: { type: String, required: true },
    status: { type: String, enum: ['active', 'paused', 'ended'], default: 'active' },
    discountStrategy: {
      type: { type: String, enum: ['percentage', 'fixed_amount'], required: true },
      value: Number,
    },
    timeSettings: {
      startDate: { type: Date, required: true },
      endDate: { type: Date, required: true },
    },
    isDeleted: { type: Boolean, default: false },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Promotion', promotionSchema);
