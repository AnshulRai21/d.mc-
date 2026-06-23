const mongoose = require('mongoose');

const orderItemSchema = new mongoose.Schema(
  {
    // ============== BASIC ITEM INFORMATION ==============
    itemId: {
      type: String,
      unique: true,
      required: true,
      index: true,
    },
    order: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Order',
      required: [true, 'Order is required'],
      index: true,
    },
    orderId: String,
    orderNumber: String,

    // ============== PRODUCT INFORMATION ==============
    product: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Product',
      required: [true, 'Product is required'],
      index: true,
    },
    productName: {
      type: String,
      required: true,
    },
    productImage: String,
    productDescription: String,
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
      required: true,
    },
    sku: {
      type: String,
      required: true,
      index: true,
    },
    category: {
      type: String,
    },
    categoryName: String,

    // ============== VENDOR INFORMATION ==============
    vendor: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    vendorName: {
      type: String,
      required: true,
    },
    vendorEmail: String,
    vendorStore: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Store',
    },
    vendorRating: Number,

    // ============== CUSTOMER INFORMATION ==============
    customer: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    customerEmail: String,
    customerName: String,

    // ============== QUANTITY & PRICING ==============
    quantity: {
      type: Number,
      required: [true, 'Quantity is required'],
      min: [1, 'Quantity must be at least 1'],
      default: 1,
    },
    unitPrice: {
      type: Number,
      required: [true, 'Unit price is required'],
      min: [0, 'Price cannot be negative'],
    },
    originalPrice: {
      type: Number,
      required: true,
    },
    subtotal: {
      type: Number,
      required: true,
    },
    currency: {
      type: String,
      default: 'INR',
      enum: ['USD', 'EUR', 'GBP', 'INR', 'AUD', 'CAD', 'JPY', 'CNY'],
    },

    // ============== DISCOUNTS ==============
    discount: {
      hasDiscount: {
        type: Boolean,
        default: false,
      },
      discountType: {
        type: String,
        enum: ['percentage', 'fixed', 'bogo', 'tiered'],
      },
      discountValue: Number,
      discountAmount: {
        type: Number,
        default: 0,
      },
      discountReason: {
        type: String,
        enum: [
          'seasonal_sale',
          'flash_sale',
          'clearance',
          'bundle_deal',
          'loyalty_discount',
          'vendor_promotion',
          'platform_promotion',
          'bulk_discount',
          'first_purchase',
          'referral_discount',
        ],
      },
    },

    // ============== COUPON & PROMOTION ==============
    coupon: {
      applied: {
        type: Boolean,
        default: false,
      },
      couponCode: String,
      couponId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Coupon',
      },
      couponDiscount: {
        type: Number,
        default: 0,
      },
    },
    promotion: {
      applied: {
        type: Boolean,
        default: false,
      },
      promotionId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Promotion',
      },
      promotionName: String,
      promotionDiscount: {
        type: Number,
        default: 0,
      },
    },

    // ============== TAX ==============
    tax: {
      taxable: {
        type: Boolean,
        default: true,
      },
      taxRate: {
        type: Number,
        default: 0,
      },
      taxAmount: {
        type: Number,
        default: 0,
      },
      taxCategory: String,
      taxId: String,
    },

    // ============== ITEM TOTAL ==============
    totalDiscount: {
      type: Number,
      default: 0,
    },
    totalWithoutTax: {
      type: Number,
      required: true,
    },
    total: {
      type: Number,
      required: true,
    },

    // ============== ITEM STATUS ==============
    status: {
      type: String,
      enum: [
        'pending',
        'confirmed',
        'processing',
        'packed',
        'shipped',
        'in_transit',
        'out_for_delivery',
        'delivered',
        'digital_delivered',
        'completed',
        'cancelled',
        'refunded',
        'returned',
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
        notes: String,
      },
    ],
    lastStatusUpdate: Date,

    // ============== PRODUCT ATTRIBUTES ==============
    attributes: [
      {
        _id: false,
        name: {
          type: String,
          required: true,
        },
        value: {
          type: String,
          required: true,
        },
        skuVariant: String,
      },
    ],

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
      shippingCost: {
        type: Number,
        default: 0,
      },
      shippingAddress: {
        fullName: String,
        email: String,
        phone: String,
        street: String,
        city: String,
        state: String,
        postalCode: String,
        country: String,
      },
      shippingNotes: String,
      shippingStatus: {
        type: String,
        enum: [
          'pending',
          'label_created',
          'picked_up',
          'in_transit',
          'out_for_delivery',
          'delivered',
          'failed',
          'returned',
        ],
        default: 'pending',
      },
      weight: Number,
      dimensions: {
        length: Number,
        width: Number,
        height: Number,
      },
    },

    // ============== DIGITAL DELIVERY ==============
    digitalDelivery: {
      isDigital: {
        type: Boolean,
        default: true,
      },
      deliveryKey: String,
      downloadLink: String,
      licenseKey: String,
      activationKey: String,
      expiresAt: Date,
      downloadExpiry: Number, // in days
      maxDownloads: Number,
      currentDownloads: {
        type: Number,
        default: 0,
      },
      downloadedAt: Date,
      deliveredAt: Date,
      deliveryMethod: {
        type: String,
        enum: ['email', 'account_library', 'instant', 'manual'],
        default: 'email',
      },
      deliveryNotes: String,
    },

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
      returnReason: {
        type: String,
        enum: [
          'defective',
          'wrong_item',
          'not_as_described',
          'damaged',
          'changed_mind',
          'duplicate_order',
          'product_discontinued',
          'other',
        ],
      },
      returnNotes: String,
      returnShippingCarrier: String,
      returnShippingTrackingNumber: String,
      returnShippingCost: Number,
      returnReceivedAt: Date,
      refundInitiated: {
        type: Boolean,
        default: false,
      },
      refundInitiatedAt: Date,
      refundCompletedAt: Date,
      refundAmount: Number,
      refundReason: String,
    },

    // ============== WARRANTY & GUARANTEE ==============
    warranty: {
      hasWarranty: {
        type: Boolean,
        default: false,
      },
      warrantyType: {
        type: String,
        enum: ['manufacturer', 'extended', 'accidental_damage', 'none'],
      },
      warrantyMonths: Number,
      warrantyStartDate: Date,
      warrantyEndDate: Date,
      warrantyDocumentUrl: String,
      isWarrantyExpired: Boolean,
    },

    // ============== REVIEWS & FEEDBACK ==============
    review: {
      reviewed: {
        type: Boolean,
        default: false,
      },
      rating: {
        type: Number,
        min: 1,
        max: 5,
      },
      title: String,
      comment: String,
      helpful: {
        type: Number,
        default: 0,
      },
      unhelpful: {
        type: Number,
        default: 0,
      },
      verifiedPurchase: {
        type: Boolean,
        default: true,
      },
      reviewDate: Date,
      reviewImages: [String],
      reviewerName: String,
    },

    // ============== COMMISSION & PAYOUTS ==============
    commission: {
      vendorCommissionPercentage: Number,
      vendorCommissionAmount: Number,
      platformCommissionPercentage: Number,
      platformCommissionAmount: Number,
      vendorEarnings: Number,
      commissionStatus: {
        type: String,
        enum: ['pending', 'calculated', 'on_hold', 'paid', 'disputed'],
        default: 'pending',
      },
      payoutDate: Date,
      referralCommission: Number,
      referralCommissionPaid: {
        type: Boolean,
        default: false,
      },
    },

    // ============== LOYALTY & REWARDS ==============
    loyalty: {
      pointsEarned: {
        type: Number,
        default: 0,
      },
      pointsValue: Number,
      cashbackEarned: {
        type: Number,
        default: 0,
      },
      rewardTierApplied: String,
      membershipBenefitApplied: String,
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
orderItemSchema.virtual('isPending').get(function () {
  return this.status === 'pending';
});

orderItemSchema.virtual('isProcessing').get(function () {
  return ['confirmed', 'processing', 'packed'].includes(this.status);
});

orderItemSchema.virtual('isShipped').get(function () {
  return ['shipped', 'in_transit', 'out_for_delivery'].includes(this.status);
});

orderItemSchema.virtual('isDelivered').get(function () {
  return ['delivered', 'completed'].includes(this.status);
});

orderItemSchema.virtual('isCancelled').get(function () {
  return this.status === 'cancelled';
});

orderItemSchema.virtual('isRefunded').get(function () {
  return this.status === 'refunded';
});

orderItemSchema.virtual('isDigitalDelivered').get(function () {
  return this.status === 'digital_delivered';
});

orderItemSchema.virtual('totalSavings').get(function () {
  return this.totalDiscount;
});

orderItemSchema.virtual('savingsPercentage').get(function () {
  if (this.subtotal === 0) return 0;
  return ((this.totalSavings / this.subtotal) * 100).toFixed(2);
});

orderItemSchema.virtual('daysUntilReturnDeadline').get(function () {
  if (!this.returns.returnDeadlineDate) return 0;
  if (new Date() > new Date(this.returns.returnDeadlineDate)) return 0;
  const now = new Date();
  const deadline = new Date(this.returns.returnDeadlineDate);
  return Math.ceil((deadline - now) / (1000 * 60 * 60 * 24));
});

orderItemSchema.virtual('isReturnable').get(function () {
  if (!this.returns.isReturnable) return false;
  if (this.daysUntilReturnDeadline <= 0) return false;
  return ['delivered', 'completed'].includes(this.status);
});

orderItemSchema.virtual('warrantyActive').get(function () {
  if (!this.warranty.hasWarranty) return false;
  if (!this.warranty.warrantyEndDate) return false;
  return new Date() <= new Date(this.warranty.warrantyEndDate);
});

orderItemSchema.virtual('daysUntilWarrantyExpiry').get(function () {
  if (!this.warrantyActive) return 0;
  const now = new Date();
  const expiry = new Date(this.warranty.warrantyEndDate);
  return Math.ceil((expiry - now) / (1000 * 60 * 60 * 24));
});

// ============== INDEXES FOR PERFORMANCE ==============
orderItemSchema.index({ itemId: 1 });
orderItemSchema.index({ order: 1 });
orderItemSchema.index({ product: 1 });
orderItemSchema.index({ vendor: 1 });
orderItemSchema.index({ customer: 1 });
orderItemSchema.index({ status: 1 });
orderItemSchema.index({ sku: 1 });
orderItemSchema.index({ 'shipping.trackingNumber': 1 });
orderItemSchema.index({ createdAt: -1 });
orderItemSchema.index({ order: 1, status: 1 });
orderItemSchema.index({ vendor: 1, status: 1 });
orderItemSchema.index({ customer: 1, createdAt: -1 });

// ============== PRE-SAVE MIDDLEWARE ==============

// Generate unique item ID
orderItemSchema.pre('save', async function () {
  if (!this.isNew) return;

  const itemCount = await this.constructor.countDocuments();
  const date = new Date();
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  const sequence = String(itemCount + 1).padStart(8, '0');

  this.itemId = `ITEM-${year}${month}${day}-${sequence}`;
});

// Calculate item totals
orderItemSchema.pre('save', function (next) {
  // Calculate subtotal
  if (!this.subtotal) {
    this.subtotal = this.unitPrice * this.quantity;
  }

  // Calculate total discount
  let totalDiscount = 0;
  if (this.discount.hasDiscount) {
    totalDiscount += this.discount.discountAmount || 0;
  }
  if (this.coupon.applied) {
    totalDiscount += this.coupon.couponDiscount || 0;
  }
  if (this.promotion.applied) {
    totalDiscount += this.promotion.promotionDiscount || 0;
  }

  this.totalDiscount = parseFloat(totalDiscount.toFixed(2));

  // Calculate total without tax
  const totalWithoutTax = this.subtotal - this.totalDiscount;
  this.totalWithoutTax = parseFloat(Math.max(0, totalWithoutTax).toFixed(2));

  // Calculate tax
  if (this.tax.taxable && this.tax.taxRate > 0) {
    this.tax.taxAmount = (this.totalWithoutTax * this.tax.taxRate) / 100;
  } else {
    this.tax.taxAmount = 0;
  }
  this.tax.taxAmount = parseFloat(this.tax.taxAmount.toFixed(2));

  // Calculate final total
  this.total = parseFloat((this.totalWithoutTax + this.tax.taxAmount).toFixed(2));

  this.lastStatusUpdate = new Date();
  next();
});

// Set return deadline
orderItemSchema.pre('save', function (next) {
  if (!this.returns.returnDeadlineDate && this.returns.returnDeadlineDays) {
    const deadlineDate = new Date();
    deadlineDate.setDate(deadlineDate.getDate() + this.returns.returnDeadlineDays);
    this.returns.returnDeadlineDate = deadlineDate;
  }

  if (!this.warranty.warrantyStartDate && this.warranty.hasWarranty) {
    this.warranty.warrantyStartDate = new Date();
    const endDate = new Date();
    endDate.setMonth(endDate.getMonth() + this.warranty.warrantyMonths);
    this.warranty.warrantyEndDate = endDate;
  }

  next();
});

// ============== INSTANCE METHODS ==============

// Update item status
orderItemSchema.methods.updateStatus = async function (newStatus, reason = '', updatedBy = 'system') {
  if (this.status === newStatus) return this;

  const oldStatus = this.status;
  this.status = newStatus;
  this.lastStatusUpdate = new Date();

  this.statusHistory.push({
    status: newStatus,
    timestamp: new Date(),
    updatedBy,
    notes: reason,
  });

  return this.save();
};

// ============== EXPORT MODEL ==============
module.exports = mongoose.model('OrderItem', orderItemSchema);
