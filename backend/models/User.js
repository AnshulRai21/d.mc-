const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const userSchema = new mongoose.Schema(
  {
    // ============== BASIC INFORMATION ==============
    firstName: {
      type: String,
      required: [true, 'First name is required'],
      trim: true,
      minlength: [2, 'First name must be at least 2 characters'],
    },
    lastName: {
      type: String,
      required: [true, 'Last name is required'],
      trim: true,
      minlength: [2, 'Last name must be at least 2 characters'],
    },
    email: {
      type: String,
      required: [true, 'Email is required'],
      unique: true,
      lowercase: true,
      match: [
        /^\w+([\.-]?\w+)*@\w+([\.-]?\w+)*(\.\w{2,3})+$/,
        'Please provide a valid email',
      ],
    },
    phone: {
      type: String,
      match: [/^[0-9]{10}$/, 'Phone number must be 10 digits'],
    },
    password: {
      type: String,
      required: [true, 'Password is required'],
      minlength: [8, 'Password must be at least 8 characters'],
      select: false,
    },

    // ============== PROFILE INFORMATION ==============
    username: {
      type: String,
      unique: true,
      sparse: true,
      trim: true,
      minlength: [3, 'Username must be at least 3 characters'],
    },
    bio: {
      type: String,
      trim: true,
      maxlength: [500, 'Bio cannot exceed 500 characters'],
    },
    socialLinks: {
      twitter: String,
      instagram: String,
      youtube: String,
      twitch: String,
    },
    profileImage: {
      type: String,
      default: null,
    },
    dateOfBirth: {
      type: Date,
      default: null,
    },
    gender: {
      type: String,
      enum: ['male', 'female', 'other', 'prefer_not_to_say'],
      default: null,
    },
    city: {
      type: String,
      default: null,
    },
    state: {
      type: String,
      default: null,
    },
    country: {
      type: String,
      default: null,
    },

    // ============== ADDRESS INFORMATION ==============
    addresses: [
      {
        _id: false,
        type: {
          type: String,
          enum: ['home', 'work', 'other'],
          default: 'home',
        },
        street: String,
        city: String,
        state: String,
        postalCode: String,
        country: {
          type: String,
          default: 'India',
        },
        isDefault: {
          type: Boolean,
          default: false,
        },
      },
    ],

    // ============== ACCOUNT STATUS ==============
    role: {
      type: String,
      enum: ['user', 'customer', 'vendor', 'admin'],
      default: 'user',
    },
    status: {
      type: String,
      enum: ['active', 'inactive', 'suspended', 'deleted'],
      default: 'active',
    },
    isEmailVerified: {
      type: Boolean,
      default: false,
    },
    isPhoneVerified: {
      type: Boolean,
      default: false,
    },
    emailVerificationToken: String,
    emailVerificationExpiry: Date,
    phoneVerificationOtp: String,
    phoneVerificationExpiry: Date,

    // ============== AUTHENTICATION ==============
    lastLogin: Date,
    loginAttempts: {
      type: Number,
      default: 0,
    },
    lockUntil: Date,
    passwordChangedAt: Date,
    passwordResetToken: String,
    passwordResetExpiry: Date,
    twoFactorEnabled: {
      type: Boolean,
      default: false,
    },
    twoFactorSecret: String,

    // ============== WALLET REFERENCE ==============
    // Full wallet logic lives in the Wallet model.
    // This is a lightweight reference for quick lookups.
    wallet: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Wallet',
      default: null,
    },

    // ============== REWARDS & LOYALTY ==============
    rewards: {
      totalPoints: {
        type: Number,
        default: 0,
      },
      pointsEarned: {
        type: Number,
        default: 0,
      },
      pointsRedeemed: {
        type: Number,
        default: 0,
      },
      membershipTier: {
        type: String,
        // NOTE: 'diamond' is the top tier — consistent across all models
        enum: ['bronze', 'silver', 'gold', 'diamond'],
        default: 'bronze',
      },
      tierUpgradeDate: Date,
      tierDowngradeDate: Date,
    },

    // ============== REFERRAL INFORMATION ==============
    referralCode: {
      type: String,
      unique: true,
      sparse: true,
    },
    referredBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      default: null,
    },
    referralStats: {
      totalReferrals: {
        type: Number,
        default: 0,
      },
      successfulReferrals: {
        type: Number,
        default: 0,
      },
      totalRewardsEarned: {
        type: Number,
        default: 0,
      },
    },

    // ============== USER PREFERENCES ==============
    preferences: {
      notificationsEnabled: {
        type: Boolean,
        default: true,
      },
      emailNotifications: {
        type: Boolean,
        default: true,
      },
      smsNotifications: {
        type: Boolean,
        default: false,
      },
      pushNotifications: {
        type: Boolean,
        default: true,
      },
      marketingEmails: {
        type: Boolean,
        default: true,
      },
      favoriteCategories: [String],
      language: {
        type: String,
        default: 'en',
      },
      timezone: {
        type: String,
        default: 'Asia/Kolkata',
      },
    },

    // ============== KYC INFORMATION (FOR VENDORS) ==============
    kyc: {
      status: {
        type: String,
        enum: ['pending', 'approved', 'rejected', 'not_started'],
        default: 'not_started',
      },
      submittedAt: Date,
      approvedAt: Date,
      rejectionReason: String,
      aadharNumber: String,
      panNumber: String,
      gstNumber: String,
    },

    // ============== BANK DETAILS (FOR VENDORS) ==============
    bankDetails: {
      accountHolderName: String,
      accountNumber: String,
      ifscCode: String,
      bankName: String,
      accountType: {
        type: String,
        enum: ['savings', 'current', 'business'],
      },
      isVerified: {
        type: Boolean,
        default: false,
      },
    },

    // ============== SECURITY ==============
    ipAddresses: [
      {
        _id: false,
        ip: String,
        userAgent: String,
        loginTime: Date,
      },
    ],
    blockedUsers: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
      },
    ],

    // ============== METADATA ==============
    totalOrders: {
      type: Number,
      default: 0,
    },
    totalSpent: {
      // Denormalised total spent across all orders — kept for quick dashboard lookups.
      // Source of truth for balance is the Wallet model.
      type: Number,
      default: 0,
    },
    averageRating: {
      type: Number,
      default: 0,
      min: 0,
      max: 5,
    },
    totalReviews: {
      type: Number,
      default: 0,
    },
    accountCreatedFrom: {
      type: String,
      enum: ['web', 'mobile', 'admin'],
      default: 'web',
    },
  },
  {
    timestamps: true,
    toJSON: { virtuals: true },
    toObject: { virtuals: true },
  }
);

// ============== VIRTUALS ==============
userSchema.virtual('fullName').get(function () {
  return `${this.firstName} ${this.lastName}`;
});

// ============== INDEXES FOR PERFORMANCE ==============
userSchema.index({ status: 1 });
userSchema.index({ role: 1 });
userSchema.index({ createdAt: -1 });

// ============== PRE-SAVE MIDDLEWARE ==============
// Hash password before saving
userSchema.pre('save', async function () {
  if (!this.isModified('password')) return;

  const salt = await bcrypt.genSalt(10);
  this.password = await bcrypt.hash(this.password, salt);
  this.passwordChangedAt = new Date();
});

// Prevent accidental password overwrites via findByIdAndUpdate
userSchema.pre('findByIdAndUpdate', function () {
  if (this._update && this._update.password) {
    delete this._update.password;
  }
});

// ============== INSTANCE METHODS ==============

// Compare password with hashed password
userSchema.methods.comparePassword = async function (enteredPassword) {
  return await bcrypt.compare(enteredPassword, this.password);
};

// Check if account is locked (too many login attempts)
userSchema.methods.isAccountLocked = function () {
  return this.lockUntil && this.lockUntil > Date.now();
};

// Increment login attempts
userSchema.methods.incLoginAttempts = async function () {
  // If previous lock has expired, restart at 1
  if (this.lockUntil && this.lockUntil < Date.now()) {
    return this.updateOne({
      $set: { loginAttempts: 1 },
      $unset: { lockUntil: 1 },
    });
  }

  const updates = { $inc: { loginAttempts: 1 } };

  const maxAttempts = 5;
  const lockTime = 2 * 60 * 60 * 1000; // 2 hours

  if (this.loginAttempts + 1 >= maxAttempts && !this.isAccountLocked()) {
    updates.$set = { lockUntil: Date.now() + lockTime };
  }

  return this.updateOne(updates);
};

// Reset login attempts after successful login
userSchema.methods.resetLoginAttempts = async function () {
  return this.updateOne({
    $set: { loginAttempts: 0 },
    $unset: { lockUntil: 1 },
  });
};

// Generate unique referral code
userSchema.methods.generateReferralCode = async function () {
  const code = `REF_${this._id
    .toString()
    .substring(0, 8)
    .toUpperCase()}_${Date.now().toString(36).toUpperCase()}`;
  this.referralCode = code;
  return this.save();
};

// Update membership tier based on reward points
userSchema.methods.updateMembershipTier = function () {
  const points = this.rewards.totalPoints;
  let newTier = 'bronze';

  if (points >= 5000) {
    newTier = 'diamond';
  } else if (points >= 2000) {
    newTier = 'gold';
  } else if (points >= 500) {
    newTier = 'silver';
  }

  if (newTier !== this.rewards.membershipTier) {
    this.rewards.membershipTier = newTier;
    if (newTier === 'diamond' || newTier === 'gold') {
      this.rewards.tierUpgradeDate = new Date();
    }
  }

  return this;
};

// Get membership benefits based on tier
userSchema.methods.getMembershipBenefits = function () {
  const benefits = {
    bronze: {
      discount: 0,
      priority: false,
      earlyAccess: false,
      pointsMultiplier: 1,
    },
    silver: {
      discount: 5,
      priority: true,
      earlyAccess: false,
      pointsMultiplier: 1.2,
    },
    gold: {
      discount: 10,
      priority: true,
      earlyAccess: true,
      pointsMultiplier: 1.5,
    },
    diamond: {
      discount: 15,
      priority: true,
      earlyAccess: true,
      vipSupport: true,
      pointsMultiplier: 2,
    },
  };
  return benefits[this.rewards.membershipTier];
};

// Deactivate user account
userSchema.methods.deactivateAccount = async function () {
  this.status = 'inactive';
  return this.save();
};

// Activate user account
userSchema.methods.activateAccount = async function () {
  this.status = 'active';
  return this.save();
};

// Add reward points
userSchema.methods.addRewardPoints = async function (points) {
  this.rewards.pointsEarned += points;
  this.rewards.totalPoints += points;
  this.updateMembershipTier();
  return this.save();
};

// Redeem reward points
userSchema.methods.redeemRewardPoints = async function (points) {
  if (this.rewards.totalPoints < points) {
    throw new Error('Insufficient reward points');
  }
  this.rewards.totalPoints -= points;
  this.rewards.pointsRedeemed += points;
  this.updateMembershipTier();
  return this.save();
};

// Check if user is admin
userSchema.methods.isAdmin = function () {
  return this.role === 'admin';
};

// Check if user is vendor
userSchema.methods.isVendor = function () {
  return this.role === 'vendor';
};

// Check if account is active
userSchema.methods.isActive = function () {
  return this.status === 'active';
};

// Check if email is verified
userSchema.methods.isEmailVerifiedCheck = function () {
  return this.isEmailVerified === true;
};

// Get user summary for public display
userSchema.methods.getPublicProfile = function () {
  return {
    id: this._id,
    fullName: this.fullName,
    profileImage: this.profileImage,
    totalReviews: this.totalReviews,
    averageRating: this.averageRating,
    totalOrders: this.totalOrders,
    membershipTier: this.rewards.membershipTier,
  };
};

// ============== EXPORT MODEL ==============
module.exports = mongoose.model('User', userSchema);
