let razorpayClient = null;

const getRazorpay = () => {
  if (!razorpayClient) {
    const keyId = process.env.RAZORPAY_KEY_ID;
    const keySecret = process.env.RAZORPAY_KEY_SECRET;
    if (!keyId || !keySecret) {
      console.warn('RAZORPAY credentials missing. Initializing sandbox mock client.');
      razorpayClient = {
        orders: {
          create: async (params) => {
            console.log('Razorpay Sandbox Order:', params);
            return {
              id: `order_mock_${Math.random().toString(36).substring(7)}`,
              amount: params.amount,
              currency: params.currency,
              status: 'created'
            };
          }
        }
      };
    } else {
      const Razorpay = require('razorpay');
      razorpayClient = new Razorpay({ key_id: keyId, key_secret: keySecret });
    }
  }
  return razorpayClient;
};

module.exports = getRazorpay;
