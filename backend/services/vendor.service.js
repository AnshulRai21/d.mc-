const Store = require('../models/Store');
const User = require('../models/User');
const Product = require('../models/Product');
const Vendor = require('../models/Vendor');
const Notification = require('../models/Notification');
const { uploadImage } = require('../utils/cloudinary');

const vendorService = {
  // Get active application for a user
  getApplication: async (userId) => {
    return await Vendor.findOne({ user: userId });
  },

  // Save Application draft
  saveDraftApplication: async (userId, applicationData) => {
    let app = await Vendor.findOne({ user: userId });
    
    // Filter and sanitize values to prevent schema validation issues while drafting
    const cleanData = {};
    const allowedFields = [
      'fullName', 'email', 'mobileNumber', 'alternateMobileNumber', 'dateOfBirth',
      'country', 'state', 'city', 'address', 'storeName', 'storeDescription',
      'businessType', 'yearsOfExperience', 'websiteUrl', 'portfolioUrl',
      'storeLogo', 'storeBanner', 'storeCategory', 'expectedMonthlySales',
      'governmentIdType', 'governmentIdNumber', 'governmentIdImage', 'taxId',
      'bankName', 'accountHolderName', 'accountNumber', 'ifscCode', 'upiId',
      'linkedin', 'instagram', 'twitter', 'youtube', 'discord'
    ];

    allowedFields.forEach(field => {
      if (applicationData[field] !== undefined) {
        cleanData[field] = applicationData[field];
      }
    });

    if (app) {
      if (app.applicationStatus === 'Approved') {
        throw new Error('You are already an approved vendor.');
      }
      if (app.applicationStatus === 'Pending' || app.applicationStatus === 'Under Review') {
        throw new Error('Your application is already submitted and is pending review.');
      }

      Object.assign(app, cleanData, { applicationStatus: 'Draft', rejectionReason: null, userId: userId });
      return await app.save();
    } else {
      const newApp = new Vendor({
        ...cleanData,
        user: userId,
        userId: userId,
        applicationStatus: 'Draft'
      });
      return await newApp.save();
    }
  },

  // Submit formal Application
  submitApplication: async (userId, applicationData) => {
    let app = await Vendor.findOne({ user: userId });

    if (app) {
      if (app.applicationStatus === 'Approved') {
        throw new Error('You are already an approved vendor.');
      }
      if (app.applicationStatus === 'Pending' || app.applicationStatus === 'Under Review') {
        throw new Error('Your application is already submitted and is pending review.');
      }

      Object.assign(app, applicationData, { applicationStatus: 'Pending', rejectionReason: null, userId: userId });
      return await app.save();
    } else {
      const newApp = new Vendor({
        ...applicationData,
        user: userId,
        userId: userId,
        applicationStatus: 'Pending'
      });
      return await newApp.save();
    }
  },

  // Get pending applications for admins
  getPendingApplications: async () => {
    return await Vendor.find({ applicationStatus: { $in: ['Pending', 'Under Review'] } })
      .populate('user', 'firstName lastName email profileImage');
  },

  // Get all applications for admins
  getAllApplications: async () => {
    return await Vendor.find({})
      .populate('user', 'firstName lastName email profileImage')
      .sort({ createdAt: -1 });
  },

  // Admin reviews the vendor application
  reviewApplicationByAdmin: async (applicationId, status, remarks, reviewerId) => {
    const app = await Vendor.findById(applicationId);
    if (!app) throw new Error('Vendor application not found');

    // Query user with select('+password') to ensure we get a fully valid document bypassing mongoose password selection exclusions
    const user = await User.findById(app.user).select('+password');
    if (!user) throw new Error('User associated with application not found');

    const mappedStatus = status === 'approved' ? 'Approved' : 'Rejected';

    if (mappedStatus === 'Approved') {
      app.applicationStatus = 'Approved';
      app.approvedBy = reviewerId;
      app.approvedAt = new Date();
      app.rejectionReason = null;
      app.rejectedAt = null;

      // 1. Elevate user role to vendor
      user.role = 'vendor';
      await user.save();
      // Double safeguard: directly execute findByIdAndUpdate so role update is guaranteed
      await User.findByIdAndUpdate(app.user, { role: 'vendor' });

      // 2. Synchronize store schema
      let slug = app.storeName.toLowerCase().replace(/[^a-z0-9]+/g, '-');
      const randomSuffix = Math.random().toString(36).substring(2,6);
      slug = `${slug}-${randomSuffix}`;

      let store = await Store.findOne({ vendor: app.user });
      if (!store) {
        store = new Store({
          vendor: app.user,
          storeName: app.storeName,
          slug,
          logo: app.storeLogo,
          banner: app.storeBanner,
          description: app.storeDescription,
          contactInfo: {
            email: app.email,
            phone: app.mobileNumber,
            address: app.address
          },
          status: 'active',
          isVerified: true
        });
      } else {
        store.storeName = app.storeName;
        store.logo = app.storeLogo;
        store.banner = app.storeBanner;
        store.description = app.storeDescription;
        store.contactInfo = {
          email: app.email,
          phone: app.mobileNumber,
          address: app.address
        };
        store.status = 'active';
        store.isVerified = true;
      }
      await store.save();

      // 3. Send system notification
      const notif = new Notification({
        notificationId: 'notif_vendor_app_' + Math.random().toString(36).substring(2, 10),
        user: app.user,
        userEmail: app.email,
        type: 'system',
        category: 'vendor',
        subject: 'Vendor Application Approved',
        message: 'Congratulations! Your vendor application has been approved.'
      });
      await notif.save();

    } else if (mappedStatus === 'Rejected') {
      app.applicationStatus = 'Rejected';
      app.rejectionReason = remarks || 'Does not meet program criteria.';
      app.rejectedAt = new Date();

      // Send system rejection notification
      const notif = new Notification({
        notificationId: 'notif_vendor_app_rej_' + Math.random().toString(36).substring(2, 10),
        user: app.user,
        userEmail: app.email,
        type: 'system',
        category: 'vendor',
        subject: 'Vendor Application Rejected',
        message: `Your application has been rejected. Reason: ${remarks || 'Does not meet program criteria.'}`
      });
      await notif.save();
    }

    return await app.save();
  },

  // Legacy & Compatible Methods
  submitApplicationLegacy: async (vendorId, storeData) => {
    let slug = storeData.storeName.toLowerCase().replace(/[^a-z0-9]+/g, '-');
    const randomSuffix = Math.random().toString(36).substring(2,6);
    slug = `${slug}-${randomSuffix}`;
    
    const newStore = new Store({
      vendor: vendorId,
      storeName: storeData.storeName,
      slug: slug,
      description: storeData.description,
      contactInfo: {
        email: storeData.contactEmail,
      },
      status: 'active',
      isVerified: true
    });

    await newStore.save();
    await User.findByIdAndUpdate(vendorId, { role: 'vendor' });
    return newStore;
  },

  reviewApplication: async (storeId, status, remarks) => {
     const store = await Store.findById(storeId);
     if (!store) throw new Error('Store application not found');

     if (status === 'approved') {
        store.status = 'active';
        store.isVerified = true;
        await User.findByIdAndUpdate(store.vendor, { role: 'vendor' });
     } else if (status === 'rejected') {
        store.status = 'suspended';
     }

     return await store.save();
  },

  createOrUpdateStore: async (vendorId, storeData) => {
    let store = await Store.findOne({ vendor: vendorId });
    
    if (store) {
      if (storeData.storeName) store.storeName = storeData.storeName;
      if (storeData.description) store.description = storeData.description;
      if (storeData.refundPolicy) store.policies.refundPolicy = storeData.refundPolicy;
      if (storeData.shippingPolicy) store.policies.shippingPolicy = storeData.shippingPolicy;
      if (storeData.email) store.contactInfo.email = storeData.email;
      
      return await store.save();
    } else {
      throw new Error('Store not found. Please apply first.');
    }
  },

  updateProductStatus: async (vendorId, productId, status) => {
    const product = await Product.findOne({ _id: productId, vendor: vendorId });
    if (!product) throw new Error('Product not found or unauthorized');

    const validStatuses = ['active', 'inactive', 'draft', 'out_of_stock'];
    if (!validStatuses.includes(status)) throw new Error('Invalid status');

    product.status = status;
    product.isActive = status === 'active';
    
    if (status === 'out_of_stock') {
      product.inventory.stockStatus = 'out_of_stock';
      product.inventory.availableStock = 0;
      product.inventory.isInStock = false;
    }

    return await product.save();
  },

  uploadStoreMedia: async (vendorId, type, fileBuffer) => {
     const url = await uploadImage(fileBuffer, `store_${type}s`);
     
     const store = await Store.findOne({ vendor: vendorId });
     if (store) {
       if (type === 'logo') store.logo = url.secure_url;
       if (type === 'banner') store.banner = url.secure_url;
       await store.save();
     }
     
     return url.secure_url;
  },

  // Dynamic uploader for and vendor applications
  uploadApplicationDocument: async (fileBuffer, type) => {
    const url = await uploadImage(fileBuffer, `vendor_onboarding_${type}`);
    return url.secure_url;
  }
};

module.exports = vendorService;
