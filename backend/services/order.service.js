const mongoose = require('mongoose');
const User = require('../models/User');
const Wallet = require('../models/Wallet');
const Order = require('../models/Order');
const Product = require('../models/Product');
const keyvaultService = require('./keyvault.service');
const logger = require('../utils/logger');
const { isValidObjectId } = require('../utils/validateObjectId');

const orderService = {
  createOrder: async (userId, cartDetails) => {
    // This is for Wallet payment or initial pending orders for external gateways
    const session = await mongoose.startSession();
    session.startTransaction();

    try {
      const user = await User.findById(userId).session(session);
      if (!user) throw new Error('User not found!');

      let chosenAddress;
      if (cartDetails.deliveryAddress && typeof cartDetails.deliveryAddress === 'string') {
        const Address = require('../models/Address');
        chosenAddress = await Address.findOne({ _id: cartDetails.deliveryAddress, userId }).session(session);
      } else if (cartDetails.deliveryAddress && typeof cartDetails.deliveryAddress === 'object') {
        chosenAddress = cartDetails.deliveryAddress;
      }

      if (!chosenAddress) {
        const Address = require('../models/Address');
        chosenAddress = await Address.findOne({ userId: userId, isDefault: true }).session(session) || 
                        await Address.findOne({ userId: userId }).session(session);
      }

      if (!chosenAddress) {
        throw new Error('Please add a delivery address before placing an order.');
      }

      const orderTotal = cartDetails.summary?.total !== undefined ? cartDetails.summary.total : cartDetails.summary || 0;
      const paymentMethod = cartDetails.paymentMethod || 'wallet';

      if (paymentMethod === 'wallet') {
        const wallet = await Wallet.findOne({ owner: userId }).session(session);
        if (!wallet) throw new Error('Wallet not found! Please top-up or activate your wallet.');
        if (wallet.balance.currentBalance < orderTotal) {
           throw new Error('Insufficient wallet balance!');
        }
      }

      // Step: Create Order items
      const orderItems = [];
      const orderNumber = `#GG${Date.now().toString().slice(-6)}${Math.random().toString(36).substring(2,4).toUpperCase()}`;

      for (const item of cartDetails.items) {
        const prodId = item.product._id || item.product;
        if (!isValidObjectId(prodId)) {
           throw new Error(`Invalid Product ID encountered: "${prodId}".`);
        }
        
        const realProduct = await Product.findById(prodId).session(session);
        if (!realProduct) throw new Error(`Product not found: ${prodId}`);

        orderItems.push({
          product: realProduct._id,
          productName: realProduct.productName,
          productImage: realProduct.media.mainImage?.url,
          unitPrice: item.price,
          quantity: item.quantity,
          totalPrice: item.total || (item.price * item.quantity),
          digitalDelivery: { isDigital: true }
        });
      }

      const newOrder = new Order({
        user: user._id,
        userEmail: user.email || 'customer@gamingstore.com',
        userName: user.firstName + ' ' + (user.lastName || ''),
        items: orderItems,
        pricing: {
           subtotal: cartDetails.summary?.subtotal || orderTotal,
           total: orderTotal,
           couponDiscount: cartDetails.summary?.discount || 0,
           loyaltyPointsUsed: cartDetails.summary?.rewardsApplied || 0,
           walletAmountUsed: cartDetails.summary?.walletApplied || 0,
           tax: cartDetails.summary?.tax || 0,
        },
        shippingAddress: {
          fullName: chosenAddress.fullName,
          mobileNumber: chosenAddress.mobileNumber || chosenAddress.phone || '',
          street: `${chosenAddress.houseNumber || ''}, ${chosenAddress.street || chosenAddress.streetAddress || ''}`,
          city: chosenAddress.city,
          state: chosenAddress.state,
          country: chosenAddress.country || 'India',
          postalCode: chosenAddress.postalCode
        },
        shipping: {
          method: 'digital',
          address: {
            fullName: chosenAddress.fullName,
            street: `${chosenAddress.houseNumber || ''}, ${chosenAddress.street || chosenAddress.streetAddress || ''}`,
            city: chosenAddress.city,
            postalCode: chosenAddress.postalCode,
            country: chosenAddress.country || 'India'
          }
        },
        status: paymentMethod === 'wallet' ? 'completed' : 'pending',
        payment: {
            method: paymentMethod,
            status: paymentMethod === 'wallet' ? 'completed' : 'pending',
            amount: orderTotal
        }
      });

      const savedOrder = await newOrder.save({ session });

      // If it's a wallet order, fulfill it immediately
      if (paymentMethod === 'wallet') {
         logger.audit('Initiating Immediate Wallet Fulfillment', { orderNumber: savedOrder.orderNumber, userId });
         await this.fulfillOrderInternal(savedOrder, userId, session);
      }

      await session.commitTransaction();
      session.endSession();
      return savedOrder;
    } catch (error) {
      await session.abortTransaction();
      session.endSession();
      throw new Error(`Order Preparation Failed: ${error.message}`);
    }
  },

  fulfillOrderInternal: async (order, userId, session) => {
    // 1. Assign Keys
    const deliveryKeys = [];
    for (const item of order.items) {
      const keys = await keyvaultService.reserveKeys(item.product, item.quantity, session);
      const keyIds = keys.map(k => k._id.toString());
      const soldCodes = await keyvaultService.sellKeys(item.product, userId, order._id, keyIds, session);
      
      item.digitalDelivery.deliveredAt = new Date();
      item.digitalDelivery.deliveryKey = soldCodes.join(', '); // For simplicity if multiple
      item.itemStatus = 'digital_delivered';
      
      soldCodes.forEach(code => {
        deliveryKeys.push({
           productId: item.product,
           key: code,
           deliveredAt: new Date()
        });
      });
    }

    order.digitalDelivery = {
      deliveryKeys: deliveryKeys,
      isDigitalOrder: true,
      deliveredAt: new Date()
    };
    order.status = 'completed';
    order.payment.status = 'completed';
    order.payment.paidAt = new Date();

    // 2. Process Wallet Deduction (if wallet payment)
    if (order.payment.method === 'wallet') {
      const wallet = await Wallet.findOne({ owner: userId }).session(session);
      wallet.balance.currentBalance -= order.pricing.total;
      wallet.balance.totalSpent += order.pricing.total;
      wallet.transactions.push({
        transactionId: `TXN-W-${Date.now()}`,
        type: 'debit',
        amount: order.pricing.total,
        description: `Order ${order.orderNumber} Payment`,
        relatedOrder: order._id,
        status: 'completed',
        balanceBefore: wallet.balance.currentBalance + order.pricing.total,
        balanceAfter: wallet.balance.currentBalance
      });
      await wallet.save({ session });
    }

    // 3. Rewards & Points
    const user = await User.findById(userId).session(session);
    const earnedPoints = Math.round(order.pricing.total / 10);
    user.rewardPoints = (user.rewardPoints || 0) + earnedPoints;
    await user.save({ session });

    logger.audit('Order Fulfillment Successfully Completed', { 
       orderId: order._id, 
       orderNumber: order.orderNumber,
       assignedKeys: deliveryKeys.length 
    });

    await order.save({ session });
  },

  handleGatewaySuccess: async (orderId, gatewayTransactionId, gatewayName) => {
    const session = await mongoose.startSession();
    session.startTransaction();

    try {
      const order = await Order.findById(orderId).session(session);
      if (!order) throw new Error('Order not found');

      // Idempotency check
      if (order.status === 'completed' || order.payment.transactionId === gatewayTransactionId) {
        await session.abortTransaction();
        session.endSession();
        return order;
      }

      order.payment.transactionId = gatewayTransactionId;
      order.payment.paymentGateway = gatewayName;
      
      try {
        await orderService.fulfillOrderInternal(order, order.user, session);
      } catch (fulfillError) {
        // Log to Recovery Queue
        const RecoveryQueue = require('../models/RecoveryQueue');
        await new RecoveryQueue({
           orderId: order._id,
           userId: order.user,
           gatewayName,
           transactionId: gatewayTransactionId,
           error: fulfillError.message
        }).save({ session });
        
        throw fulfillError;
      }

      await session.commitTransaction();
      session.endSession();
      return order;
    } catch (e) {
      await session.abortTransaction();
      session.endSession();
      console.error(`[OrderFulfillment] Failed for ${orderId}: ${e.message}`);
      throw e;
    }
  },

  getUserOrders: async (userId) => {
    return await Order.find({ user: userId }).populate('items.product').sort('-createdAt');
  },

  getOrderById: async (id) => {
    const order = await Order.findById(id).populate('items.product');
    if (!order) throw new Error('Order not found!');
    return order;
  },

  cancelOrder: async (orderId, userId) => {
    const session = await mongoose.startSession();
    session.startTransaction();
    
    try {
      const order = await Order.findById(orderId).session(session);
      if (!order) throw new Error('Order not found');
      if (order.user.toString() !== userId.toString()) throw new Error('Unauthorized');
      if (order.status === 'cancelled') throw new Error('Order is already cancelled');

      // Update Order Status
      order.status = 'cancelled';
      order.payment.status = 'refunded';
      
      // Revoke keys -> Actually, just put them back or leave them since it's hard to un-see them.
      // For this SaaS, we will refund the wallet balance.
      if (order.payment.method === 'wallet') {
          const wallet = await Wallet.findOne({ owner: userId }).session(session);
          if (wallet) {
              wallet.balance.currentBalance += order.pricing.total;
              wallet.transactions.push({
                 type: 'credit',
                 amount: order.pricing.total,
                 description: `Refund for Order ${order.orderNumber}`,
                 relatedOrder: order._id,
                 status: 'completed'
              });
              await wallet.save({ session });
          }
      }

      await order.save({ session });
      await session.commitTransaction();
      session.endSession();
      
      return order;
    } catch (e) {
      await session.abortTransaction();
      session.endSession();
      throw e;
    }
  }
};

module.exports = orderService;
