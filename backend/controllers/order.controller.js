const orderService = require('../services/order.service');

const orderController = {
  createOrder: async (req, res, next) => {
    try {
      const order = await orderService.createOrder(req.user._id, req.body);
      res.status(201).json({ success: true, order });
    } catch (error) {
      res.status(400).json({ success: false, message: error.message });
    }
  },

  getUserOrders: async (req, res, next) => {
    try {
      const orders = await orderService.getUserOrders(req.user._id);
      res.status(200).json({ success: true, orders });
    } catch (error) {
      res.status(500).json({ success: false, message: error.message });
    }
  },

  getOrderById: async (req, res, next) => {
    try {
      const order = await orderService.getOrderById(req.params.id);
      // Validate customer ownership
      if (order.user.toString() !== req.user._id.toString() && req.user.role !== 'admin' && req.user.role !== 'vendor') {
        return res.status(403).json({ success: false, message: 'Unauthorized access to this order.' });
      }
      res.status(200).json({ success: true, order });
    } catch (error) {
      res.status(404).json({ success: false, message: error.message });
    }
  },

  cancelOrder: async (req, res, next) => {
    try {
      const order = await orderService.cancelOrder(req.params.id, req.user._id);
      res.status(200).json({ success: true, order, message: 'Order cancelled successfully' });
    } catch (error) {
      res.status(400).json({ success: false, message: error.message });
    }
  }
};

module.exports = orderController;
