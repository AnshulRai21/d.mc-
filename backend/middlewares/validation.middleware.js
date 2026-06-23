const { isValidObjectId } = require('../utils/validateObjectId');

/**
 * Input validation helper middleware
 */
const validationMiddleware = {
  validateObjectId: (paramName = 'id') => (req, res, next) => {
    const id = req.params[paramName] || req.body[paramName] || req.query[paramName];
    if (id && !isValidObjectId(id)) {
      return res.status(400).json({
        success: false,
        message: `Invalid ID format for "${paramName}": ${id}. Must be a valid 24-character hexadecimal string.`
      });
    }
    next();
  },

  validateOrderCreate: (req, res, next) => {
    const { items, summary, paymentMethod } = req.body;

    if (!items || !Array.isArray(items) || items.length === 0) {
      return res.status(400).json({
        success: false,
        message: "Invalid payload: 'items' list must be a non-empty array."
      });
    }

    for (const item of items) {
      const prodId = item.product?._id || item.product;
      if (!prodId || !isValidObjectId(prodId)) {
        return res.status(400).json({
          success: false,
          message: `Invalid payload: Product ID "${prodId}" is invalid or missing.`
        });
      }
      if (typeof item.quantity !== 'number' || item.quantity <= 0) {
        return res.status(400).json({
          success: false,
          message: "Invalid payload: Quantity must be a positive number greater than 0."
        });
      }
      const itemPrice = item.price || item.unitPrice;
      if (typeof itemPrice !== 'number' || itemPrice < 0) {
        return res.status(400).json({
          success: false,
          message: "Invalid payload: Price must be a valid non-negative number."
        });
      }
    }

    if (!summary || typeof summary.total !== 'number' || summary.total < 0) {
      return res.status(400).json({
        success: false,
        message: "Invalid payload: Receipt 'summary.total' amount of transaction is missing or invalid."
      });
    }

    const validMethods = ['wallet', 'stripe', 'razorpay', 'paypal', 'credit_card'];
    if (paymentMethod && !validMethods.includes(paymentMethod)) {
      return res.status(400).json({
        success: false,
        message: `Invalid payment method: Accepted methods are: ${validMethods.join(', ')}`
      });
    }

    next();
  },

  validateWalletTopup: (req, res, next) => {
    const { amount, paymentMethod } = req.body;

    if (amount === undefined || typeof amount !== 'number' || amount <= 0) {
      return res.status(400).json({
        success: false,
        message: "Invalid transaction: Deposit amount must be a positive number greater than zero."
      });
    }

    if (!paymentMethod) {
      return res.status(400).json({
        success: false,
        message: "Invalid transaction: Payment method is required for loading funds."
      });
    }

    next();
  }
};

module.exports = validationMiddleware;
