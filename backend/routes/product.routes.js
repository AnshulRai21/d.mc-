const express = require('express');
const router = express.Router();
const productController = require('../controllers/product.controller');
const authMiddleware = require('../middlewares/auth.middleware');

const { validateObjectId } = require('../middlewares/validation.middleware');

// Public endpoints
router.get('/', productController.getAllProducts);
router.get('/:id', productController.getProductById);
router.get('/:id/reviews', validateObjectId('id'), productController.getProductReviews);

// Authenticated customer endpoints
router.post('/:id/reviews', authMiddleware.verifyToken, validateObjectId('id'), productController.addReview);

// Vendor & Admin product management endpoints
router.post('/', authMiddleware.verifyToken, authMiddleware.checkRole(['vendor', 'admin']), productController.createProduct);
router.put('/:id', authMiddleware.verifyToken, authMiddleware.checkRole(['vendor', 'admin']), validateObjectId('id'), productController.updateProduct);
router.delete('/:id', authMiddleware.verifyToken, authMiddleware.checkRole(['vendor', 'admin']), validateObjectId('id'), productController.deleteProduct);
router.post('/:id/duplicate', authMiddleware.verifyToken, authMiddleware.checkRole(['vendor', 'admin']), validateObjectId('id'), productController.duplicateProduct);

// Vendor & Admin key pool management endpoints
router.post('/:id/keys', authMiddleware.verifyToken, authMiddleware.checkRole(['vendor', 'admin']), validateObjectId('id'), productController.uploadKeys);
router.get('/:id/keys', authMiddleware.verifyToken, authMiddleware.checkRole(['vendor', 'admin']), validateObjectId('id'), productController.getKeysList);

module.exports = router;
