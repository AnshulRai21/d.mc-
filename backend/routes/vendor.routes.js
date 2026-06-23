const express = require('express');
const router = express.Router();
const vendorController = require('../controllers/vendor.controller');
const authMiddleware = require('../middlewares/auth.middleware');
const multer = require('multer');

// Configure multer for memory storage
const upload = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: 5 * 1024 * 1024, // 5MB limit
  },
  fileFilter: (req, file, cb) => {
    if (file.mimetype.startsWith('image/')) {
       cb(null, true);
    } else {
       cb(new Error('Invalid file type. Only images are allowed.'));
    }
  }
});

// Customer Applications Routes
router.post('/apply', authMiddleware.verifyToken, vendorController.applyForStore);
router.post('/draft', authMiddleware.verifyToken, vendorController.saveDraft);
router.get('/application', authMiddleware.verifyToken, vendorController.getApplication);
router.put('/application/update', authMiddleware.verifyToken, vendorController.updateApplication);

// Media Uploader Route (for Logo, Banner, Government ID document)
router.post('/upload', authMiddleware.verifyToken, upload.single('file'), vendorController.uploadFile);

// Approved Vendor: Store Identity Settings CRUD
router.get('/my-store', authMiddleware.verifyToken, vendorController.getMyStore);
router.put('/store', authMiddleware.verifyToken, vendorController.updateStoreSettings);

// Approved Vendor: Offers / Promotions CRUD
router.get('/offers', authMiddleware.verifyToken, vendorController.getOffers);
router.post('/offers', authMiddleware.verifyToken, authMiddleware.checkRole(['vendor', 'admin']), vendorController.createOffer);
router.put('/offers/:id', authMiddleware.verifyToken, authMiddleware.checkRole(['vendor', 'admin']), vendorController.updateOffer);
router.delete('/offers/:id', authMiddleware.verifyToken, authMiddleware.checkRole(['vendor', 'admin']), vendorController.deleteOffer);

// Approved Vendor: Dynamic Seller Analytics Overview
router.get('/analytics', authMiddleware.verifyToken, vendorController.getAnalytics);

module.exports = router;
