const express = require('express');
const router = express.Router();
const walletController = require('../controllers/wallet.controller');
const authMiddleware = require('../middlewares/auth.middleware');
const { walletTopupLimiter } = require('../middlewares/rateLimit.middleware');
const { validateWalletTopup } = require('../middlewares/validation.middleware');

router.use(authMiddleware.verifyToken);

router.get('/', walletController.getWallet);
router.post('/topup', walletTopupLimiter, validateWalletTopup, walletController.topupWallet);

module.exports = router;
