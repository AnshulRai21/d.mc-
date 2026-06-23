const mongoose = require('mongoose');

const couponSchema = new mongoose.Schema(
  {
    couponId: {
      type: String,
      unique: true,
      required: true,
    },
    vendor: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: false,
    },
    couponCode: {
      type: String,
      unique: true,
      required: true,
      uppercase: true,
    },
    couponName: {
      type: String,
      required: true,
    },
    couponType: {
      type: String,
      enum: ['percentage_discount', 'fixed_amount', 'free_shipping'],
      required: true,
    },
    discount: {
      type: {
        type: String,
        enum: ['percentage', 'fixed'],
        required: true,
      },
      value: {
        type: Number,
        required: true,
      },
      maximumDiscount: Number,
    },
    minimumPurchase: {
      type: Number,
      default: 0,
    },
    validity: {
      startDate: { type: Date, required: true },
      endDate: { type: Date, required: true },
      isActive: { type: Boolean, default: true },
    },
    usageLimit: {
      totalUsageLimit: Number,
      usagePerUser: { type: Number, default: 1 },
      totalTimesUsed: { type: Number, default: 0 },
    },
    status: {
      type: String,
      enum: ['active', 'paused', 'ended'],
      default: 'active',
    },
    isDeleted: { type: Boolean, default: false },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Coupon', couponSchema);
