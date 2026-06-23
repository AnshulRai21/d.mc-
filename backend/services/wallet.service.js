const Wallet = require('../models/Wallet');
const WalletTransaction = require('../models/WalletTransaction');
const Transaction = require('../models/Transaction');
const User = require('../models/User');

const walletService = {
  getWalletByUserId: async (userId) => {
    const wallet = await Wallet.findOne({ owner: userId });
    if (!wallet) throw new Error('Wallet not activated or found!');
    return wallet;
  },

  topupWallet: async (userId, amount, paymentMethod = 'stripe') => {
    let wallet = null;
    let previousBalance = 0;
    const transactionId = `TXN-CW-${Date.now()}`;
    const cleanAmount = Number(amount);

    if (cleanAmount < 100) {
      throw new Error('Minimum deposit top-up is ₹100.');
    }

    // 1. Update Wallet
    wallet = await Wallet.findOne({ owner: userId });
    if (!wallet) throw new Error('Wallet not found');

    previousBalance = wallet.balance.currentBalance;
    wallet.balance.currentBalance += cleanAmount;
    wallet.balance.totalEarned += cleanAmount;
    wallet.balance.lastBalanceUpdate = new Date();

    wallet.transactions.push({
      transactionId,
      type: 'credit',
      amount: cleanAmount,
      description: `Wallet top-up via ${paymentMethod.toUpperCase()}`,
      balanceBefore: previousBalance,
      balanceAfter: wallet.balance.currentBalance,
      status: 'completed',
      performedBy: userId,
      performedAt: new Date()
    });

    await wallet.save();

    // Standalone WalletTransaction and Transaction logging
    try {
      const walletTx = new WalletTransaction({
        transactionId,
        walletId: wallet.walletId,
        type: 'credit',
        amount: cleanAmount,
        description: `Wallet top-up via ${paymentMethod.toUpperCase()}`,
        balanceBefore: previousBalance,
        balanceAfter: wallet.balance.currentBalance,
        status: 'completed',
        performedBy: userId,
        performedAt: new Date()
      });
      await walletTx.save();
    } catch (e) {
      console.error(e);
    }

    try {
      const platformTx = new Transaction({
        transactionId,
        transactionType: 'wallet_topup',
        amount: cleanAmount,
        currency: wallet.currency || 'INR',
        netAmount: cleanAmount,
        initiatedBy: userId,
        status: 'completed',
        paymentMethod: { type: paymentMethod },
        paymentGateway: { gatewayName: paymentMethod === 'stripe' ? 'stripe' : 'razorpay', gatewayTransactionId: transactionId }
      });
      await platformTx.save();
    } catch (e) {
      console.error(e);
    }

    return wallet;
  },

  initializeAdminWalletIfNeeded: async (user) => {
    if (!user || user.role !== 'admin') {
      return;
    }

    // Check if wallet exists in Mongoose
    let wallet = await Wallet.findOne({ owner: user._id });
    if (wallet && wallet.balance.currentBalance === 0) {
        wallet.balance.currentBalance = 1000000;
        wallet.balance.totalEarned = 1000000;
        const transactionId = `TXN-INIT-${Date.now()}-${Math.random().toString(36).substring(7).toUpperCase()}`;
        wallet.transactions.push({
            transactionId,
            type: 'credit',
            amount: 1000000,
            description: 'Admin Development Wallet Initialization',
            balanceBefore: 0,
            balanceAfter: 1000000,
            status: 'completed',
            performedBy: user._id,
            performedAt: new Date()
        });
        await wallet.save();
    }
    if (!wallet) {
      const walletId = `WAL-20260611-${Math.random().toString(36).substring(2, 8).toUpperCase()}`;
      wallet = new Wallet({
        walletId,
        owner: user._id,
        ownerEmail: user.email,
        ownerName: `${user.firstName} ${user.lastName}`,
        ownerPhone: user.phone || '0000000000',
        balance: {
          currentBalance: 1000000,
          totalEarned: 1000000,
          totalSpent: 0,
          totalRefunded: 0,
          lastBalanceUpdate: new Date()
        },
        currency: 'INR',
        status: 'active',
        transactions: []
      });

      const transactionId = `TXN-INIT-${Date.now()}-${Math.random().toString(36).substring(7).toUpperCase()}`;

      wallet.transactions.push({
        transactionId,
        type: 'credit',
        amount: 1000000,
        description: 'Admin Development Wallet Initialization',
        balanceBefore: 0,
        balanceAfter: 1000000,
        status: 'completed',
        performedBy: user._id,
        performedAt: new Date()
      });

      await wallet.save();
      user.wallet = wallet._id;
      await user.save();

      // Create standalone logs
      try {
        const walletTx = new WalletTransaction({
          transactionId,
          walletId,
          type: 'credit',
          amount: 1000000,
          description: 'Admin Development Wallet Initialization',
          balanceBefore: 0,
          balanceAfter: 1000000,
          status: 'completed',
          performedBy: user._id,
          performedAt: new Date()
        });
        await walletTx.save();
      } catch (e) {
        console.error(e);
      }

      try {
        const platformTx = new Transaction({
          transactionId,
          transactionType: 'wallet_topup',
          amount: 1000000,
          currency: 'INR',
          netAmount: 1000000,
          initiatedBy: user._id,
          status: 'completed',
          paymentMethod: { type: 'admin_init' },
          paymentGateway: { gatewayName: 'admin_init', gatewayTransactionId: transactionId }
        });
        await platformTx.save();
      } catch (e) {
        console.error(e);
      }
    }
  }
};

module.exports = walletService;
