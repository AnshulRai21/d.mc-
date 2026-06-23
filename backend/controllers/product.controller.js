const productService = require('../services/product.service');

const productController = {
  getAllProducts: async (req, res, next) => {
    try {
      const { search, category, vendor, isVendorView } = req.query;
      const products = await productService.getAllProducts({ 
        search, 
        category, 
        vendor, 
        isVendorView: isVendorView === 'true' 
      });
      res.status(200).json({ success: true, products });
    } catch (error) {
      res.status(500).json({ success: false, message: error.message });
    }
  },

  getProductById: async (req, res, next) => {
    try {
      const product = await productService.getProductById(req.params.id);
      res.status(200).json({ success: true, product });
    } catch (error) {
      res.status(404).json({ success: false, message: error.message });
    }
  },

  createProduct: async (req, res, next) => {
    try {
      if (req.user.role !== 'vendor' && req.user.role !== 'admin') {
        return res.status(403).json({ success: false, message: 'Only vendors/admin can list games!' });
      }
      const product = await productService.createProduct(req.user.id, req.body);
      res.status(201).json({ success: true, product });
    } catch (error) {
      res.status(400).json({ success: false, message: error.message });
    }
  },

  updateProduct: async (req, res, next) => {
    try {
      const isUserAdmin = req.user.role === 'admin';
      const product = await productService.updateProduct(
        req.params.id, 
        req.user.id, 
        isUserAdmin, 
        req.body
      );
      res.status(200).json({ success: true, product });
    } catch (error) {
      res.status(400).json({ success: false, message: error.message });
    }
  },

  deleteProduct: async (req, res, next) => {
    try {
      const isUserAdmin = req.user.role === 'admin';
      await productService.deleteProduct(req.params.id, req.user.id, isUserAdmin);
      res.status(200).json({ success: true, message: 'Product deleted successfully.' });
    } catch (error) {
      res.status(400).json({ success: false, message: error.message });
    }
  },

  duplicateProduct: async (req, res, next) => {
    try {
      const isUserAdmin = req.user.role === 'admin';
      const duplicate = await productService.duplicateProduct(req.params.id, req.user.id, isUserAdmin);
      res.status(201).json({ success: true, duplicate });
    } catch (error) {
      res.status(400).json({ success: false, message: error.message });
    }
  },

  addReview: async (req, res, next) => {
    try {
      const { rating, title, comment } = req.body;
      const review = await productService.addReview(req.params.id, req.user.id, rating, title, comment);
      res.status(201).json({ success: true, review });
    } catch (error) {
      res.status(400).json({ success: false, message: error.message });
    }
  },

  getProductReviews: async (req, res, next) => {
    try {
      const reviews = await productService.getProductReviews(req.params.id);
      res.status(200).json({ success: true, reviews });
    } catch (error) {
      res.status(500).json({ success: false, message: error.message });
    }
  },

  // Game keys uploading
  uploadKeys: async (req, res, next) => {
    try {
      const { keys, notes } = req.body;
      const productId = req.params.id;
      const vendorId = req.user.id;

      if (!keys) {
        return res.status(400).json({ success: false, message: 'Game keys list is required.' });
      }

      let keysArray = [];
      if (typeof keys === 'string') {
        // Split by newlines, commas, or semicolons
        keysArray = keys.split(/[\n,;]+/).map(k => k.trim()).filter(Boolean);
      } else if (Array.isArray(keys)) {
        keysArray = keys.map(k => String(k).trim()).filter(Boolean);
      } else {
        return res.status(400).json({ success: false, message: 'Invalid keys upload format.' });
      }

      if (keysArray.length === 0) {
        return res.status(400).json({ success: false, message: 'No valid key codes found to append.' });
      }

      const keyvaultService = require('../services/keyvault.service');
      const vault = await keyvaultService.uploadKeys(vendorId, productId, keysArray, notes || '');
      
      res.status(200).json({ 
        success: true, 
        message: `Successfully uploaded ${keysArray.length} license keys into pool.`, 
        vault 
      });
    } catch (error) {
      res.status(400).json({ success: false, message: error.message });
    }
  },

  // Retrieve license keys & status counts
  getKeysList: async (req, res, next) => {
    try {
      const productId = req.params.id;
      const vendorId = req.user.id;
      
      const KeyVault = require('../models/KeyVault');
      const Product = require('../models/Product');
      const product = await Product.findById(productId);
      if (!product) {
         return res.status(404).json({ success: false, message: 'Product not found.' });
      }

      // Auth validation
      if (req.user.role !== 'admin' && product.vendor.toString() !== vendorId.toString()) {
         return res.status(403).json({ success: false, message: 'Unauthorized key metrics access.' });
      }

      const vault = await KeyVault.findOne({ product: productId });
      if (!vault) {
        return res.status(200).json({
          success: true,
          metrics: { available: 0, reserved: 0, sold: 0, expired: 0, total: 0 },
          keys: []
        });
      }

      const available = vault.keys.filter(k => k.status === 'available').length;
      const reserved = vault.keys.filter(k => k.status === 'reserved').length;
      const sold = vault.keys.filter(k => k.status === 'sold' || k.status === 'assigned').length;
      const expired = vault.keys.filter(k => k.status === 'expired').length;
      const revoked = vault.keys.filter(k => k.status === 'revoked').length;

      res.status(200).json({
        success: true,
        metrics: {
          available,
          reserved,
          sold,
          expired,
          revoked,
          total: vault.keys.length
        },
        keys: vault.keys.map(k => ({
          _id: k._id,
          keyCode: k.keyCode,
          status: k.status,
          uploadedAt: k.uploadedAt,
          expiryDate: k.expiryDate
        }))
      });
    } catch (error) {
      res.status(500).json({ success: false, message: error.message });
    }
  }
};

module.exports = productController;
