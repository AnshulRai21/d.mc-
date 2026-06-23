const express = require('express');
const router = express.Router();
const authMiddleware = require('../middlewares/auth.middleware');
const orderService = require('../services/order.service');
const getStripe = require('../config/stripe');
const webhookService = require('../services/webhook.service');

// Standard API middleware for regular routes
const apiRouter = express.Router();
apiRouter.use(authMiddleware.verifyToken);

apiRouter.post('/create-checkout-session', async (req, res) => {
  const stripe = getStripe();
  try {
    // 1. Prepare Order in 'pending' status
    const order = await orderService.createOrder(req.user.id || req.user._id, { 
       ...req.body, 
       paymentMethod: 'stripe' 
    });

    // 2. Create Stripe Checkout Session
    const origin = req.get('origin') || 'http://localhost:3000';
    
    // Check if mock
    if (stripe.paymentIntents) {
       // Mock logic
       return res.json({ 
          id: `mock_session_${Date.now()}`, 
          url: `${origin}/order-success?orderId=${order._id}`,
          isMock: true 
       });
    }

    const session = await stripe.checkout.sessions.create({
      payment_method_types: ['card'],
      line_items: order.items.map(item => ({
        price_data: {
          currency: (order.pricing.currency || 'INR').toLowerCase(),
          product_data: {
            name: item.productName || 'Gaming Vault Purchase',
            images: item.productImage ? [item.productImage] : [],
          },
          unit_amount: Math.round(item.unitPrice * 100),
        },
        quantity: item.quantity,
      })),
      mode: 'payment',
      success_url: `${origin}/order-success?orderId=${order._id}&session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${origin}/order-failed?orderId=${order._id}`,
      metadata: {
        orderId: order._id.toString(),
        userId: (req.user.id || req.user._id).toString()
      },
      customer_email: req.user.email
    });

    res.json({ id: session.id, url: session.url });
  } catch (err) {
    console.error('[Stripe] Session Create Error:', err);
    res.status(500).json({ success: false, message: err.message });
  }
});

router.post('/webhook', express.raw({ type: 'application/json' }), async (req, res) => {
  const stripe = getStripe();
  const sig = req.headers['stripe-signature'];
  let event;

  try {
    const endpointSecret = process.env.STRIPE_WEBHOOK_SECRET || 'whsec_mock';
    
    // In local dev with mock stripe, we might skip signature check if secret starts with 'whsec_mock'
    if (endpointSecret === 'whsec_mock') {
       event = JSON.parse(req.body.toString());
    } else {
       event = stripe.webhooks.constructEvent(req.body, sig, endpointSecret);
    }
  } catch (err) {
    console.error(`⚠️ Webhook signature verification failed.`, err.message);
    return res.status(400).send(`Webhook Error: ${err.message}`);
  }

  try {
    await webhookService.processStripeEvent(event);
    res.status(200).json({ received: true });
  } catch (err) {
    console.error(`[Webhook] Error processing Stripe event:`, err.message);
    res.status(500).json({ error: 'Internal processing error' });
  }
});

router.use('/', apiRouter);

module.exports = router;
