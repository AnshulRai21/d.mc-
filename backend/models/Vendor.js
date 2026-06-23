const mongoose = require('mongoose');

const vendorApplicationSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      unique: true,
    },
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      index: true,
    },
    
    // Personal Info
    fullName: {
      type: String,
      required: [true, 'Full name is required'],
      trim: true,
    },
    email: {
      type: String,
      required: [true, 'Email is required'],
      trim: true,
      lowercase: true,
    },
    mobileNumber: {
      type: String,
      required: [true, 'Mobile number is required'],
      trim: true,
    },
    alternateMobileNumber: {
      type: String,
      trim: true,
    },
    dateOfBirth: {
      type: Date,
      required: [true, 'Date of birth is required'],
    },
    country: {
      type: String,
      required: [true, 'Country is required'],
      trim: true,
    },
    state: {
      type: String,
      required: [true, 'State is required'],
      trim: true,
    },
    city: {
      type: String,
      required: [true, 'City is required'],
      trim: true,
    },
    address: {
      type: String,
      required: [true, 'Address is required'],
      trim: true,
    },

    // Business Info
    storeName: {
      type: String,
      required: [true, 'Store name is required'],
      trim: true,
    },
    storeDescription: {
      type: String,
      required: [true, 'Store description is required'],
      trim: true,
    },
    businessType: {
      type: String,
      required: [true, 'Business type is required'],
      enum: ['Individual', 'Freelancer', 'Startup', 'Registered Business', 'Company'],
    },
    yearsOfExperience: {
      type: Number,
      default: 0,
    },
    websiteUrl: {
      type: String,
      trim: true,
    },
    portfolioUrl: {
      type: String,
      trim: true,
    },

    // Store Info
    storeLogo: {
      type: String,
      default: null,
    },
    storeBanner: {
      type: String,
      default: null,
    },
    storeCategory: {
      type: String,
      required: [true, 'Store category is required'],
      enum: ['Gaming', 'Software', 'Gift Cards', 'Subscriptions', 'Digital Services'],
    },
    expectedMonthlySales: {
      type: String,
      trim: true,
    },

    // Verification Info
    governmentIdType: {
      type: String,
      required: [true, 'Government ID type is required'],
      enum: ['Aadhar', 'PAN', 'Passport', 'Driving License'],
    },
    governmentIdNumber: {
      type: String,
      required: [true, 'Government ID number is required'],
      trim: true,
    },
    governmentIdImage: {
      type: String,
      default: null,
    },
    taxId: {
      type: String,
      trim: true,
    },

    // Payment Info
    bankName: {
      type: String,
      required: [true, 'Bank name is required'],
      trim: true,
    },
    accountHolderName: {
      type: String,
      required: [true, 'Account holder name is required'],
      trim: true,
    },
    accountNumber: {
      type: String,
      required: [true, 'Account number is required'],
      trim: true,
    },
    ifscCode: {
      type: String,
      required: [true, 'IFSC Code is required'],
      trim: true,
    },
    upiId: {
      type: String,
      trim: true,
    },

    // Social Links
    linkedin: {
      type: String,
      trim: true,
    },
    instagram: {
      type: String,
      trim: true,
    },
    twitter: {
      type: String,
      trim: true,
    },
    youtube: {
      type: String,
      trim: true,
    },
    discord: {
      type: String,
      trim: true,
    },

    // Application Control Fields
    applicationStatus: {
      type: String,
      enum: ['Draft', 'Pending', 'Under Review', 'Approved', 'Rejected', 'Suspended'],
      default: 'Pending',
    },
    approvedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      default: null,
    },
    approvedAt: {
      type: Date,
      default: null,
    },
    rejectionReason: {
      type: String,
      default: null,
    },
    rejectedAt: {
      type: Date,
      default: null,
    },
  },
  {
    timestamps: true,
  }
);

// Indexes for searching and user/status lookups
vendorApplicationSchema.index({ user: 1 });
vendorApplicationSchema.index({ applicationStatus: 1 });
vendorApplicationSchema.index({ storeName: 1 });

module.exports = mongoose.model('Vendor', vendorApplicationSchema);
