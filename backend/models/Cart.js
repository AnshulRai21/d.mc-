const mongoose = require('mongoose');

const cartSchema = new mongoose.Schema(
  {
    // ============== BASIC CART INFORMATION ==============
    cartId: {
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
    },

    // ============== CART ITEMS ==============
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
        vendor: {
          type: mongoose.Schema.Types.ObjectId,
          ref: 'User',
        },
        vendorName: String,
        sku: String,
        quantity: {
          type: Number,
          required: [true, 'Quantity is required'],
          min: [1, 'Quantity must be at least 1'],
          default: 1,
        },
        price: {
          type: Number,
          required: [true, 'Price is required'],
          min: [0, 'Price cannot be negative'],
        },
        originalPrice: Number,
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
        subtotal: Number, // price * quantity
        total: Number, // subtotal + tax - discount
        appliedCoupon: {
          couponCode: String,
          couponId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'Coupon',
          },
          couponDiscount: Number,
        },
        appliedPromotion: {
          promotionId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'Promotion',
          },
          promotionDiscount: Number,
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
        notes: String,
        addedAt: {
          type: Date,
          default: Date.now,
        },
        expiresAt: Date, // For subscription items
        isAvailable: {
          type: Boolean,
          default: true,
        },
        stockStatus: {
          type: String,
          enum: ['in_stock', 'low_stock', 'out_of_stock', 'pre_order'],
          default: 'in_stock',
        },
        attributes: [
          {
            _id: false,
            name: String,
            value: String,
          },
        ],
      },
    ],

    // ============== CART SUMMARY ==============
    summary: {
      itemCount: {
        type: Number,
        default: 0,
      },
      uniqueItems: {
        type: Number,
        default: 0,
      },
      subtotal: {
        type: Number,
        default: 0,
      },
      totalDiscount: {
        type: Number,
        default: 0,
      },
      totalTax: {
        type: Number,
        default: 0,
      },
      shipping: {
        type: Number,
        default: 0,
      },
      shippingDiscount: {
        type: Number,
        default: 0,
      },
      handlingFee: {
        type: Number,
        default: 0,
      },
      total: {
        type: Number,
        default: 0,
      },
      estimatedTotal: {
        type: Number,
        default: 0,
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
          appliedAt: Date,
        },
      ],
      appliedPromotions: [
        {
          promotionId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'Promotion',
          },
          discountAmount: Number,
          appliedAt: Date,
        },
      ],
      loyaltyPointsUsed: {
        type: Number,
        default: 0,
      },
      loyaltyPointsDiscount: {
        type: Number,
        default: 0,
      },
      walletUsed: {
        type: Number,
        default: 0,
      },
      giftCards: [
        {
          giftCardId: String,
          amount: Number,
          appliedAt: Date,
        },
      ],
    },

    // ============== SHIPPING & DELIVERY ==============
    shipping: {
      method: {
        type: String,
        enum: ['standard', 'express', 'overnight', 'digital'],
        default: 'electronic',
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
        isDefault: Boolean,
      },
      estimatedDeliveryDate: Date,
      shippingCost: {
        type: Number,
        default: 0,
      },
      freeShippingApplied: {
        type: Boolean,
        default: true,
      },
      freeShippingThreshold: Number,
    },

    // ============== BILLING & PAYMENT ==============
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
      preferredPaymentMethod: {
        type: String,
        enum: ['credit_card', 'debit_card', 'paypal', 'stripe', 'razorpay', 'wallet', 'gift_card'],
      },
      notes: String,
    },

    // ============== CART STATUS ==============
    status: {
      type: String,
      enum: ['active', 'abandoned', 'converted', 'expired'],
      default: 'active',
    },
    abandonedReason: String,
    recoveryAttempts: {
      type: Number,
      default: 0,
    },
    lastRecoveryAttempt: Date,
    recoveryEmailSent: {
      type: Boolean,
      default: false,
    },

    // ============== EXPIRY & RETENTION ==============
    expiryDate: Date,
    retentionDays: {
      type: Number,
      default: 30,
    },
    willExpireAt: Date,

    // ============== NOTES & PREFERENCES ==============
    notes: String,
    preferences: {
      saveForLater: {
        type: Boolean,
        default: false,
      },
      notifyOnPriceChange: {
        type: Boolean,
        default: true,
      },
      notifyOnStockChange: {
        type: Boolean,
        default: true,
      },
      isGift: {
        type: Boolean,
        default: false,
      },
      giftMessage: String,
      giftWrappingRequired: {
        type: Boolean,
        default: false,
      },
      giftWrappingCost: Number,
    },

    // ============== SESSIONS & TRACKING ==============
    sessions: [
      {
        _id: false,
        sessionId: String,
        ipAddress: String,
        userAgent: String,
        deviceType: {
          type: String,
          enum: ['desktop', 'mobile', 'tablet'],
        },
        timestamp: {
          type: Date,
          default: Date.now,
        },
      },
    ],

    // ============== CART HISTORY ==============
    history: [
      {
        _id: false,
        action: {
          type: String,
          enum: [
            'item_added',
            'item_removed',
            'quantity_updated',
            'coupon_applied',
            'coupon_removed',
            'promotion_applied',
            'shipping_updated',
            'billing_updated',
            'status_changed',
          ],
        },
        itemId: mongoose.Schema.Types.ObjectId,
        changes: mongoose.Schema.Types.Mixed,
        timestamp: {
          type: Date,
          default: Date.now,
        },
      },
    ],

    // ============== ABANDONED CART ANALYTICS ==============
    abandonmentAnalytics: {
      abandonedAt: Date,
      cartValueAtAbandonment: Number,
      potentialLoss: Number,
      recoveryEmailOpened: {
        type: Boolean,
        default: false,
      },
      recoveryEmailOpenedAt: Date,
      recoveryEmailClicked: {
        type: Boolean,
        default: false,
      },
      recoveryEmailClickedAt: Date,
      recoveryStatus: {
        type: String,
        enum: ['pending', 'recovered', 'lost', 'partial_recovery'],
      },
    },

    // ============== METADATA ==============
    metadata: {
      source: {
        type: String,
        enum: ['web', 'mobile_app', 'api', 'admin'],
        default: 'web',
      },
      referrerUrl: String,
      utm: {
        source: String,
        medium: String,
        campaign: String,
      },
      lastModified: {
        type: Date,
        default: Date.now,
      },
      lastModifiedBy: String,
    },

    // ============== SOFT DELETE ==============
    isDeleted: {
      type: Boolean,
      default: false,
    },
    deletedAt: Date,
  },
  {
    timestamps: true,
    toJSON: { virtuals: true },
    toObject: { virtuals: true },
  }
);

// ============== VIRTUALS ==============
cartSchema.virtual('isAbandoned').get(function () {
  return this.status === 'abandoned';
});

cartSchema.virtual('isEmpty').get(function () {
  return this.items.length === 0;
});

cartSchema.virtual('itemsValue').get(function () {
  return this.items.reduce((sum, item) => sum + (item.total || 0), 0);
});

cartSchema.virtual('totalQuantity').get(function () {
  return this.items.reduce((sum, item) => sum + item.quantity, 0);
});

cartSchema.virtual('isExpired').get(function () {
  if (!this.expiryDate) return false;
  return new Date() > new Date(this.expiryDate);
});

cartSchema.virtual('daysUntilExpiry').get(function () {
  if (!this.expiryDate || this.isExpired) return 0;
  const now = new Date();
  const expiry = new Date(this.expiryDate);
  return Math.ceil((expiry - now) / (1000 * 60 * 60 * 24));
});

cartSchema.virtual('hasAppliedOffers').get(function () {
  return (
    this.discounts.appliedCoupons.length > 0 ||
    this.discounts.appliedPromotions.length > 0
  );
});

// ============== INDEXES FOR PERFORMANCE ==============
cartSchema.index({ user: 1 });
cartSchema.index({ userEmail: 1 });
cartSchema.index({ status: 1 });
cartSchema.index({ createdAt: -1 });
cartSchema.index({ expiryDate: 1 });
cartSchema.index({ 'items.product': 1 });
cartSchema.index({ user: 1, status: 1 });

// ============== PRE-SAVE MIDDLEWARE ==============

// Generate unique cart ID
cartSchema.pre('save', async function () {
  if (!this.isNew) return;

  const cartCount = await this.constructor.countDocuments();
  const date = new Date();
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  const sequence = String(cartCount + 1).padStart(8, '0');

  this.cartId = `CART-${year}${month}${day}-${sequence}`;
});

// Recalculate cart summary
cartSchema.pre('save', function (next) {
  if (this.items.length === 0) {
    this.summary = {
      itemCount: 0,
      uniqueItems: 0,
      subtotal: 0,
      totalDiscount: 0,
      totalTax: 0,
      shipping: 0,
      shippingDiscount: 0,
      handlingFee: 0,
      total: 0,
      estimatedTotal: 0,
      currency: this.summary.currency || 'INR',
    };
    return next();
  }

  // Calculate item-level totals
  this.items.forEach((item) => {
    if (!item.subtotal) {
      item.subtotal = item.price * item.quantity;
    }

    let itemTotal = item.subtotal;

    // Apply item-level discount
    if (item.discount && item.discount.hasDiscount) {
      if (item.discount.discountType === 'percentage') {
        item.discount.discountAmount = (item.subtotal * item.discount.discountValue) / 100;
      }
      itemTotal -= item.discount.discountAmount || 0;
    }

    // Apply item-level coupon
    if (item.appliedCoupon) {
      itemTotal -= item.appliedCoupon.couponDiscount || 0;
    }

    // Apply item-level promotion
    if (item.appliedPromotion) {
      itemTotal -= item.appliedPromotion.promotionDiscount || 0;
    }

    // Calculate tax
    if (item.taxRate) {
      item.taxAmount = (itemTotal * item.taxRate) / 100;
      itemTotal += item.taxAmount;
    }

    item.total = parseFloat(itemTotal.toFixed(2));
  });

  // Calculate cart summary
  const subtotal = this.items.reduce((sum, item) => sum + (item.subtotal || 0), 0);
  const totalDiscount = this.items.reduce(
    (sum, item) =>
      sum +
      (item.discount?.discountAmount || 0) +
      (item.appliedCoupon?.couponDiscount || 0) +
      (item.appliedPromotion?.promotionDiscount || 0),
    0
  );
  const totalTax = this.items.reduce((sum, item) => sum + (item.taxAmount || 0), 0);
  const cartTotal = this.items.reduce((sum, item) => sum + (item.total || 0), 0);

  this.summary.itemCount = this.items.reduce((sum, item) => sum + item.quantity, 0);
  this.summary.uniqueItems = this.items.length;
  this.summary.subtotal = parseFloat(subtotal.toFixed(2));
  this.summary.totalDiscount = parseFloat(totalDiscount.toFixed(2));
  this.summary.totalTax = parseFloat(totalTax.toFixed(2));
  this.summary.shipping = this.shipping.shippingCost || 0;
  this.summary.shippingDiscount = this.shipping.freeShippingApplied ? this.summary.shipping : 0;
  this.summary.handlingFee = this.summary.handlingFee || 0;

  let total =
    this.summary.subtotal -
    this.summary.totalDiscount +
    this.summary.totalTax +
    this.summary.shipping -
    this.summary.shippingDiscount +
    this.summary.handlingFee;

  // Apply loyalty points discount
  if (this.discounts.loyaltyPointsUsed > 0) {
    this.discounts.loyaltyPointsDiscount = this.discounts.loyaltyPointsUsed;
    total -= this.discounts.loyaltyPointsDiscount;
  }

  // Apply wallet discount
  if (this.discounts.walletUsed > 0) {
    total -= this.discounts.walletUsed;
  }

  // Apply gift cards
  if (this.discounts.giftCards && this.discounts.giftCards.length > 0) {
    const giftCardTotal = this.discounts.giftCards.reduce((sum, gc) => sum + gc.amount, 0);
    total -= giftCardTotal;
  }

  // Ensure total is not negative
  this.summary.total = parseFloat(Math.max(0, total).toFixed(2));
  this.summary.estimatedTotal = this.summary.total;

  this.metadata.lastModified = new Date();
  next();
});

// Set expiry date
cartSchema.pre('save', function (next) {
  if (!this.expiryDate && this.retentionDays) {
    const expiryDate = new Date();
    expiryDate.setDate(expiryDate.getDate() + this.retentionDays);
    this.expiryDate = expiryDate;
    this.willExpireAt = expiryDate;
  }
  next();
});

// ============== INSTANCE METHODS ==============

// Add item to cart
cartSchema.methods.addItem = async function (
  productId,
  quantity = 1,
  options = {}
) {
  // Check if item already exists
  const existingItem = this.items.find(
    (item) => item.product.toString() === productId.toString()
  );

  if (existingItem) {
    existingItem.quantity += quantity;
  } else {
    this.items.push({
      product: productId,
      quantity,
      price: options.price || 0,
      originalPrice: options.originalPrice,
      productName: options.productName,
      productImage: options.productImage,
      vendor: options.vendor,
      vendorName: options.vendorName,
      sku: options.sku,
      productType: options.productType,
      taxRate: options.taxRate,
      attributes: options.attributes || [],
      stockStatus: options.stockStatus,
      isAvailable: options.isAvailable !== false,
    });
  }

  // Record history
  this.history.push({
    action: 'item_added',
    itemId: productId,
    changes: { quantity, options },
    timestamp: new Date(),
  });

  return this.save();
};

// Remove item from cart
cartSchema.methods.removeItem = async function (itemId) {
  const itemIndex = this.items.findIndex((item) => item._id.toString() === itemId.toString());

  if (itemIndex === -1) {
    throw new Error('Item not found in cart');
  }

  const removedItem = this.items[itemIndex];
  this.items.splice(itemIndex, 1);

  this.history.push({
    action: 'item_removed',
    itemId: removedItem.product,
    changes: { removedQuantity: removedItem.quantity },
    timestamp: new Date(),
  });

  return this.save();
};

// Update item quantity
cartSchema.methods.updateItemQuantity = async function (itemId, quantity) {
  if (quantity < 1) {
    throw new Error('Quantity must be at least 1');
  }

  const item = this.items.find((item) => item._id.toString() === itemId.toString());

  if (!item) {
    throw new Error('Item not found in cart');
  }

  const oldQuantity = item.quantity;
  item.quantity = quantity;

  this.history.push({
    action: 'quantity_updated',
    itemId: item.product,
    changes: { oldQuantity, newQuantity: quantity },
    timestamp: new Date(),
  });

  return this.save();
};

// Apply coupon
cartSchema.methods.applyCoupon = async function (couponCode, couponId, discountAmount) {
  // Check if coupon already applied
  const existingCoupon = this.discounts.appliedCoupons.find(
    (c) => c.couponCode.toLowerCase() === couponCode.toLowerCase()
  );

  if (existingCoupon) {
    throw new Error('Coupon already applied to cart');
  }

  this.discounts.appliedCoupons.push({
    couponCode,
    couponId,
    discountAmount,
    appliedAt: new Date(),
  });

  // Apply coupon to first eligible item
  if (this.items.length > 0) {
    this.items[0].appliedCoupon = {
      couponCode,
      couponId,
      couponDiscount: discountAmount,
    };
  }

  this.history.push({
    action: 'coupon_applied',
    changes: { couponCode, discountAmount },
    timestamp: new Date(),
  });

  return this.save();
};

// Remove coupon
cartSchema.methods.removeCoupon = async function (couponCode) {
  const couponIndex = this.discounts.appliedCoupons.findIndex(
    (c) => c.couponCode.toLowerCase() === couponCode.toLowerCase()
  );

  if (couponIndex === -1) {
    throw new Error('Coupon not found in cart');
  }

  const removedCoupon = this.discounts.appliedCoupons[couponIndex];
  this.discounts.appliedCoupons.splice(couponIndex, 1);

  // Remove from items
  this.items.forEach((item) => {
    if (item.appliedCoupon && item.appliedCoupon.couponCode === couponCode) {
      item.appliedCoupon = undefined;
    }
  });

  this.history.push({
    action: 'coupon_removed',
    changes: { couponCode },
    timestamp: new Date(),
  });

  return this.save();
};

// Apply promotion
cartSchema.methods.applyPromotion = async function (promotionId, discountAmount) {
  const existingPromo = this.discounts.appliedPromotions.find(
    (p) => p.promotionId.toString() === promotionId.toString()
  );

  if (existingPromo) {
    throw new Error('Promotion already applied to cart');
  }

  this.discounts.appliedPromotions.push({
    promotionId,
    discountAmount,
    appliedAt: new Date(),
  });

  this.history.push({
    action: 'promotion_applied',
    changes: { promotionId, discountAmount },
    timestamp: new Date(),
  });

  return this.save();
};

// Clear cart
cartSchema.methods.clearCart = async function () {
  this.items = [];
  this.discounts = {
    appliedCoupons: [],
    appliedPromotions: [],
    loyaltyPointsUsed: 0,
    walletUsed: 0,
    giftCards: [],
  };
  this.status = 'active';

  return this.save();
};

// Mark as abandoned
cartSchema.methods.markAsAbandoned = async function (reason = '') {
  this.status = 'abandoned';
  this.abandonedReason = reason;
  this.abandonmentAnalytics.abandonedAt = new Date();
  this.abandonmentAnalytics.cartValueAtAbandonment = this.summary.total;
  this.abandonmentAnalytics.potentialLoss = this.summary.total;
  this.abandonmentAnalytics.recoveryStatus = 'pending';

  return this.save();
};

// Mark as recovered
cartSchema.methods.markAsRecovered = async function () {
  if (this.status !== 'abandoned') {
    throw new Error('Cart is not abandoned');
  }

  this.status = 'active';
  this.abandonmentAnalytics.recoveryStatus = 'recovered';

  return this.save();
};

// Mark as converted
cartSchema.methods.markAsConverted = async function (orderId) {
  this.status = 'converted';
  this.history.push({
    action: 'status_changed',
    changes: { from: this.status, to: 'converted', orderId },
    timestamp: new Date(),
  });

  return this.save();
};

// Update shipping
cartSchema.methods.updateShipping = async function (shippingData) {
  this.shipping = { ...this.shipping, ...shippingData };
  this.history.push({
    action: 'shipping_updated',
    changes: shippingData,
    timestamp: new Date(),
  });

  return this.save();
};

// Update billing
cartSchema.methods.updateBilling = async function (billingData) {
  this.billing = { ...this.billing, ...billingData };
  this.history.push({
    action: 'billing_updated',
    changes: billingData,
    timestamp: new Date(),
  });

  return this.save();
};

// Get cart total
cartSchema.methods.getCartTotal = function () {
  return this.summary.total;
};

// Get item count
cartSchema.methods.getItemCount = function () {
  return this.summary.itemCount;
};

// Check if item exists
cartSchema.methods.hasItem = function (productId) {
  return this.items.some((item) => item.product.toString() === productId.toString());
};

// Get cart summary
cartSchema.methods.getCartSummary = function () {
  return {
    cartId: this.cartId,
    itemCount: this.summary.itemCount,
    uniqueItems: this.summary.uniqueItems,
    subtotal: this.summary.subtotal,
    totalDiscount: this.summary.totalDiscount,
    totalTax: this.summary.totalTax,
    shipping: this.summary.shipping,
    total: this.summary.total,
    appliedOffers: {
      coupons: this.discounts.appliedCoupons.length,
      promotions: this.discounts.appliedPromotions.length,
    },
  };
};

// Calculate savings
cartSchema.methods.calculateSavings = function () {
  const totalSavings = this.summary.totalDiscount + this.discounts.loyaltyPointsDiscount;
  const savingsPercentage = this.summary.subtotal > 0
    ? ((totalSavings / this.summary.subtotal) * 100).toFixed(2)
    : 0;

  return {
    totalSavings: parseFloat(totalSavings.toFixed(2)),
    savingsPercentage: parseFloat(savingsPercentage),
  };
};

// ============== STATICS ==============

// Find cart by user
cartSchema.statics.findByUser = function (userId) {
  return this.findOne({ user: userId, isDeleted: false });
};

// ============== EXPORT MODEL ==============
module.exports = mongoose.model('Cart', cartSchema);
