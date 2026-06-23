const Wallet = require('../models/Wallet');

const paymentService = {
  verifyPayment: async (userId, amount, method, currency = 'INR', details = {}) => {
    console.log(`[PaymentService] Verifying payment of ${currency} ${amount} via ${method} for user ${userId}`);
    
    // Simulate payment authorization
    if (amount <= 0) {
      throw new Error('Payment amount must be greater than zero.');
    }

    if (method === 'wallet') {
      const wallet = await Wallet.findOne({ owner: userId });
      if (!wallet) {
        throw new Error('Wallet not activated or found!');
      }
      if (wallet.balance.currentBalance < amount) {
        throw new Error(`Insufficient wallet balance. Required: ₹${amount}, Available: ₹${wallet.balance.currentBalance}`);
      }
      return {
        success: true,
        transactionId: `TXN-W-${Math.random().toString(36).substring(2, 9).toUpperCase()}`,
        gateway: 'internal_wallet',
        status: 'completed',
        amount,
        currency,
        paidAt: new Date().toISOString()
      };
    } else {
      // Simulate Stripe/Razorpay external validation
      return {
        success: true,
        transactionId: `TXN-EXT-${Math.random().toString(36).substring(2, 9).toUpperCase()}`,
        gateway: method === 'stripe' ? 'stripe' : 'razorpay',
        status: 'completed',
        amount,
        currency,
        paidAt: new Date().toISOString()
      };
    }
  },

  refundPayment: async (userId, transactionId, amount) => {
    console.log(`[PaymentService] Processing refund for transation ${transactionId}, amount ${amount}`);
    
    const wallet = await Wallet.findOne({ owner: userId });
    if (wallet) {
      const previousBalance = wallet.balance.currentBalance;
      wallet.balance.currentBalance += Number(amount);
      wallet.balance.totalRefunded += Number(amount);
      wallet.balance.lastBalanceUpdate = new Date();
      wallet.transactions.push({
        transactionId: `REF-${Math.random().toString(36).substring(2,6).toUpperCase()}`,
        type: 'credit',
        amount: Number(amount),
        description: `Refund of payment ${transactionId}`,
        balanceBefore: previousBalance,
        balanceAfter: wallet.balance.currentBalance,
        status: 'completed',
        performedAt: new Date()
      });
      await wallet.save();
    }
    return {
      success: true,
      refundId: `REF-${Math.random().toString(36).substring(2, 9).toUpperCase()}`,
      status: 'completed'
    };
  }
};

module.exports = paymentService;
