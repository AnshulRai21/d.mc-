const express = require('express');
const router = express.Router();
const orderController = require('../controllers/order.controller');
const authMiddleware = require('../middlewares/auth.middleware');
const { orderPaymentLimiter } = require('../middlewares/rateLimit.middleware');
const { validateOrderCreate, validateObjectId } = require('../middlewares/validation.middleware');

router.use(authMiddleware.verifyToken);

router.post('/', orderPaymentLimiter, validateOrderCreate, orderController.createOrder);
router.get('/', orderController.getUserOrders);
router.get('/:id', validateObjectId('id'), orderController.getOrderById);
router.patch('/:id/cancel', validateObjectId('id'), orderController.cancelOrder);

module.exports = router;
