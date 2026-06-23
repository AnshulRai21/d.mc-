const mongoose = require('mongoose');

const reviewSchema = new mongoose.Schema(
  {
    reviewId: { type: String, unique: true, required: true },
    product: { type: mongoose.Schema.Types.ObjectId, ref: 'Product', required: true },
    reviewer: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    reviewerName: String,
    ratings: {
      overallRating: { type: Number, required: true, min: 1, max: 5 },
    },
    reviewTitle: String,
    reviewText: String,
    status: { type: String, enum: ['approved', 'pending_review', 'rejected'], default: 'approved' },
    isDeleted: { type: Boolean, default: false },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Review', reviewSchema);
