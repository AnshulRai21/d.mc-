const express = require('express');
const router = express.Router();
const Order = require('../models/Order');
const authMiddleware = require('../middlewares/auth.middleware');

// GET /api/library
router.get('/', authMiddleware.verifyToken, async (req, res) => {
  try {
    const Order = require('../models/Order');
    const Product = require('../models/Product');
    
    // Find all completed orders for the user
    const orders = await Order.find({ 
       user: req.user.id, 
       status: 'completed' 
    }).populate('items.product');

    const libraryItems = [];
    
    orders.forEach(order => {
       order.items.forEach(item => {
          // If it has delivered keys, it belongs in library
          if (item.digitalDelivery && item.digitalDelivery.deliveryKey) {
             libraryItems.push({
                _id: item._id,
                orderId: order._id,
                orderNumber: order.orderNumber,
                productId: item.product?._id,
                productName: item.productName || (item.product ? item.product.productName : 'Game Item'),
                productImage: item.productImage || (item.product ? item.product.media.mainImage?.url : null),
                digitalKey: item.digitalDelivery.deliveryKey,
                purchasedAt: order.createdAt,
                status: 'ready'
             });
          }
       });

       // Also check the old digitalDelivery array structure if applicable
       if (order.digitalDelivery && order.digitalDelivery.deliveryKeys && order.digitalDelivery.deliveryKeys.length > 0) {
          order.digitalDelivery.deliveryKeys.forEach(k => {
             // Avoid duplication if already added via items
             const alreadyIn = libraryItems.find(li => li.digitalKey === k.key);
             if (!alreadyIn) {
                libraryItems.push({
                   _id: k._id || Math.random().toString(36).substring(7),
                   orderId: order._id,
                   orderNumber: order.orderNumber,
                   productId: k.productId,
                   productName: 'Digital Key Access',
                   digitalKey: k.key,
                   purchasedAt: order.createdAt,
                   status: 'ready'
                });
             }
          });
       }
    });

    return res.status(200).json({ 
       success: true, 
       library: libraryItems.sort((a,b) => new Date(b.purchasedAt).getTime() - new Date(a.purchasedAt).getTime())
    });
  } catch (err) {
    console.error('Library fetch error:', err);
    return res.status(500).json({ success: false, message: 'Failed to synchronize galactic library.' });
  }
});

// POST /api/library/download
router.post('/download', authMiddleware.verifyToken, async (req, res) => {
  try {
    const { libraryItemId } = req.body;
    
    // Check if user owns an order containing this item
    const order = await Order.findOne({
       user: req.user.id || req.user._id,
       'items._id': libraryItemId,
       status: 'completed'
    });

    if (!order) {
      return res.status(404).json({ success: false, message: 'Owned product not found in your library.' });
    }

    const item = order.items.id(libraryItemId);
    item.digitalDelivery.downloadHistory = item.digitalDelivery.downloadHistory || [];
    item.digitalDelivery.downloadHistory.push({
      downloadedAt: new Date(),
      ipAddress: req.ip || '127.0.0.1'
    });

    await order.save();
    return res.status(200).json({ success: true, message: 'Download tracker logged successfully.', item });
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message });
  }
});

module.exports = router;
