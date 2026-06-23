const express = require('express');
const router = express.Router();
const adminController = require('../controllers/admin.controller');
const vendorController = require('../controllers/vendor.controller');
const authMiddleware = require('../middlewares/auth.middleware');

router.use(authMiddleware.verifyToken);
router.use(authMiddleware.checkRole(['admin']));

router.get('/analytics', adminController.getAnalytics);
router.post('/wallet/seed', adminController.seedAdminWallet);

// Admin Vendor Onboarding Application Endpoints
router.get('/vendor-applications', vendorController.getAdminApplications);
router.put('/vendor-applications/:id/approve', vendorController.approveApplication);
router.put('/vendors/:id/approve', vendorController.approveApplication);
router.put('/vendor-applications/:id/reject', vendorController.rejectApplication);
router.put('/vendors/:id/reject', vendorController.rejectApplication);

module.exports = router;
