const mongoose = require('mongoose');

const walletSchema = new mongoose.Schema(
  {
    // ============== BASIC WALLET INFORMATION ==============
    walletId: {
      type: String,
      unique: true,
      required: true,
    },
    owner: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'Wallet owner is required'],
      unique: true,
    },
    ownerEmail: String,
    ownerName: String,
    ownerPhone: String,

    // ============== WALLET TYPE ==============
    walletType: {
      type: String,
      enum: ['personal', 'business', 'corporate', 'merchant'],
      default: 'personal',
    },

    // ============== BALANCE INFORMATION ==============
    balance: {
      currentBalance: {
        type: Number,
        default: 0,
        min: [0, 'Balance cannot be negative'],
      },
      totalEarned: {
        type: Number,
        default: 0,
      },
      totalSpent: {
        type: Number,
        default: 0,
      },
      totalRefunded: {
        type: Number,
        default: 0,
      },
      lastBalanceUpdate: {
        type: Date,
        default: Date.now,
      },
    },

    // ============== CURRENCY & SETTINGS ==============
    currency: {
      type: String,
      default: 'INR',
      enum: ['INR', 'USD', 'EUR', 'GBP', 'AUD'],
    },
    lockedBalance: {
      type: Number,
      default: 0,
      min: 0,
    },
    availableBalance: {
      type: Number,
      default: 0,
    },

    // ============== WALLET STATUS ==============
    status: {
      type: String,
      enum: ['active', 'inactive', 'suspended', 'closed', 'dormant'],
      default: 'active',
    },
    statusReason: String,
    suspendedAt: Date,
    suspendedReason: String,
    suspendedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
    },
    closedAt: Date,
    closedReason: String,
    closedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
    },

    // ============== TRANSACTION HISTORY ==============
    transactions: [
      {
        _id: {
          type: mongoose.Schema.Types.ObjectId,
          default: () => new mongoose.Types.ObjectId(),
        },
        transactionId: String,
        type: {
          type: String,
          enum: [
            'credit',
            'debit',
            'refund',
            'reversal',
            'adjustment',
            'fee',
            'interest',
          ],
          required: true,
        },
        amount: {
          type: Number,
          required: true,
        },
        description: String,
        relatedOrder: {
          type: mongoose.Schema.Types.ObjectId,
          ref: 'Order',
        },
        relatedTransaction: {
          type: mongoose.Schema.Types.ObjectId,
          ref: 'Transaction',
        },
        balanceBefore: Number,
        balanceAfter: Number,
        status: {
          type: String,
          enum: ['pending', 'completed', 'failed', 'reversed'],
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
        notes: String,
        metadata: mongoose.Schema.Types.Mixed,
      },
    ],

    // ============== PAYMENT METHODS ==============
    paymentMethods: [
      {
        _id: {
          type: mongoose.Schema.Types.ObjectId,
          default: () => new mongoose.Types.ObjectId(),
        },
        methodId: String,
        methodType: {
          type: String,
          enum: [
            'bank_account',
            'credit_card',
            'debit_card',
            'upi',
            'net_banking',
          ],
        },
        isDefault: {
          type: Boolean,
          default: false,
        },
        isVerified: {
          type: Boolean,
          default: false,
        },
        bankDetails: {
          bankName: String,
          accountNumber: String, // Last 4 digits only
          accountHolderName: String,
          ifscCode: String,
          accountType: {
            type: String,
            enum: ['savings', 'current'],
          },
        },
        cardDetails: {
          cardNumber: String, // Last 4 digits only
          cardHolderName: String,
          expiryMonth: String,
          expiryYear: String,
          cardType: {
            type: String,
            enum: ['visa', 'mastercard', 'amex', 'rupay'],
          },
        },
        upiDetails: {
          upiId: String,
          isVerified: Boolean,
        },
        addedAt: {
          type: Date,
          default: Date.now,
        },
        verifiedAt: Date,
        removedAt: Date,
      },
    ],

    // ============== TOPUP MANAGEMENT ==============
    topups: [
      {
        _id: {
          type: mongoose.Schema.Types.ObjectId,
          default: () => new mongoose.Types.ObjectId(),
        },
        topupId: String,
        amount: {
          type: Number,
          required: true,
        },
        paymentMethod: String,
        transactionId: String,
        status: {
          type: String,
          enum: ['initiated', 'processing', 'completed', 'failed', 'refunded'],
          default: 'initiated',
        },
        initiatedAt: {
          type: Date,
          default: Date.now,
        },
        completedAt: Date,
        failureReason: String,
        refundStatus: {
          type: String,
          enum: ['not_initiated', 'processing', 'completed'],
          default: 'not_initiated',
        },
        refundedAmount: Number,
        refundedAt: Date,
      },
    ],

    // ============== REWARDS & LOYALTY ==============
    rewards: {
      totalPointsEarned: {
        type: Number,
        default: 0,
      },
      totalPointsSpent: {
        type: Number,
        default: 0,
      },
      currentPoints: {
        type: Number,
        default: 0,
      },
      pointsExpiryDate: Date,
      membershipTier: {
        type: String,
        enum: ['bronze', 'silver', 'gold', 'diamond'],
        default: 'bronze',
      },
      tierUpgradedAt: Date,
      tierBenefits: {
        cashbackPercentage: {
          type: Number,
          default: 0,
        },
        pointsMultiplier: {
          type: Number,
          default: 1,
        },
        monthlyBonus: {
          type: Number,
          default: 0,
        },
      },
    },

    // ============== REFERRAL PROGRAM ==============
    referral: {
      referralCode: {
        type: String,
        unique: true,
        sparse: true,
      },
      referralLink: String,
      totalReferrals: {
        type: Number,
        default: 0,
      },
      successfulReferrals: {
        type: Number,
        default: 0,
      },
      totalReferralEarnings: {
        type: Number,
        default: 0,
      },
      referredBy: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
      },
      referralBonus: {
        type: Number,
        default: 0,
      },
      referralBonusCredited: {
        type: Boolean,
        default: false,
      },
      referralBonusCreditedAt: Date,
    },

    // ============== CASHBACK & OFFERS ==============
    cashback: {
      totalCashbackEarned: {
        type: Number,
        default: 0,
      },
      totalCashbackUsed: {
        type: Number,
        default: 0,
      },
      currentCashbackBalance: {
        type: Number,
        default: 0,
      },
      cashbackPercentage: {
        type: Number,
        default: 0,
      },
      activeCashbackOffers: [
        {
          offerId: mongoose.Schema.Types.ObjectId,
          cashbackPercentage: Number,
          validFrom: Date,
          validUntil: Date,
        },
      ],
    },

    // ============== LIMITS & RESTRICTIONS ==============
    limits: {
      dailyTopupLimit: {
        type: Number,
        default: 100000,
      },
      monthlyTopupLimit: {
        type: Number,
        default: 1000000,
      },
      dailyTransactionLimit: {
        type: Number,
        default: 50000,
      },
      monthlyTransactionLimit: {
        type: Number,
        default: 500000,
      },
      minimumTopupAmount: {
        type: Number,
        default: 100,
      },
      maximumTopupAmount: {
        type: Number,
        default: 100000,
      },
      remainingDailyLimit: Number,
      remainingMonthlyLimit: Number,
      lastLimitResetDate: Date,
    },

    // ============== KYC & VERIFICATION ==============
    kyc: {
      kycStatus: {
        type: String,
        enum: ['not_initiated', 'pending', 'verified', 'rejected', 'suspended'],
        default: 'not_initiated',
      },
      kycVerifiedAt: Date,
      kycVerifiedBy: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
      },
      kycRejectionReason: String,
      aadharVerified: {
        type: Boolean,
        default: false,
      },
      panVerified: {
        type: Boolean,
        default: false,
      },
      bankAccountVerified: {
        type: Boolean,
        default: false,
      },
      documentVerificationDetails: {
        aadharNumber: String, // Encrypted, last 4 digits only
        panNumber: String,    // Last 4 digits only
        verificationDate: Date,
      },
    },

    // ============== SECURITY & FRAUD ==============
    security: {
      lastLogin: Date,
      lastTransaction: Date,
      failedLoginAttempts: {
        type: Number,
        default: 0,
      },
      isLockedDueToFailedAttempts: {
        type: Boolean,
        default: false,
      },
      lockedUntil: Date,
      suspiciousActivityDetected: {
        type: Boolean,
        default: false,
      },
      suspiciousActivityReason: String,
      ipWhitelist: [String],
      deviceFingerprints: [String],
      passwordLastChanged: Date,
      twoFactorEnabled: {
        type: Boolean,
        default: false,
      },
      twoFactorMethod: {
        type: String,
        enum: ['sms', 'email', 'authenticator', 'none'],
        default: 'none',
      },
    },

    // ============== WITHDRAWAL & SETTLEMENT ==============
    withdrawal: {
      isWithdrawalEnabled: {
        type: Boolean,
        default: false,
      },
      withdrawalMethod: {
        type: String,
        enum: ['bank_transfer', 'check', 'wire', 'neft', 'rtgs', 'imps'],
      },
      pendingWithdrawals: {
        type: Number,
        default: 0,
      },
      totalWithdrawn: {
        type: Number,
        default: 0,
      },
      lastWithdrawalDate: Date,
      withdrawalRequests: [
        {
          _id: false,
          requestId: String,
          amount: Number,
          status: {
            type: String,
            enum: [
              'requested',
              'approved',
              'processing',
              'completed',
              'failed',
              'rejected',
          ],
          },
          requestedAt: Date,
          processedAt: Date,
          completedAt: Date,
          failureReason: String,
          bankReference: String,
        },
      ],
    },

    // ============== FREEZE & HOLDS ==============
    freezeHolds: [
      {
        _id: false,
        freezeId: String,
        type: {
          type: String,
          enum: ['dispute', 'fraud_investigation', 'compliance', 'manual'],
        },
        amount: Number,
        reason: String,
        freezeReason: String,
        frozenAt: {
          type: Date,
          default: Date.now,
        },
        frozenBy: {
          type: mongoose.Schema.Types.ObjectId,
          ref: 'User',
        },
        unfreezedAt: Date,
        unfreezedBy: {
          type: mongoose.Schema.Types.ObjectId,
          ref: 'User',
        },
      },
    ],

    // ============== RECURRING PAYMENTS ==============
    recurringPayments: [
      {
        _id: false,
        subscriptionId: String,
        name: String,
        amount: Number,
        frequency: {
          type: String,
          enum: ['daily', 'weekly', 'monthly', 'yearly'],
        },
        nextPaymentDate: Date,
        lastPaymentDate: Date,
        isActive: {
          type: Boolean,
          default: true,
        },
        createdAt: {
          type: Date,
          default: Date.now,
        },
        cancelledAt: Date,
        failureCount: {
          type: Number,
          default: 0,
        },
      },
    ],

    // ============== BENEFICIARIES ==============
    beneficiaries: [
      {
        _id: false,
        beneficiaryId: String,
        name: String,
        bankDetails: {
          bankName: String,
          accountNumber: String,
          ifscCode: String,
        },
        isVerified: {
          type: Boolean,
          default: false,
        },
        addedAt: {
          type: Date,
          default: Date.now,
        },
        removedAt: Date,
      },
    ],

    // ============== NOTIFICATIONS & PREFERENCES ==============
    preferences: {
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
      lowBalanceAlert: {
        type: Boolean,
        default: true,
      },
      lowBalanceThreshold: {
        type: Number,
        default: 1000,
      },
      statementFrequency: {
        type: String,
        enum: ['daily', 'weekly', 'monthly'],
        default: 'monthly',
      },
      autoTopup: {
        enabled: {
          type: Boolean,
          default: false,
        },
        triggerBalance: Number,
        topupAmount: Number,
      },
    },

    // ============== STATEMENTS & REPORTS ==============
    statements: [
      {
        _id: false,
        statementId: String,
        period: String, // e.g., "2024-01"
        startDate: Date,
        endDate: Date,
        openingBalance: Number,
        closingBalance: Number,
        totalCredit: Number,
        totalDebit: Number,
        totalTransactions: Number,
        generatedAt: {
          type: Date,
          default: Date.now,
        },
        url: String,
      },
    ],

    // ============== METADATA & TRACKING ==============
    metadata: {
      source: {
        type: String,
        enum: ['web', 'mobile_app', 'api'],
        default: 'web',
      },
      createdFrom: {
        ipAddress: String,
        deviceType: String,
        userAgent: String,
      },
      tags: [String],
      notes: String,
    },

    // ============== AUDIT & COMPLIANCE ==============
    audit: {
      createdBy: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
      },
      lastModifiedBy: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
      },
      lastModifiedAt: Date,
      auditLog: [
        {
          _id: false,
          action: String,
          performedBy: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'User',
          },
          timestamp: {
            type: Date,
            default: Date.now,
          },
          changes: mongoose.Schema.Types.Mixed,
          notes: String,
        },
      ],
    },

    // ============== SOFT DELETE ==============
    isDeleted: {
      type: Boolean,
      default: false,
    },
    deletedAt: Date,
    deletedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
    },
  },
  {
    timestamps: true,
    toJSON: { virtuals: true },
    toObject: { virtuals: true },
  }
);

// ============== VIRTUALS ==============
walletSchema.virtual('isActive').get(function () {
  return this.status === 'active';
});

walletSchema.virtual('isSuspended').get(function () {
  return this.status === 'suspended';
});

walletSchema.virtual('isClosed').get(function () {
  return this.status === 'closed';
});

walletSchema.virtual('netBalance').get(function () {
  return this.balance.currentBalance - this.lockedBalance;
});

walletSchema.virtual('canWithdraw').get(function () {
  return (
    this.isActive &&
    this.withdrawal.isWithdrawalEnabled &&
    this.kyc.kycStatus === 'verified' &&
    this.netBalance > 0
  );
});

walletSchema.virtual('totalFrozen').get(function () {
  return this.freezeHolds.reduce((sum, hold) => sum + (hold.amount || 0), 0);
});

// ============== INDEXES FOR PERFORMANCE ==============
walletSchema.index({ status: 1 });
walletSchema.index({ 'kyc.kycStatus': 1 });
walletSchema.index({ createdAt: -1 });
walletSchema.index({ 'balance.currentBalance': 1 });
walletSchema.index({ ownerEmail: 1 });
walletSchema.index({ isDeleted: 1 });

// ============== PRE-SAVE MIDDLEWARE ==============

// Admin Development Wallet Initialization Marker
// Admin wallets are automatically initialized with 1,000,000 INR in development mode.

// Generate unique wallet ID
walletSchema.pre('save', async function () {
  if (!this.isNew || this.walletId) return;

  const walletCount = await this.constructor.countDocuments();
  const date = new Date();
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  const sequence = String(walletCount + 1).padStart(6, '0');
  const random = Math.random().toString(36).substring(2, 5).toUpperCase();

  this.walletId = `WAL-${year}${month}${day}-${sequence}-${random}`;
});

// Recalculate available balance and reset daily limits if needed
walletSchema.pre('save', function () {
  this.availableBalance = Math.max(
    0,
    this.balance.currentBalance - this.lockedBalance
  );

  const today = new Date();
  today.setHours(0, 0, 0, 0);

  if (
    !this.limits.lastLimitResetDate ||
    this.limits.lastLimitResetDate.getDate() !== today.getDate()
  ) {
    this.limits.remainingDailyLimit = this.limits.dailyTransactionLimit;
    this.limits.lastLimitResetDate = new Date();
  }

  this.limits.remainingMonthlyLimit = this.limits.monthlyTransactionLimit;
  this.audit.lastModifiedAt = new Date();
});

// ============== INSTANCE METHODS ==============

// Add credit to wallet
walletSchema.methods.addCredit = async function (
  amount,
  description = '',
  performedBy,
  relatedOrder = null,
  type = 'credit'
) {
  if (amount <= 0) throw new Error('Amount must be greater than 0');

  const previousBalance = this.balance.currentBalance;

  this.balance.currentBalance += amount;
  this.balance.totalEarned += amount;

  this.transactions.push({
    transactionId: `TXN-${Date.now()}-${Math.random().toString(36).substring(7)}`,
    type,
    amount,
    description,
    relatedOrder,
    balanceBefore: previousBalance,
    balanceAfter: this.balance.currentBalance,
    status: 'completed',
    performedBy,
    performedAt: new Date(),
  });

  this.balance.lastBalanceUpdate = new Date();

  this.audit.auditLog.push({
    action: `credit_added_${amount}`,
    performedBy,
    timestamp: new Date(),
    notes: description,
  });

  return this.save();
};

// Deduct from wallet
walletSchema.methods.deductAmount = async function (
  amount,
  description = '',
  performedBy,
  relatedOrder = null
) {
  if (amount <= 0) throw new Error('Amount must be greater than 0');
  if (this.balance.currentBalance < amount) {
    throw new Error('Insufficient balance');
  }

  const previousBalance = this.balance.currentBalance;

  this.balance.currentBalance -= amount;
  this.balance.totalSpent += amount;

  this.transactions.push({
    transactionId: `TXN-${Date.now()}-${Math.random().toString(36).substring(7)}`,
    type: 'debit',
    amount,
    description,
    relatedOrder,
    balanceBefore: previousBalance,
    balanceAfter: this.balance.currentBalance,
    status: 'completed',
    performedBy,
    performedAt: new Date(),
  });

  this.balance.lastBalanceUpdate = new Date();

  this.audit.auditLog.push({
    action: `debit_${amount}`,
    performedBy,
    timestamp: new Date(),
    notes: description,
  });

  return this.save();
};

// Add refund
walletSchema.methods.addRefund = async function (
  amount,
  reason = '',
  performedBy,
  relatedOrder
) {
  return this.addCredit(
    amount,
    `Refund - ${reason}`,
    performedBy,
    relatedOrder,
    'refund'
  );
};

// Lock balance (for dispute/pending)
walletSchema.methods.lockBalance = async function (
  amount,
  reason = '',
  lockedBy
) {
  if (amount <= 0) throw new Error('Amount must be greater than 0');
  if (this.balance.currentBalance < amount) {
    throw new Error('Insufficient balance to lock');
  }

  this.lockedBalance += amount;

  this.audit.auditLog.push({
    action: 'balance_locked',
    performedBy: lockedBy,
    timestamp: new Date(),
    notes: `Locked ${amount}. Reason: ${reason}`,
  });

  return this.save();
};

// Unlock balance
walletSchema.methods.unlockBalance = async function (
  amount,
  reason = '',
  unlockedBy
) {
  if (amount <= 0) throw new Error('Amount must be greater than 0');
  if (this.lockedBalance < amount) {
    throw new Error('Cannot unlock more than locked amount');
  }

  this.lockedBalance -= amount;

  this.audit.auditLog.push({
    action: 'balance_unlocked',
    performedBy: unlockedBy,
    timestamp: new Date(),
    notes: `Unlocked ${amount}. Reason: ${reason}`,
  });

  return this.save();
};

// Add freeze hold
walletSchema.methods.addFreezeHold = async function (
  amount,
  type,
  reason,
  frozenBy
) {
  const freezeId = `FRZ-${Date.now()}`;

  this.freezeHolds.push({
    freezeId,
    type,
    amount,
    reason,
    frozenAt: new Date(),
    frozenBy,
  });

  this.audit.auditLog.push({
    action: 'freeze_hold_added',
    performedBy: frozenBy,
    timestamp: new Date(),
    notes: `Freeze hold ${freezeId} for ${amount}. Reason: ${reason}`,
  });

  return this.save();
};

// Remove freeze hold
walletSchema.methods.removeFreezeHold = async function (freezeId, unfreezedBy) {
  const freeze = this.freezeHolds.find((f) => f.freezeId === freezeId);

  if (!freeze) throw new Error('Freeze hold not found');

  freeze.unfreezedAt = new Date();
  freeze.unfreezedBy = unfreezedBy;

  this.audit.auditLog.push({
    action: 'freeze_hold_removed',
    performedBy: unfreezedBy,
    timestamp: new Date(),
    notes: `Freeze hold ${freezeId} removed`,
  });

  return this.save();
};

// Add payment method
walletSchema.methods.addPaymentMethod = async function (methodData) {
  const methodId = `PM-${Date.now()}`;

  this.paymentMethods.push({
    methodId,
    ...methodData,
    addedAt: new Date(),
  });

  this.audit.auditLog.push({
    action: 'payment_method_added',
    timestamp: new Date(),
    notes: `Payment method ${methodId} added`,
  });

  return this.save();
};

// Remove payment method
walletSchema.methods.removePaymentMethod = async function (methodId) {
  const method = this.paymentMethods.find((m) => m.methodId === methodId);

  if (!method) throw new Error('Payment method not found');

  method.removedAt = new Date();

  this.audit.auditLog.push({
    action: 'payment_method_removed',
    timestamp: new Date(),
    notes: `Payment method ${methodId} removed`,
  });

  return this.save();
};

// Set default payment method
walletSchema.methods.setDefaultPaymentMethod = async function (methodId) {
  this.paymentMethods.forEach((method) => {
    method.isDefault = method.methodId === methodId;
  });

  return this.save();
};

// Initiate topup
walletSchema.methods.initiateTopup = async function (
  amount,
  paymentMethod,
  initiatedBy
) {
  if (amount < this.limits.minimumTopupAmount) {
    throw new Error(
      `Minimum topup amount is ${this.limits.minimumTopupAmount}`
    );
  }

  if (amount > this.limits.maximumTopupAmount) {
    throw new Error(
      `Maximum topup amount is ${this.limits.maximumTopupAmount}`
    );
  }

  const topupId = `TUP-${Date.now()}`;

  this.topups.push({
    topupId,
    amount,
    paymentMethod,
    status: 'initiated',
    initiatedAt: new Date(),
  });

  this.audit.auditLog.push({
    action: 'topup_initiated',
    performedBy: initiatedBy,
    timestamp: new Date(),
    notes: `Topup ${topupId} for ${amount} initiated`,
  });

  return this.save();
};

// Complete topup
walletSchema.methods.completeTopup = async function (
  topupId,
  transactionId,
  completedBy
) {
  const topup = this.topups.find((t) => t.topupId === topupId);

  if (!topup) throw new Error('Topup not found');

  topup.status = 'completed';
  topup.transactionId = transactionId;
  topup.completedAt = new Date();

  await this.addCredit(
    topup.amount,
    `Wallet topup ${topupId}`,
    completedBy,
    null,
    'credit'
  );

  return this.save();
};

// Request withdrawal
walletSchema.methods.requestWithdrawal = async function (
  amount,
  withdrawalMethod,
  requestedBy
) {
  if (!this.canWithdraw) {
    throw new Error('Wallet is not eligible for withdrawal');
  }

  if (amount > this.netBalance) {
    throw new Error('Insufficient balance for withdrawal');
  }

  const requestId = `WTH-${Date.now()}`;

  this.withdrawal.withdrawalRequests.push({
    requestId,
    amount,
    status: 'requested',
    requestedAt: new Date(),
  });

  this.withdrawal.pendingWithdrawals += amount;
  this.lockedBalance += amount;

  this.audit.auditLog.push({
    action: 'withdrawal_requested',
    performedBy: requestedBy,
    timestamp: new Date(),
    notes: `Withdrawal request ${requestId} for ${amount}`,
  });

  return this.save();
};

// Approve withdrawal
walletSchema.methods.approveWithdrawal = async function (requestId, approvedBy) {
  const request = this.withdrawal.withdrawalRequests.find(
    (r) => r.requestId === requestId
  );

  if (!request) throw new Error('Withdrawal request not found');

  request.status = 'approved';

  this.audit.auditLog.push({
    action: 'withdrawal_approved',
    performedBy: approvedBy,
    timestamp: new Date(),
    notes: `Withdrawal request ${requestId} approved`,
  });

  return this.save();
};

// Complete withdrawal
walletSchema.methods.completeWithdrawal = async function (
  requestId,
  bankReference,
  completedBy
) {
  const request = this.withdrawal.withdrawalRequests.find(
    (r) => r.requestId === requestId
  );

  if (!request) throw new Error('Withdrawal request not found');

  request.status = 'completed';
  request.completedAt = new Date();
  request.bankReference = bankReference;

  this.balance.currentBalance -= request.amount;
  this.balance.totalSpent += request.amount;
  this.withdrawal.pendingWithdrawals -= request.amount;
  this.lockedBalance -= request.amount;
  this.withdrawal.totalWithdrawn += request.amount;
  this.withdrawal.lastWithdrawalDate = new Date();

  this.audit.auditLog.push({
    action: 'withdrawal_completed',
    performedBy: completedBy,
    timestamp: new Date(),
    notes: `Withdrawal ${requestId} completed. Reference: ${bankReference}`,
  });

  return this.save();
};

// Suspend wallet
walletSchema.methods.suspendWallet = async function (reason, suspendedBy) {
  this.status = 'suspended';
  this.suspendedAt = new Date();
  this.suspendedReason = reason;
  this.suspendedBy = suspendedBy;

  this.audit.auditLog.push({
    action: 'wallet_suspended',
    performedBy: suspendedBy,
    timestamp: new Date(),
    notes: `Wallet suspended. Reason: ${reason}`,
  });

  return this.save();
};

// Activate wallet
walletSchema.methods.activateWallet = async function (activatedBy) {
  this.status = 'active';
  this.suspendedAt = null;
  this.suspendedReason = null;

  this.audit.auditLog.push({
    action: 'wallet_activated',
    performedBy: activatedBy,
    timestamp: new Date(),
    notes: 'Wallet activated',
  });

  return this.save();
};

// Add referral bonus
walletSchema.methods.addReferralBonus = async function (bonus, bonusEarnedBy) {
  this.referral.referralBonus = bonus;
  this.referral.referralBonusCredited = true;
  this.referral.referralBonusCreditedAt = new Date();

  await this.addCredit(bonus, 'Referral bonus', bonusEarnedBy, null, 'credit');

  return this.save();
};

// Get wallet summary
walletSchema.methods.getWalletSummary = function () {
  return {
    walletId: this.walletId,
    owner: this.ownerEmail,
    status: this.status,
    balance: this.balance.currentBalance,
    availableBalance: this.availableBalance,
    lockedBalance: this.lockedBalance,
    totalEarned: this.balance.totalEarned,
    totalSpent: this.balance.totalSpent,
    currency: this.currency,
    kycStatus: this.kyc.kycStatus,
    rewards: {
      points: this.rewards.currentPoints,
      tier: this.rewards.membershipTier,
    },
  };
};

// Soft delete wallet
walletSchema.methods.softDelete = async function (userId) {
  this.isDeleted = true;
  this.deletedAt = new Date();
  this.deletedBy = userId;
  this.status = 'closed';

  return this.save();
};

// ============== STATICS ==============

// Find wallet by owner
walletSchema.statics.findByOwner = function (ownerId) {
  return this.findOne({ owner: ownerId, isDeleted: false });
};

// ============== EXPORT MODEL ==============
module.exports = mongoose.model('Wallet', walletSchema);
