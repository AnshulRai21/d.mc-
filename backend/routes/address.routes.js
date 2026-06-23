const express = require('express');
const router = express.Router();
const addressController = require('../controllers/address.controller');
const authMiddleware = require('../middlewares/auth.middleware');

router.get('/', authMiddleware.verifyToken, addressController.getAddresses);
router.get('/:id', authMiddleware.verifyToken, addressController.getAddressById);
router.post('/', authMiddleware.verifyToken, addressController.createAddress);
router.put('/:id', authMiddleware.verifyToken, addressController.updateAddress);
router.delete('/:id', authMiddleware.verifyToken, addressController.deleteAddress);
router.put('/:id/default', authMiddleware.verifyToken, addressController.setDefaultAddress);

module.exports = router;
