const mongoose = require('mongoose');

const productSchema = new mongoose.Schema(
  {
    // ============== BASIC PRODUCT INFORMATION ==============
    productId: {
      type: String,
      unique: true,
      required: false, // Generated in pre-save hook
      index: true,
    },
    productName: {
      type: String,
      required: [true, 'Product name is required'],
      trim: true,
      minlength: [3, 'Product name must be at least 3 characters'],
      maxlength: [200, 'Product name cannot exceed 200 characters'],
    },
    slug: {
      type: String,
      unique: true,
      lowercase: true,
      trim: true,
    },
    shortDescription: {
      type: String,
      trim: true,
      maxlength: [500, 'Short description cannot exceed 500 characters'],
    },
    description: {
      type: String,
      trim: true,
      maxlength: [10000, 'Description cannot exceed 10000 characters'],
    },
    plainTextDescription: String,

    // ============== PRODUCT TYPE & CATEGORY ==============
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
      required: [true, 'Product type is required'],
      index: true,
    },
    category: {
      type: String,
      index: true,
    },
    categoryName: String,
    subcategory: {
      type: String,
    },
    subcategoryName: String,
    brand: {
      type: String,
      trim: true,
    },
    tags: [String],
    genres: [String],          // For games/media
    platforms: [String],       // e.g., PC, PS5, Xbox
    region: {
      type: String,
      enum: ['global', 'india', 'us', 'eu', 'asia', 'other'],
      default: 'global',
    },
    language: {
      type: String,
      default: 'en',
    },
    supportedLanguages: [String],

    // ============== VENDOR / SELLER INFORMATION ==============
    vendor: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'Vendor is required'],
      index: true,
    },
    vendorName: String,
    vendorEmail: String,

    // ============== SKU & IDENTIFIERS ==============
    sku: {
      type: String,
      unique: true,
      required: [true, 'SKU is required'],
      uppercase: true,
      trim: true,
      index: true,
    },
    barcode: String,
    gtin: String,          // Global Trade Item Number
    isbn: String,          // For books/ebooks
    asin: String,          // Amazon ASIN (if applicable)
    externalId: String,    // ID from third-party system

    // ============== PRICING ==============
    pricing: {
      basePrice: {
        type: Number,
        required: [true, 'Base price is required'],
        min: [0, 'Price cannot be negative'],
      },
      salePrice: {
        type: Number,
        default: null,
        min: [0, 'Sale price cannot be negative'],
      },
      costPrice: {
        type: Number,
        default: 0,
        min: 0,
      },
      currency: {
        type: String,
        default: 'INR',
        enum: ['INR', 'USD', 'EUR', 'GBP', 'AUD', 'CAD', 'JPY'],
      },
      isOnSale: {
        type: Boolean,
        default: false,
      },
      discountPercentage: {
        type: Number,
        default: 0,
        min: 0,
        max: 100,
      },
      discountAmount: {
        type: Number,
        default: 0,
      },
      taxInclusive: {
        type: Boolean,
        default: false,
      },
      taxRate: {
        type: Number,
        default: 0,
      },
      taxCategory: String,
      priceHistory: [
        {
          _id: false,
          price: Number,
          currency: String,
          changedAt: {
            type: Date,
            default: Date.now,
          },
          changedBy: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'User',
          },
          reason: String,
        },
      ],
    },

    // ============== INVENTORY & STOCK ==============
    inventory: {
      stockType: {
        type: String,
        enum: ['physical', 'digital', 'unlimited'],
        default: 'digital',
      },
      totalStock: {
        type: Number,
        default: 0,
        min: 0,
      },
      availableStock: {
        type: Number,
        default: 0,
        min: 0,
      },
      reservedStock: {
        type: Number,
        default: 0,
        min: 0,
      },
      soldCount: {
        type: Number,
        default: 0,
        min: 0,
      },
      lowStockThreshold: {
        type: Number,
        default: 5,
      },
      isInStock: {
        type: Boolean,
        default: true,
      },
      stockStatus: {
        type: String,
        enum: ['in_stock', 'low_stock', 'out_of_stock', 'pre_order', 'discontinued'],
        default: 'in_stock',
        index: true,
      },
      allowBackorder: {
        type: Boolean,
        default: false,
      },
      backorderLimit: {
        type: Number,
        default: 0,
      },
      restockDate: Date,
      warehouseLocation: String,
      weightInKg: Number,
      dimensionsInCm: {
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
      deliveryMethod: {
        type: String,
        enum: ['email', 'account_library', 'instant', 'manual'],
        default: 'email',
      },
      keyPool: [
        {
          _id: false,
          key: String,
          isUsed: {
            type: Boolean,
            default: false,
          },
          usedBy: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'User',
          },
          usedAt: Date,
          orderId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'Order',
          },
        },
      ],
      downloadLink: String,
      downloadExpiry: Number, // in days
      maxDownloads: Number,
      activationInstructions: String,
      systemRequirements: String,
    },

    // ============== PRODUCT IMAGES & MEDIA ==============
    media: {
      mainImage: {
        url: String,
        altText: String,
        width: Number,
        height: Number,
      },
      images: [
        {
          _id: false,
          url: {
            type: String,
            required: true,
          },
          altText: String,
          isPrimary: {
            type: Boolean,
            default: false,
          },
          sortOrder: {
            type: Number,
            default: 0,
          },
          width: Number,
          height: Number,
        },
      ],
      videoUrls: [String],
      thumbnailUrl: String,
      bannerUrl: String,
    },

    // ============== PRODUCT ATTRIBUTES & VARIANTS ==============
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
        isFilterable: {
          type: Boolean,
          default: false,
        },
        isVisible: {
          type: Boolean,
          default: true,
        },
      },
    ],
    variants: [
      {
        _id: {
          type: mongoose.Schema.Types.ObjectId,
          default: () => new mongoose.Types.ObjectId(),
        },
        variantId: String,
        variantName: String,
        sku: String,
        price: Number,
        salePrice: Number,
        stock: Number,
        isInStock: {
          type: Boolean,
          default: true,
        },
        attributes: [
          {
            _id: false,
            name: String,
            value: String,
          },
        ],
        image: String,
        isActive: {
          type: Boolean,
          default: true,
        },
      },
    ],

    // ============== PRODUCT STATUS ==============
    status: {
      type: String,
      enum: [
        'draft',
        'pending_review',
        'active',
        'inactive',
        'out_of_stock',
        'discontinued',
        'archived',
        'rejected',
      ],
      default: 'draft',
      index: true,
    },
    statusHistory: [
      {
        _id: false,
        status: String,
        changedAt: {
          type: Date,
          default: Date.now,
        },
        changedBy: {
          type: mongoose.Schema.Types.ObjectId,
          ref: 'User',
        },
        reason: String,
      },
    ],
    isActive: {
      type: Boolean,
      default: false,
      index: true,
    },
    isFeatured: {
      type: Boolean,
      default: false,
      index: true,
    },
    isNewArrival: {
      type: Boolean,
      default: false,
    },
    isBestseller: {
      type: Boolean,
      default: false,
    },
    isExclusive: {
      type: Boolean,
      default: false,
    },

    // ============== APPROVAL WORKFLOW ==============
    approval: {
      requiresApproval: {
        type: Boolean,
        default: true,
      },
      approvalStatus: {
        type: String,
        enum: ['pending', 'approved', 'rejected'],
        default: 'pending',
      },
      approvedBy: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
      },
      approvedAt: Date,
      rejectionReason: String,
      approvalNotes: String,
    },

    // ============== SHIPPING INFORMATION ==============
    shipping: {
      isShippingRequired: {
        type: Boolean,
        default: false,
      },
      shippingClass: {
        type: String,
        enum: ['standard', 'express', 'overnight', 'free', 'digital'],
        default: 'digital',
      },
      freeShipping: {
        type: Boolean,
        default: true,
      },
      shippingCost: {
        type: Number,
        default: 0,
      },
      estimatedDeliveryDays: {
        min: {
          type: Number,
          default: 0,
        },
        max: {
          type: Number,
          default: 0,
        },
      },
      availableCountries: [String],
      restrictedCountries: [String],
    },

    // ============== SEO & MARKETING ==============
    seo: {
      metaTitle: {
        type: String,
        maxlength: 70,
      },
      metaDescription: {
        type: String,
        maxlength: 160,
      },
      metaKeywords: [String],
      canonicalUrl: String,
      ogTitle: String,
      ogDescription: String,
      ogImage: String,
      structuredData: mongoose.Schema.Types.Mixed,
    },

    // ============== RATINGS & REVIEWS ==============
    ratings: {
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
      totalRatings: {
        type: Number,
        default: 0,
      },
      ratingBreakdown: {
        five: { type: Number, default: 0 },
        four: { type: Number, default: 0 },
        three: { type: Number, default: 0 },
        two: { type: Number, default: 0 },
        one: { type: Number, default: 0 },
      },
      verifiedPurchaseReviews: {
        type: Number,
        default: 0,
      },
    },

    // ============== PROMOTIONS & DISCOUNTS ==============
    promotions: {
      activePromotions: [
        {
          _id: false,
          promotionId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'Promotion',
          },
          promotionName: String,
          discountValue: Number,
          validUntil: Date,
        },
      ],
      activeCoupons: [
        {
          _id: false,
          couponId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'Coupon',
          },
          couponCode: String,
        },
      ],
      flashSale: {
        isFlashSale: {
          type: Boolean,
          default: false,
        },
        flashSalePrice: Number,
        flashSaleStart: Date,
        flashSaleEnd: Date,
        flashSaleStock: Number,
      },
    },

    // ============== LOYALTY & REWARDS ==============
    loyalty: {
      pointsEarnable: {
        type: Number,
        default: 0,
      },
      pointsMultiplier: {
        type: Number,
        default: 1,
      },
      eligibleForCashback: {
        type: Boolean,
        default: true,
      },
      cashbackPercentage: {
        type: Number,
        default: 0,
      },
      // Membership tier required to purchase this product
      requiredMembershipTier: {
        type: String,
        enum: ['bronze', 'silver', 'gold', 'diamond', null],
        default: null,
      },
    },

    // ============== PRODUCT VISIBILITY & DISPLAY ==============
    visibility: {
      isPublic: {
        type: Boolean,
        default: true,
      },
      showOnHomepage: {
        type: Boolean,
        default: false,
      },
      showOnCategoryPage: {
        type: Boolean,
        default: true,
      },
      showInSearch: {
        type: Boolean,
        default: true,
      },
      showOnMobileApp: {
        type: Boolean,
        default: true,
      },
      ageRestriction: {
        hasAgeRestriction: {
          type: Boolean,
          default: false,
        },
        minimumAge: {
          type: Number,
          default: 0,
        },
      },
    },

    // ============== RELATED PRODUCTS ==============
    relatedProducts: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Product',
      },
    ],
    upsellProducts: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Product',
      },
    ],
    crossSellProducts: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Product',
      },
    ],
    bundleProducts: [
      {
        _id: false,
        product: {
          type: mongoose.Schema.Types.ObjectId,
          ref: 'Product',
        },
        quantity: {
          type: Number,
          default: 1,
        },
        discountPercentage: Number,
      },
    ],

    // ============== ANALYTICS & TRACKING ==============
    analytics: {
      viewCount: {
        type: Number,
        default: 0,
      },
      uniqueViewCount: {
        type: Number,
        default: 0,
      },
      cartAddCount: {
        type: Number,
        default: 0,
      },
      wishlistAddCount: {
        type: Number,
        default: 0,
      },
      purchaseCount: {
        type: Number,
        default: 0,
      },
      conversionRate: {
        type: Number,
        default: 0,
      },
      returnRate: {
        type: Number,
        default: 0,
      },
      revenueGenerated: {
        type: Number,
        default: 0,
      },
      lastViewedAt: Date,
      lastPurchasedAt: Date,
      searchImpressions: {
        type: Number,
        default: 0,
      },
      clickThroughRate: {
        type: Number,
        default: 0,
      },
    },

    // ============== SUBSCRIPTION DETAILS ==============
    subscriptionDetails: {
      isSubscription: {
        type: Boolean,
        default: false,
      },
      subscriptionCycle: {
        type: String,
        enum: ['monthly', 'quarterly', 'semi_annual', 'annual'],
      },
      subscriptionDurationMonths: Number,
      autoRenewal: {
        type: Boolean,
        default: true,
      },
      trialPeriodDays: {
        type: Number,
        default: 0,
      },
      trialPrice: Number,
    },

    // ============== COMPLIANCE & LEGAL ==============
    compliance: {
      ageRating: String,         // e.g., "PEGI 18", "ESRB M"
      contentRating: String,
      requiresActivation: {
        type: Boolean,
        default: false,
      },
      activationPlatform: String,
      termsAndConditions: String,
      licenseType: {
        type: String,
        enum: ['single_use', 'multi_use', 'subscription', 'perpetual'],
        default: 'single_use',
      },
      countryRestrictions: [String],
      copyrightInfo: String,
    },

    // ============== AUDIT & COMPLIANCE ==============
    audit: {
      createdBy: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true,
      },
      lastModifiedBy: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
      },
      lastModifiedAt: Date,
      publishedAt: Date,
      publishedBy: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
      },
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
    deletionReason: String,
  },
  {
    timestamps: true,
    toJSON: { virtuals: true },
    toObject: { virtuals: true },
  }
);

// ============== VIRTUALS ==============
productSchema.virtual('currentPrice').get(function () {
  if (this.pricing.isOnSale && this.pricing.salePrice != null) {
    return this.pricing.salePrice;
  }
  return this.pricing.basePrice;
});

productSchema.virtual('savingsAmount').get(function () {
  if (!this.pricing.isOnSale || this.pricing.salePrice == null) return 0;
  return parseFloat(
    (this.pricing.basePrice - this.pricing.salePrice).toFixed(2)
  );
});

productSchema.virtual('savingsPercentage').get(function () {
  if (!this.pricing.isOnSale || this.pricing.basePrice === 0) return 0;
  return parseFloat(
    ((this.savingsAmount / this.pricing.basePrice) * 100).toFixed(2)
  );
});

productSchema.virtual('isAvailable').get(function () {
  return (
    this.isActive &&
    this.status === 'active' &&
    (this.inventory.isInStock || this.inventory.allowBackorder) &&
    !this.isDeleted
  );
});

productSchema.virtual('isLowStock').get(function () {
  return (
    this.inventory.availableStock > 0 &&
    this.inventory.availableStock <= this.inventory.lowStockThreshold
  );
});

productSchema.virtual('isFlashSaleActive').get(function () {
  if (!this.promotions.flashSale.isFlashSale) return false;
  const now = new Date();
  return (
    now >= new Date(this.promotions.flashSale.flashSaleStart) &&
    now <= new Date(this.promotions.flashSale.flashSaleEnd)
  );
});

productSchema.virtual('totalImages').get(function () {
  return this.media.images.length;
});

productSchema.virtual('hasVariants').get(function () {
  return this.variants.length > 0;
});

productSchema.virtual('availableKeys').get(function () {
  return this.digitalDelivery.keyPool.filter((k) => !k.isUsed).length;
});

// ============== INDEXES FOR PERFORMANCE ==============
productSchema.index({ productId: 1 });
productSchema.index({ sku: 1 });
productSchema.index({ slug: 1 });
productSchema.index({ vendor: 1 });
productSchema.index({ category: 1 });
productSchema.index({ productType: 1 });
productSchema.index({ status: 1 });
productSchema.index({ isActive: 1 });
productSchema.index({ isFeatured: 1 });
productSchema.index({ 'inventory.stockStatus': 1 });
productSchema.index({ 'pricing.basePrice': 1 });
productSchema.index({ 'ratings.averageRating': -1 });
productSchema.index({ createdAt: -1 });
productSchema.index({ isDeleted: 1 });
productSchema.index({ tags: 1 });
productSchema.index({ brand: 1 });
productSchema.index({ 'analytics.viewCount': -1 });
productSchema.index({ status: 1, isActive: 1, isDeleted: 1 }); // compound for listing queries

// ============== PRE-SAVE MIDDLEWARE ==============

// Generate unique product ID
productSchema.pre('save', async function () {
  if (!this.isNew || this.productId) return;

  const productCount = await this.constructor.countDocuments();
  const date = new Date();
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  const sequence = String(productCount + 1).padStart(6, '0');

  this.productId = `PRD-${year}${month}${day}-${sequence}`;
});

// Auto-generate slug from productName if not provided
productSchema.pre('save', function () {
  if (!this.slug && this.productName) {
    this.slug = this.productName
      .toLowerCase()
      .trim()
      .replace(/[^a-z0-9\s-]/g, '')
      .replace(/\s+/g, '-')
      .replace(/-+/g, '-');
  }
});

// Auto-generate plain text description
productSchema.pre('save', function () {
  if (this.description) {
    this.plainTextDescription = this.description.replace(/<[^>]*>/g, '');
  }
});

// Recalculate pricing fields
productSchema.pre('save', function () {
  if (this.pricing.isOnSale && this.pricing.salePrice != null) {
    this.pricing.discountAmount = parseFloat(
      (this.pricing.basePrice - this.pricing.salePrice).toFixed(2)
    );
    if (this.pricing.basePrice > 0) {
      this.pricing.discountPercentage = parseFloat(
        ((this.pricing.discountAmount / this.pricing.basePrice) * 100).toFixed(2)
      );
    }
  } else {
    this.pricing.discountAmount = 0;
    this.pricing.discountPercentage = 0;
  }
});

// Recalculate stock status
productSchema.pre('save', function () {
  const avail = this.inventory.availableStock;

  if (avail <= 0 && this.inventory.stockType !== 'unlimited') {
    this.inventory.isInStock = false;
    this.inventory.stockStatus = 'out_of_stock';
  } else if (avail <= this.inventory.lowStockThreshold && this.inventory.stockType !== 'unlimited') {
    this.inventory.isInStock = true;
    this.inventory.stockStatus = 'low_stock';
  } else {
    this.inventory.isInStock = true;
    this.inventory.stockStatus = 'in_stock';
  }

  this.audit.lastModifiedAt = new Date();
});

// Track status history
productSchema.pre('save', function () {
  if (this.isModified('status')) {
    this.statusHistory.push({
      status: this.status,
      changedAt: new Date(),
    });
  }
});

// ============== INSTANCE METHODS ==============

// Update product status
productSchema.methods.updateStatus = async function (
  newStatus,
  reason = '',
  changedBy
) {
  if (this.status === newStatus) return this;

  this.status = newStatus;
  this.isActive = newStatus === 'active';

  this.statusHistory.push({
    status: newStatus,
    changedAt: new Date(),
    changedBy,
    reason,
  });

  this.audit.auditLog.push({
    action: `status_changed_to_${newStatus}`,
    performedBy: changedBy,
    timestamp: new Date(),
    notes: reason,
  });

  return this.save();
};

// Publish product
productSchema.methods.publishProduct = async function (publishedBy) {
  this.audit.publishedAt = new Date();
  this.audit.publishedBy = publishedBy;
  return this.updateStatus('active', 'Product published', publishedBy);
};

// Unpublish product
productSchema.methods.unpublishProduct = async function (reason, unpublishedBy) {
  return this.updateStatus('inactive', reason, unpublishedBy);
};

// Approve product
productSchema.methods.approveProduct = async function (approvedBy, notes = '') {
  this.approval.approvalStatus = 'approved';
  this.approval.approvedBy = approvedBy;
  this.approval.approvedAt = new Date();
  this.approval.approvalNotes = notes;

  this.audit.auditLog.push({
    action: 'product_approved',
    performedBy: approvedBy,
    timestamp: new Date(),
    notes,
  });

  return this.save();
};

// Reject product
productSchema.methods.rejectProduct = async function (reason, rejectedBy) {
  this.approval.approvalStatus = 'rejected';
  this.approval.rejectionReason = reason;

  this.audit.auditLog.push({
    action: 'product_rejected',
    performedBy: rejectedBy,
    timestamp: new Date(),
    notes: `Rejection reason: ${reason}`,
  });

  return this.updateStatus('rejected', reason, rejectedBy);
};

// Update stock
productSchema.methods.updateStock = async function (
  quantity,
  operation = 'subtract',
  updatedBy
) {
  if (operation === 'subtract') {
    if (this.inventory.availableStock < quantity) {
      throw new Error('Insufficient stock');
    }
    this.inventory.availableStock -= quantity;
    this.inventory.soldCount += quantity;
  } else if (operation === 'add') {
    this.inventory.availableStock += quantity;
    this.inventory.totalStock += quantity;
  } else if (operation === 'set') {
    this.inventory.availableStock = quantity;
    this.inventory.totalStock = quantity;
  }

  this.audit.auditLog.push({
    action: `stock_${operation}`,
    performedBy: updatedBy,
    timestamp: new Date(),
    changes: { quantity, operation },
  });

  return this.save();
};

// Reserve stock
productSchema.methods.reserveStock = async function (quantity) {
  if (this.inventory.availableStock < quantity) {
    throw new Error('Insufficient stock to reserve');
  }
  this.inventory.availableStock -= quantity;
  this.inventory.reservedStock += quantity;
  return this.save();
};

// Release reserved stock
productSchema.methods.releaseReservedStock = async function (quantity) {
  if (this.inventory.reservedStock < quantity) {
    throw new Error('Cannot release more than reserved stock');
  }
  this.inventory.reservedStock -= quantity;
  this.inventory.availableStock += quantity;
  return this.save();
};

// Add digital key to key pool
productSchema.methods.addKey = async function (key) {
  this.digitalDelivery.keyPool.push({ key, isUsed: false });
  this.inventory.totalStock += 1;
  this.inventory.availableStock += 1;
  return this.save();
};

// Add multiple keys at once
productSchema.methods.addKeys = async function (keys = []) {
  const newKeys = keys.map((key) => ({ key, isUsed: false }));
  this.digitalDelivery.keyPool.push(...newKeys);
  this.inventory.totalStock += keys.length;
  this.inventory.availableStock += keys.length;

  this.audit.auditLog.push({
    action: 'keys_added',
    timestamp: new Date(),
    changes: { count: keys.length },
  });

  return this.save();
};

// Assign a key to an order
productSchema.methods.assignKey = async function (userId, orderId) {
  const availableKey = this.digitalDelivery.keyPool.find((k) => !k.isUsed);

  if (!availableKey) {
    throw new Error('No available keys');
  }

  availableKey.isUsed = true;
  availableKey.usedBy = userId;
  availableKey.usedAt = new Date();
  availableKey.orderId = orderId;

  this.inventory.availableStock = Math.max(
    0,
    this.inventory.availableStock - 1
  );
  this.inventory.soldCount += 1;

  return this.save();
};

// Apply flash sale
productSchema.methods.startFlashSale = async function (
  flashSalePrice,
  startDate,
  endDate,
  flashSaleStock,
  startedBy
) {
  this.promotions.flashSale = {
    isFlashSale: true,
    flashSalePrice,
    flashSaleStart: startDate,
    flashSaleEnd: endDate,
    flashSaleStock,
  };

  this.audit.auditLog.push({
    action: 'flash_sale_started',
    performedBy: startedBy,
    timestamp: new Date(),
    changes: { flashSalePrice, startDate, endDate },
  });

  return this.save();
};

// End flash sale
productSchema.methods.endFlashSale = async function (endedBy) {
  this.promotions.flashSale.isFlashSale = false;

  this.audit.auditLog.push({
    action: 'flash_sale_ended',
    performedBy: endedBy,
    timestamp: new Date(),
  });

  return this.save();
};

// Update price
productSchema.methods.updatePrice = async function (
  newBasePrice,
  newSalePrice = null,
  reason = '',
  updatedBy
) {
  this.pricing.priceHistory.push({
    price: this.pricing.basePrice,
    currency: this.pricing.currency,
    changedAt: new Date(),
    changedBy: updatedBy,
    reason,
  });

  this.pricing.basePrice = newBasePrice;

  if (newSalePrice !== null) {
    this.pricing.salePrice = newSalePrice;
    this.pricing.isOnSale = true;
  } else {
    this.pricing.salePrice = null;
    this.pricing.isOnSale = false;
  }

  this.audit.auditLog.push({
    action: 'price_updated',
    performedBy: updatedBy,
    timestamp: new Date(),
    changes: { newBasePrice, newSalePrice, reason },
  });

  return this.save();
};

// Update ratings
productSchema.methods.updateRatings = async function (
  newRating,
  previousRating = null
) {
  const breakdown = this.ratings.ratingBreakdown;
  const ratingKey = ['one', 'two', 'three', 'four', 'five'][newRating - 1];

  if (previousRating) {
    // Update existing rating
    const prevKey = ['one', 'two', 'three', 'four', 'five'][previousRating - 1];
    breakdown[prevKey] = Math.max(0, breakdown[prevKey] - 1);
  } else {
    // New rating
    this.ratings.totalRatings += 1;
    this.ratings.totalReviews += 1;
  }

  breakdown[ratingKey] += 1;

  // Recalculate average
  const total =
    breakdown.one * 1 +
    breakdown.two * 2 +
    breakdown.three * 3 +
    breakdown.four * 4 +
    breakdown.five * 5;

  this.ratings.averageRating = parseFloat(
    (total / this.ratings.totalRatings).toFixed(2)
  );

  return this.save();
};

// Increment view count
productSchema.methods.incrementViewCount = async function () {
  this.analytics.viewCount += 1;
  this.analytics.lastViewedAt = new Date();
  return this.save();
};

// Increment cart add count
productSchema.methods.incrementCartAddCount = async function () {
  this.analytics.cartAddCount += 1;
  return this.save();
};

// Increment wishlist add count
productSchema.methods.incrementWishlistAddCount = async function () {
  this.analytics.wishlistAddCount += 1;
  return this.save();
};

// Get product summary for listing
productSchema.methods.getProductSummary = function () {
  return {
    productId: this.productId,
    productName: this.productName,
    slug: this.slug,
    productType: this.productType,
    currentPrice: this.currentPrice,
    currency: this.pricing.currency,
    isOnSale: this.pricing.isOnSale,
    discountPercentage: this.pricing.discountPercentage,
    mainImage: this.media.mainImage,
    averageRating: this.ratings.averageRating,
    totalReviews: this.ratings.totalReviews,
    stockStatus: this.inventory.stockStatus,
    isAvailable: this.isAvailable,
    isFeatured: this.isFeatured,
  };
};

// Soft delete
productSchema.methods.softDelete = async function (reason, deletedBy) {
  this.isDeleted = true;
  this.deletedAt = new Date();
  this.deletedBy = deletedBy;
  this.deletionReason = reason;
  this.isActive = false;

  return this.updateStatus('archived', reason, deletedBy);
};

// ============== STATICS ==============

// Find active products
productSchema.statics.findActiveProducts = function () {
  return this.find({
    status: 'active',
    isActive: true,
    isDeleted: false,
  });
};

// Find by vendor
productSchema.statics.findByVendor = function (vendorId) {
  return this.find({ vendor: vendorId, isDeleted: false }).sort({
    createdAt: -1,
  });
};

// Find by category
productSchema.statics.findByCategory = function (categoryId) {
  return this.find({
    category: categoryId,
    status: 'active',
    isDeleted: false,
  });
};

// Find by type
productSchema.statics.findByType = function (productType) {
  return this.find({ productType, status: 'active', isDeleted: false });
};

// Find featured products
productSchema.statics.findFeaturedProducts = function (limit = 10) {
  return this.find({
    isFeatured: true,
    status: 'active',
    isDeleted: false,
  }).limit(limit);
};

// Find low stock products
productSchema.statics.findLowStockProducts = function () {
  return this.find({
    'inventory.stockStatus': 'low_stock',
    isDeleted: false,
  });
};

// Find out of stock products
productSchema.statics.findOutOfStockProducts = function () {
  return this.find({
    'inventory.stockStatus': 'out_of_stock',
    isDeleted: false,
  });
};

// Find pending approval products
productSchema.statics.findPendingApproval = function () {
  return this.find({
    'approval.approvalStatus': 'pending',
    isDeleted: false,
  });
};

// Search products
productSchema.statics.searchProducts = function (query, filters = {}) {
  const searchQuery = {
    $or: [
      { productName: { $regex: query, $options: 'i' } },
      { shortDescription: { $regex: query, $options: 'i' } },
      { tags: { $in: [new RegExp(query, 'i')] } },
      { brand: { $regex: query, $options: 'i' } },
    ],
    status: 'active',
    isDeleted: false,
    ...filters,
  };

  return this.find(searchQuery).sort({ 'analytics.viewCount': -1 });
};

// ============== EXPORT MODEL ==============
module.exports = mongoose.model('Product', productSchema);
