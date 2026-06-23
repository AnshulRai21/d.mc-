const mongoose = require('mongoose');

const orderSchema = new mongoose.Schema(
  {
    // ============== BASIC ORDER INFORMATION ==============
    orderId: {
      type: String,
      unique: true,
      required: true,
      index: true,
    },
    orderNumber: {
      type: String,
      unique: true,
      required: true,
    },
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'User is required'],
      index: true,
    },
    userEmail: {
      type: String,
      required: true,
      index: true,
    },
    userName: String,
    userPhone: String,

    // ============== ORDER ITEMS ==============
    items: [
      {
        _id: {
          type: mongoose.Schema.Types.ObjectId,
          default: () => new mongoose.Types.ObjectId(),
        },
        product: {
          type: mongoose.Schema.Types.ObjectId,
          ref: 'Product',
          required: true,
        },
        productName: String,
        productImage: String,
        sku: String,
        vendor: {
          type: mongoose.Schema.Types.ObjectId,
          ref: 'User',
        },
        vendorName: String,
        vendorEmail: String,
        quantity: {
          type: Number,
          required: true,
          min: 1,
        },
        unitPrice: {
          type: Number,
          required: true,
          min: 0,
        },
        totalPrice: {
          type: Number,
          required: true,
          min: 0,
        },
        productType: {
          type: String,
          enum: [
            'game_key',
            'gift_card',
            'subscription',
            'dlc',
            'software_license',
            'merchandise',
            'accessory',
          ],
        },
        itemStatus: {
          type: String,
          enum: [
            'pending',
            'processing',
            'shipped',
            'delivered',
            'returned',
            'refunded',
            'cancelled',
            'digital_delivered',
          ],
          default: 'pending',
        },
        currency: {
          type: String,
          default: 'INR',
        },
        discount: {
          hasDiscount: Boolean,
          discountType: {
            type: String,
            enum: ['percentage', 'fixed'],
          },
          discountValue: Number,
          discountAmount: Number,
        },
        taxRate: Number,
        taxAmount: Number,
        attributes: [
          {
            _id: false,
            name: String,
            value: String,
          },
        ],
        notes: String,
        digitalDelivery: {
          isDigital: Boolean,
          deliveredAt: Date,
          deliveryKey: String,
          downloadLink: String,
          expiresAt: Date,
        },
        commissionSplit: {
          vendorAmount: Number,
          platformAmount: Number,
          vendorCommissionPercentage: Number,
        },
        refund: {
          isRefunded: Boolean,
          refundAmount: Number,
          refundReason: String,
          refundedAt: Date,
        },
      },
    ],

    // ============== ORDER STATUS & TIMELINE ==============
    status: {
      type: String,
      enum: [
        'pending',
        'confirmed',
        'processing',
        'shipped',
        'in_transit',
        'delivered',
        'completed',
        'cancelled',
        'failed',
        'returned',
        'refunded',
        'on_hold',
      ],
      default: 'pending',
      index: true,
    },
    statusHistory: [
      {
        _id: false,
        status: String,
        timestamp: {
          type: Date,
          default: Date.now,
        },
        updatedBy: String,
        reason: String,
        notes: String,
      },
    ],
    lastStatusUpdate: Date,

    // ============== PAYMENT INFORMATION ==============
    payment: {
      method: {
        type: String,
        enum: ['credit_card', 'debit_card', 'paypal', 'stripe', 'razorpay', 'wallet', 'gift_card', 'bank_transfer'],
        required: true,
      },
      status: {
        type: String,
        enum: ['pending', 'processing', 'completed', 'failed', 'cancelled', 'refunded', 'partial_refund'],
        default: 'pending',
      },
      transactionId: String,
      paymentGateway: {
        type: String,
        enum: ['stripe', 'razorpay', 'paypal', 'custom'],
      },
      paymentId: String,
      paidAt: Date,
      paymentProof: String,
      amount: {
        type: Number,
        required: true,
        min: 0,
      },
      currency: {
        type: String,
        default: 'INR',
      },
      refundedAmount: {
        type: Number,
        default: 0,
      },
      refundStatus: {
        type: String,
        enum: ['none', 'pending', 'completed', 'failed'],
        default: 'none',
      },
      failureReason: String,
      retryCount: {
        type: Number,
        default: 0,
      },
      lastRetryAt: Date,
    },

    // ============== PRICING & SUMMARY ==============
    pricing: {
      subtotal: {
        type: Number,
        required: true,
        min: 0,
      },
      itemDiscount: {
        type: Number,
        default: 0,
      },
      couponDiscount: {
        type: Number,
        default: 0,
      },
      promotionDiscount: {
        type: Number,
        default: 0,
      },
      totalDiscount: {
        type: Number,
        default: 0,
      },
      tax: {
        type: Number,
        default: 0,
      },
      shippingCost: {
        type: Number,
        default: 0,
      },
      freeShippingApplied: {
        type: Boolean,
        default: false,
      },
      handlingFee: {
        type: Number,
        default: 0,
      },
      loyaltyPointsUsed: {
        type: Number,
        default: 0,
      },
      walletAmountUsed: {
        type: Number,
        default: 0,
      },
      giftCardUsed: {
        type: Number,
        default: 0,
      },
      total: {
        type: Number,
        required: true,
        min: 0,
      },
      currency: {
        type: String,
        default: 'INR',
      },
    },

    // ============== DISCOUNTS & OFFERS ==============
    discounts: {
      appliedCoupons: [
        {
          couponCode: String,
          couponId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'Coupon',
          },
          discountAmount: Number,
        },
      ],
      appliedPromotions: [
        {
          promotionId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'Promotion',
          },
          discountAmount: Number,
        },
      ],
    },

    shippingAddress: {
      fullName: String,
      mobileNumber: String,
      alternateMobileNumber: String,
      houseNumber: String,
      apartment: String,
      street: String,
      landmark: String,
      city: String,
      state: String,
      country: String,
      postalCode: String,
      addressType: String
    },

    // ============== SHIPPING INFORMATION ==============
    shipping: {
      method: {
        type: String,
        enum: ['standard', 'express', 'overnight', 'local_pickup', 'digital'],
        default: 'digital',
      },
      carrier: String,
      trackingNumber: {
        type: String,
        index: true,
      },
      trackingUrl: String,
      estimatedDeliveryDate: Date,
      actualDeliveryDate: Date,
      shippedAt: Date,
      deliveredAt: Date,
      address: {
        fullName: {
          type: String,
          required: true,
        },
        email: String,
        phone: String,
        street: {
          type: String,
          required: true,
        },
        city: {
          type: String,
          required: true,
        },
        state: String,
        postalCode: {
          type: String,
          required: true,
        },
        country: {
          type: String,
          required: true,
        },
      },
      notes: String,
      shippingStatus: {
        type: String,
        enum: ['pending', 'label_created', 'picked_up', 'in_transit', 'out_for_delivery', 'delivered', 'failed', 'returned'],
        default: 'pending',
      },
    },

    // ============== BILLING INFORMATION ==============
    billing: {
      sameAsShipping: {
        type: Boolean,
        default: true,
      },
      address: {
        fullName: String,
        email: String,
        phone: String,
        street: String,
        city: String,
        state: String,
        postalCode: String,
        country: String,
      },
    },

    // ============== ORDER NOTES & PREFERENCES ==============
    notes: String,
    customerNotes: String,
    internalNotes: String,

    // ============== RETURNS & REFUNDS ==============
    returns: {
      isReturnable: {
        type: Boolean,
        default: true,
      },
      returnDeadlineDays: {
        type: Number,
        default: 30,
      },
      returnDeadlineDate: Date,
      returnRequested: {
        type: Boolean,
        default: false,
      },
      returnRequestedAt: Date,
      returnStatus: {
        type: String,
        enum: ['none', 'requested', 'approved', 'rejected', 'in_transit', 'received', 'completed'],
        default: 'none',
      },
      returnReason: String,
      returnNotes: String,
      returnShippingTrackingNumber: String,
      returnReceivedAt: Date,
      refundInitiated: {
        type: Boolean,
        default: false,
      },
      refundInitiatedAt: Date,
      refundCompletedAt: Date,
      partialRefund: {
        type: Boolean,
        default: false,
      },
      partialRefundAmount: Number,
      refundReason: String,
    },

    // ============== LOYALTY & REWARDS ==============
    loyalty: {
      pointsEarned: {
        type: Number,
        default: 0,
      },
      pointsRedeemed: {
        type: Number,
        default: 0,
      },
      cashbackEarned: {
        type: Number,
        default: 0,
      },
      rewardTierApplied: String,
      membershipBenefit: String,
    },

    // ============== DIGITAL DELIVERY ==============
    digitalDelivery: {
      isDigitalOrder: {
        type: Boolean,
        default: true,
      },
      deliveryKeys: [
        {
          _id: false,
          productId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'Product',
          },
          key: String,
          deliveredAt: Date,
          expiresAt: Date,
          downloadLink: String,
          maxDownloads: Number,
          currentDownloads: {
            type: Number,
            default: 0,
          },
        },
      ],
      deliveredAt: Date,
      downloadExpiry: Number, // in days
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
orderSchema.virtual('isPending').get(function () {
  return this.status === 'pending';
});

orderSchema.virtual('isProcessing').get(function () {
  return this.status === 'processing' || this.status === 'confirmed';
});

orderSchema.virtual('isShipped').get(function () {
  return ['shipped', 'in_transit'].includes(this.status);
});

orderSchema.virtual('isDelivered').get(function () {
  return ['delivered', 'completed'].includes(this.status);
});

orderSchema.virtual('isCancelled').get(function () {
  return this.status === 'cancelled';
});

orderSchema.virtual('isReturned').get(function () {
  return this.status === 'returned';
});

orderSchema.virtual('isRefunded').get(function () {
  return this.status === 'refunded';
});

orderSchema.virtual('totalItems').get(function () {
  return this.items.reduce((sum, item) => sum + item.quantity, 0);
});

orderSchema.virtual('uniqueItems').get(function () {
  return this.items.length;
});

orderSchema.virtual('totalSavings').get(function () {
  return this.pricing.totalDiscount;
});

orderSchema.virtual('savingsPercentage').get(function () {
  if (this.pricing.subtotal === 0) return 0;
  return ((this.totalSavings / this.pricing.subtotal) * 100).toFixed(2);
});

orderSchema.virtual('daysUntilReturnDeadline').get(function () {
  if (!this.returns.returnDeadlineDate) return 0;
  if (new Date() > new Date(this.returns.returnDeadlineDate)) return 0;
  const now = new Date();
  const deadline = new Date(this.returns.returnDeadlineDate);
  return Math.ceil((deadline - now) / (1000 * 60 * 60 * 24));
});

orderSchema.virtual('isReturnable').get(function () {
  if (!this.returns.isReturnable) return false;
  if (this.daysUntilReturnDeadline <= 0) return false;
  return ['delivered', 'completed'].includes(this.status);
});

// ============== INDEXES FOR PERFORMANCE ==============
orderSchema.index({ orderId: 1 });
orderSchema.index({ orderNumber: 1 });
orderSchema.index({ user: 1 });
orderSchema.index({ userEmail: 1 });
orderSchema.index({ status: 1 });
orderSchema.index({ createdAt: -1 });
orderSchema.index({ 'payment.transactionId': 1 });
orderSchema.index({ 'shipping.trackingNumber': 1 });
orderSchema.index({ 'items.vendor': 1 });
orderSchema.index({ 'items.product': 1 });
orderSchema.index({ user: 1, createdAt: -1 });
orderSchema.index({ status: 1, createdAt: -1 });

// ============== PRE-SAVE MIDDLEWARE ==============

// Generate unique order ID and number
orderSchema.pre('save', async function () {
  if (!this.isNew) return;

  const orderCount = await this.constructor.countDocuments();
  const date = new Date();
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  const sequence = String(orderCount + 1).padStart(6, '0');

  this.orderId = `ORD-${year}${month}${day}-${sequence}`;
  this.orderNumber = `#${year}${month}${day}${sequence}`;
});

// Calculate order totals
orderSchema.pre('save', function (next) {
  if (this.items.length === 0) {
    this.pricing.total = 0;
    return next();
  }

  // Calculate subtotal from items
  let subtotal = 0;
  let totalDiscount = 0;
  let totalTax = 0;

  this.items.forEach((item) => {
    subtotal += item.totalPrice;

    if (item.discount && item.discount.hasDiscount) {
      totalDiscount += item.discount.discountAmount || 0;
    }

    if (item.taxAmount) {
      totalTax += item.taxAmount;
    }
  });

  this.pricing.subtotal = parseFloat(subtotal.toFixed(2));
  this.pricing.totalDiscount = parseFloat(totalDiscount.toFixed(2));
  this.pricing.tax = parseFloat(totalTax.toFixed(2));

  // Calculate order total
  let total =
    this.pricing.subtotal -
    this.pricing.totalDiscount +
    this.pricing.tax +
    this.pricing.shippingCost +
    this.pricing.handlingFee -
    this.pricing.loyaltyPointsUsed -
    this.pricing.walletAmountUsed -
    this.pricing.giftCardUsed;

  this.pricing.total = parseFloat(Math.max(0, total).toFixed(2));

  // Set return deadline
  if (!this.returns.returnDeadlineDate) {
    const deadlineDate = new Date();
    deadlineDate.setDate(deadlineDate.getDate() + this.returns.returnDeadlineDays);
    this.returns.returnDeadlineDate = deadlineDate;
  }

  this.lastStatusUpdate = new Date();
  next();
});

// ============== INSTANCE METHODS ==============

// Update order status
orderSchema.methods.updateStatus = async function (newStatus, reason = '', updatedBy = 'system') {
  if (this.status === newStatus) return this;

  const oldStatus = this.status;
  this.status = newStatus;
  this.lastStatusUpdate = new Date();

  this.statusHistory.push({
    status: newStatus,
    timestamp: new Date(),
    updatedBy,
    reason,
  });

  return this.save();
};

// ============== EXPORT MODEL ==============
module.exports = mongoose.model('Order', orderSchema);
