const walletService = require('../services/wallet.service');

const walletController = {
  getWallet: async (req, res, next) => {
    try {
      const wallet = await walletService.getWalletByUserId(req.user._id);
      res.status(200).json({ success: true, wallet });
    } catch (error) {
      res.status(404).json({ success: false, message: error.message });
    }
  },

  topupWallet: async (req, res, next) => {
    try {
      const { amount, paymentMethod } = req.body;
      const wallet = await walletService.topupWallet(req.user._id, amount, paymentMethod);
      res.status(200).json({ success: true, wallet });
    } catch (error) {
      res.status(400).json({ success: false, message: error.message });
    }
  }
};

module.exports = walletController;
