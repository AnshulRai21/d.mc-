// Lazy initialized Stripe mock/real proxy
let stripeClient = null;

const getStripe = () => {
  if (!stripeClient) {
    const key = process.env.STRIPE_SECRET_KEY;
    if (!key) {
      console.warn('STRIPE_SECRET_KEY is empty. Initializing sandbox mock client.');
      stripeClient = {
        paymentIntents: {
          create: async (params) => {
            console.log('Stripe Sandbox Intent:', params);
            return {
              id: `pi_mock_${Math.random().toString(36).substring(7)}`,
              client_secret: `pi_mock_secret_${Math.random().toString(36).substring(7)}`,
              amount: params.amount,
              status: 'requires_payment_method'
            };
          }
        }
      };
    } else {
      const Stripe = require('stripe');
      stripeClient = new Stripe(key);
    }
  }
  return stripeClient;
};

module.exports = getStripe;
