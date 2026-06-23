const mongoose = require('mongoose');

const storeSchema = new mongoose.Schema(
  {
    vendor: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      unique: true,
    },
    storeName: {
      type: String,
      required: true,
      trim: true,
    },
    slug: {
      type: String,
      unique: true,
      lowercase: true,
      trim: true,
    },
    logo: {
      type: String,
      default: null,
    },
    banner: {
      type: String,
      default: null,
    },
    description: {
      type: String,
      trim: true,
      maxlength: 2000,
    },
    policies: {
      refundPolicy: { type: String, default: '' },
      shippingPolicy: { type: String, default: '' },
    },
    socialLinks: {
      twitter: String,
      facebook: String,
      instagram: String,
      youtube: String,
    },
    contactInfo: {
      email: String,
      phone: String,
      address: String,
    },
    status: {
      type: String,
      enum: ['active', 'inactive', 'suspended'],
      default: 'active',
    },
    isVerified: {
      type: Boolean,
      default: false,
    },
  },
  {
    timestamps: true,
  }
);

storeSchema.pre('save', async function () {
  if (!this.slug && this.storeName) {
    this.slug = this.storeName
      .toLowerCase()
      .trim()
      .replace(/[^a-z0-9\s-]/g, '')
      .replace(/\s+/g, '-')
      .replace(/-+/g, '-');
  }
});

module.exports = mongoose.model('Store', storeSchema);
