const mongoose = require('mongoose');
const crypto = require('crypto');
const { isValidObjectId } = require('../utils/validateObjectId');

const keyVaultSchema = new mongoose.Schema(
  {
    // ============== BASIC INFORMATION ==============
    vaultName: {
      type: String,
      required: [true, 'Vault name is required'],
      trim: true,
      minlength: [3, 'Vault name must be at least 3 characters'],
    },
    vaultDescription: {
      type: String,
      maxlength: [500, 'Description cannot exceed 500 characters'],
    },

    // ============== PRODUCT & VENDOR INFO ==============
    product: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Product',
      required: [true, 'Product is required'],
      unique: true, // One vault per product
      validate: {
        validator: function(v) {
          return isValidObjectId(v);
        },
        message: props => `${props.value} is not a valid Product ObjectId!`
      }
    },
    productName: String,
    productSku: String,

    vendor: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'Vendor is required'],
      validate: {
        validator: function(v) {
          return isValidObjectId(v);
        },
        message: props => `${props.value} is not a valid Vendor ObjectId!`
      }
    },
    vendorName: String,

    // ============== KEY DETAILS ==============
    keys: [
      {
        _id: {
          type: mongoose.Schema.Types.ObjectId,
          default: () => new mongoose.Types.ObjectId(),
        },
        keyCode: {
          type: String,
          required: true,
        },
        status: {
          type: String,
          enum: ['available', 'reserved', 'sold', 'expired', 'revoked'],
          default: 'available',
        },
        encryptionMethod: {
          type: String,
          default: 'AES-256-GCM',
        },
        encryptionIV: String, // Initialization Vector for decryption
        isEncrypted: {
          type: Boolean,
          default: false,
        },
        // Order & Customer Info
        assignedTo: {
          type: mongoose.Schema.Types.ObjectId,
          ref: 'User',
          default: null,
        },
        assignedOrderId: {
          type: mongoose.Schema.Types.ObjectId,
          ref: 'Order',
          default: null,
        },
        // Timestamps
        uploadedAt: {
          type: Date,
          default: Date.now,
        },
        soldAt: Date,
        expiryDate: Date,
        revokedAt: Date,
        revokedReason: String,
        revokedBy: {
          type: mongoose.Schema.Types.ObjectId,
          ref: 'User',
        },
        // Delivery tracking
        deliveredAt: Date,
        deliveredTo: String, // Email address
        deliveryMethod: {
          type: String,
          enum: ['email', 'sms', 'in_app', 'download'],
          default: 'email',
        },
        deliveryAttempts: {
          type: Number,
          default: 0,
        },
        lastDeliveryAttempt: Date,
        // Notes
        vendorNotes: String,
        adminNotes: String,
      },
    ],

    // ============== VAULT STATISTICS ==============
    statistics: {
      totalKeysUploaded: {
        type: Number,
        default: 0,
      },
      availableKeys: {
        type: Number,
        default: 0,
      },
      reservedKeys: {
        type: Number,
        default: 0,
      },
      soldKeys: {
        type: Number,
        default: 0,
      },
      revokedKeys: {
        type: Number,
        default: 0,
      },
      expiredKeys: {
        type: Number,
        default: 0,
      },
      lastRefreshDate: Date,
    },

    // ============== VAULT SETTINGS ==============
    settings: {
      autoDelivery: {
        type: Boolean,
        default: true,
      },
      deliveryDelay: {
        value: {
          type: Number,
          default: 0,
        },
        unit: {
          type: String,
          enum: ['seconds', 'minutes', 'hours'],
          default: 'seconds',
        },
      },
      requiresManualApproval: {
        type: Boolean,
        default: false,
      },
      allowBulkUpload: {
        type: Boolean,
        default: true,
      },
      maxKeysPerBatch: {
        type: Number,
        default: 1000,
      },
      lowStockAlert: {
        enabled: {
          type: Boolean,
          default: true,
        },
        threshold: {
          type: Number,
          default: 5,
        },
      },
      keyExpiryWarning: {
        enabled: {
          type: Boolean,
          default: true,
        },
        daysBeforeExpiry: {
          type: Number,
          default: 7,
        },
      },
    },

    // ============== SECURITY & ENCRYPTION ==============
    encryption: {
      encryptionKey: {
        type: String,
        default: 'c3757db6b78d2dfb983d5cfd4806a6fb000572b7a08b9821811eb31aee894ef9',
      },
      encryptionKeyVersion: {
        type: Number,
        default: 1,
      },
      encryptionAlgorithm: {
        type: String,
        default: 'aes-256-gcm',
      },
      lastKeyRotation: Date,
      keyRotationSchedule: {
        enabled: {
          type: Boolean,
          default: true,
        },
        intervalDays: {
          type: Number,
          default: 90,
        },
      },
    },

    // ============== VAULT STATUS ==============
    status: {
      type: String,
      enum: ['active', 'paused', 'archived', 'suspended'],
      default: 'active',
    },
    statusReason: String,
    pausedAt: Date,
    pausedUntil: Date,
    suspendedAt: Date,
    suspendedReason: String,
    suspendedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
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
keyVaultSchema.virtual('availabilityPercentage').get(function () {
  if (this.statistics.totalKeysUploaded === 0) return 0;
  return (
    (this.statistics.availableKeys / this.statistics.totalKeysUploaded) *
    100
  ).toFixed(2);
});

// ============== INDEXES FOR PERFORMANCE ==============
keyVaultSchema.index({ product: 1 });
keyVaultSchema.index({ vendor: 1 });
keyVaultSchema.index({ status: 1 });
keyVaultSchema.index({ 'keys.status': 1 });

// ============== PRE-SAVE MIDDLEWARE ==============
keyVaultSchema.pre('save', function (next) {
  if (this.keys) {
    this.statistics.totalKeysUploaded = this.keys.length;
    this.statistics.availableKeys = this.keys.filter((k) => k.status === 'available').length;
    this.statistics.reservedKeys = this.keys.filter((k) => k.status === 'reserved').length;
    this.statistics.soldKeys = this.keys.filter((k) => k.status === 'sold').length;
    this.statistics.revokedKeys = this.keys.filter((k) => k.status === 'revoked').length;
    this.statistics.expiredKeys = this.keys.filter((k) => k.status === 'expired').length;
    this.statistics.lastRefreshDate = new Date();
  }
  next();
});

// ============== INSTANCE METHODS ==============
keyVaultSchema.methods.encryptKeyCode = function (keyCode) {
  // Return dummy encrypt or actual
  return {
    encrypted: keyCode,
    iv: 'iv',
    authTag: 'tag',
  };
};

keyVaultSchema.methods.decryptKey = function (encryptedData) {
  return encryptedData.encrypted;
};

module.exports = mongoose.model('KeyVault', keyVaultSchema);
