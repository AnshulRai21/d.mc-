const express = require('express');
const router = express.Router();
const crypto = require('crypto');
const authMiddleware = require('../middlewares/auth.middleware');
const orderService = require('../services/order.service');
const getRazorpay = require('../config/razorpay');
const webhookService = require('../services/webhook.service');

// Standard API for checkout initiation
const apiRouter = express.Router();
apiRouter.use(authMiddleware.verifyToken);

apiRouter.post('/create-order', async (req, res) => {
  const razorpay = getRazorpay();
  try {
     // 1. Prepare Order
     const order = await orderService.createOrder(req.user.id || req.user._id, {
        ...req.body,
        paymentMethod: 'razorpay'
     });

     // 2. Create Razorpay External Order
     const razorOrder = await razorpay.orders.create({
        amount: Math.round(order.pricing.total * 100), // in paise
        currency: order.pricing.currency || 'INR',
        receipt: order.orderId,
        notes: {
           orderId: order._id.toString(),
           userId: (req.user.id || req.user._id).toString()
        }
     });

     res.json({
        success: true,
        key: process.env.RAZORPAY_KEY_ID || 'rzp_test_mock',
        amount: razorOrder.amount,
        currency: razorOrder.currency,
        order_id: razorOrder.id,
        app_order_id: order._id,
        isMock: !!razorpay.orders.create.toString().includes('Sandbox')
     });
  } catch (err) {
     console.error('[Razorpay] Order creation error:', err);
     res.status(500).json({ success: false, message: 'Failed to initiate Razorpay transaction.' });
  }
});

router.post('/webhook', express.json(), async (req, res) => {
  const secret = process.env.RAZORPAY_WEBHOOK_SECRET || 'rzp_wh_secret_mock';
  const signature = req.headers['x-razorpay-signature'];

  try {
     // Verify Signature
     const shasum = crypto.createHmac('sha256', secret);
     shasum.update(JSON.stringify(req.body));
     const digest = shasum.digest('hex');

     if (digest !== signature && secret !== 'rzp_wh_secret_mock') {
        console.error('[Webhook] Razorpay signature mismatch');
        return res.status(400).json({ error: 'Signature mismatch' });
     }

     await webhookService.processRazorpayEvent(req.body);
     res.status(200).send('OK');
  } catch (err) {
     console.error('[Webhook] Razorpay Processing Error:', err.message);
     res.status(500).json({ error: 'Internal server error' });
  }
});

router.use('/', apiRouter);

module.exports = router;
