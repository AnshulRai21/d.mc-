const User = require('../models/User');
const Store = require('../models/Store');
const Order = require('../models/Order');
const Product = require('../models/Product');

const adminController = {
  seedAdminWallet: async (req, res) => {
    try {
      const Wallet = require('../models/Wallet');
      const WalletTransaction = require('../models/WalletTransaction');
      const user = req.user;
      
      let wallet = await Wallet.findOne({ owner: user._id });
      if (!wallet) {
         return res.status(404).json({ success: false, message: 'Wallet not found' });
      }
      if (wallet.balance.currentBalance === 0) {
         wallet.balance.currentBalance = 1000000;
         wallet.balance.totalEarned = 1000000;
         wallet.transactions.push({
           transactionId: `TXN-SEED-${Date.now()}`,
           type: 'credit',
           amount: 1000000,
           description: 'Emergency Seed',
           balanceBefore: 0,
           balanceAfter: 1000000,
           status: 'completed',
           performedBy: user._id
         });
         await wallet.save();
      }
      res.status(200).json({ success: true, wallet });
    } catch (error) {
      res.status(500).json({ success: false, message: error.message });
    }
  },

  getAnalytics: async (req, res) => {
    try {
      const totalUsers = await User.countDocuments({ role: 'user' });
      const totalVendors = await User.countDocuments({ role: 'vendor' });
      const pendingVendors = await Store.countDocuments({ status: 'inactive', isVerified: false });
      
      const orders = await Order.find({ paymentStatus: 'completed' });
      const totalOrders = orders.length;
      const totalRevenue = orders.reduce((acc, curr) => acc + (curr.totalAmount || 0), 0);
      
      const activeProducts = await Product.countDocuments({ status: 'active' });

      res.status(200).json({
        success: true,
        analytics: {
          totalUsers,
          totalVendors,
          pendingVendors,
          totalOrders,
          totalRevenue,
          activeProducts,
          supportTickets: 0, // Placeholder
          activeSubscriptions: 0 // Placeholder
        }
      });
    } catch (error) {
      res.status(500).json({ success: false, message: error.message });
    }
  }
};

module.exports = adminController;
