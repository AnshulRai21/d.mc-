const orderService = require('./order.service');
const Transaction = require('../models/Transaction');
const mongoose = require('mongoose');
const logger = require('../utils/logger');

const webhookService = {
  processStripeEvent: async (event) => {
    logger.info(`Processing Stripe Webhook: ${event.type}`, { eventId: event.id });
    switch (event.type) {
      case 'checkout.session.completed':
        const session = event.data.object;
        const orderId = session.metadata.orderId;
        const transactionId = session.payment_intent;
        
        logger.payment('Stripe Payment Captured', { orderId, transactionId });
        
        if (!orderId) {
           logger.error('[Webhook] Stripe session missing orderId metadata');
           return;
        }

        // Fulfillment
        await orderService.handleGatewaySuccess(orderId, transactionId, 'stripe');
        
        // Create Transaction record (Idempotency handled by transactionId unique index)
        try {
           const order = await orderService.getOrderById(orderId);
           await new Transaction({
              transactionId: `STRIPE-${transactionId}`,
              transactionType: 'payment',
              amount: session.amount_total / 100,
              currency: session.currency?.toUpperCase() || 'INR',
              netAmount: session.amount_total / 100, // Handle fees later
              initiatedBy: order.user,
              status: 'completed',
              paymentMethod: { type: 'stripe' },
              paymentGateway: {
                 gatewayName: 'stripe',
                 gatewayTransactionId: transactionId
              }
           }).save();
        } catch (e) {
           if (e.code === 11000) {
              console.log('[Webhook] Duplicate transaction record skipped for stripe');
           } else {
              console.error('[Webhook] Failed to save transaction record:', e.message);
           }
        }
        break;

      case 'payment_intent.payment_failed':
        const failedIntent = event.data.object;
        const failedOrderId = failedIntent.metadata.orderId;
        if (failedOrderId) {
           const Order = require('../models/Order');
           await Order.findByIdAndUpdate(failedOrderId, {
              status: 'failed',
              'payment.status': 'failed',
              'payment.failureReason': failedIntent.last_payment_error?.message || 'Payment failed'
           });
        }
        break;
    }
  },

  processRazorpayEvent: async (body) => {
    const event = body.event;
    const payload = body.payload;
    logger.info(`Processing Razorpay Webhook: ${event}`, { body });

    switch (event) {
      case 'payment.captured':
        const payment = payload.payment.entity;
        const orderId = payment.notes.orderId;
        const transactionId = payment.id;

        logger.payment('Razorpay Payment Captured', { orderId, transactionId });

        if (!orderId) return;

        await orderService.handleGatewaySuccess(orderId, transactionId, 'razorpay');

        try {
           const order = await orderService.getOrderById(orderId);
           await new Transaction({
              transactionId: `RAZOR-${transactionId}`,
              transactionType: 'payment',
              amount: payment.amount / 100,
              currency: payment.currency?.toUpperCase() || 'INR',
              netAmount: payment.amount / 100,
              initiatedBy: order.user,
              status: 'completed',
              paymentMethod: { type: 'razorpay' },
              paymentGateway: {
                 gatewayName: 'razorpay',
                 gatewayTransactionId: transactionId
              }
           }).save();
        } catch (e) {
            if (e.code === 11000) {
               console.log('[Webhook] Duplicate transaction record skipped for razorpay');
            } else {
               console.error('[Webhook] Failed to save transaction record:', e.message);
            }
        }
        break;

      case 'payment.failed':
          const failedPayment = payload.payment.entity;
          const fOrderId = failedPayment.notes.orderId;
          if (fOrderId) {
             const Order = require('../models/Order');
             await Order.findByIdAndUpdate(fOrderId, {
                status: 'failed',
                'payment.status': 'failed',
                'payment.failureReason': failedPayment.error_description || 'Payment failed'
             });
          }
          break;
    }
  }
};

module.exports = webhookService;
