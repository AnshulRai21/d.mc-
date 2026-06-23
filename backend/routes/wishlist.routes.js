const express = require('express');
const router = express.Router();
const Wishlist = require('../models/Wishlist');
const authMiddleware = require('../middlewares/auth.middleware');

// GET /api/wishlist
router.get('/', authMiddleware.verifyToken, async (req, res) => {
  try {
    let userWishlist = await Wishlist.findOne({ user: req.user._id });
    
    if (!userWishlist) {
      userWishlist = new Wishlist({
        user: req.user._id,
        userEmail: req.user.email,
        items: []
      });
      await userWishlist.save();
    }
    
    return res.status(200).json({ success: true, items: userWishlist.items });
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message });
  }
});

// POST /api/wishlist/toggle
router.post('/toggle', authMiddleware.verifyToken, async (req, res) => {
  try {
    const { productId } = req.body;
    if (!productId) {
      return res.status(400).json({ success: false, message: 'ProductId is required!' });
    }

    let userWishlist = await Wishlist.findOne({ user: req.user._id });
    
    if (!userWishlist) {
      userWishlist = new Wishlist({
        user: req.user._id,
        userEmail: req.user.email,
        items: []
      });
    }

    const index = userWishlist.items.indexOf(productId);
    let added = false;
    if (index > -1) {
      userWishlist.items.splice(index, 1);
    } else {
      userWishlist.items.push(productId);
      added = true;
    }

    await userWishlist.save();
    return res.status(200).json({ success: true, items: userWishlist.items, added });
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message });
  }
});

module.exports = router;
