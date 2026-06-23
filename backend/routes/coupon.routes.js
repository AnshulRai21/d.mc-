const express = require('express');
const router = express.Router();
const Coupon = require('../models/Coupon');
const authMiddleware = require('../middlewares/auth.middleware');

// 1. Validate a coupon code during checkout
router.post('/validate', authMiddleware.verifyToken, async (req, res) => {
  try {
    const { code, subtotal } = req.body;
    if (!code) {
      return res.status(400).json({ success: false, message: 'Coupon code is required!' });
    }

    const uppercaseCode = code.toUpperCase().trim();
    
    // Check MongoDB first
    let coupon = await Coupon.findOne({ couponCode: uppercaseCode, isDeleted: false });
    
    // Seed standard promo coupon validations fallback
    const staticCoupons = {
      'GAMER20': { type: 'percentage', value: 20, maxDiscount: 500 },
      'ELITE10': { type: 'percentage', value: 10, maxDiscount: 1000 },
      'PRO50': { type: 'percentage', value: 50, maxDiscount: 200 },
      'INR150': { type: 'fixed', value: 150 }
    };

    let discountType = 'percentage';
    let discountValue = 0;
    let maxDisc = undefined;
    let minPur = 0;

    if (coupon) {
      if (coupon.status !== 'active') {
        return res.status(400).json({ success: false, message: 'This coupon is currently inactive atau paused.' });
      }
      if (coupon.validity && coupon.validity.endDate && new Date(coupon.validity.endDate) < new Date()) {
        return res.status(400).json({ success: false, message: 'This coupon has expired.' });
      }
      discountType = coupon.discount.type === 'percentage' ? 'percentage' : 'fixed';
      discountValue = coupon.discount.value;
      maxDisc = coupon.discount.maximumDiscount;
      minPur = coupon.minimumPurchase || 0;
    } else {
      const defaultCoupon = staticCoupons[uppercaseCode];
      if (!defaultCoupon) {
        return res.status(404).json({ success: false, message: 'Invalid coupon code! Try GAMER20 or PRO50.' });
      }
      discountType = defaultCoupon.type;
      discountValue = defaultCoupon.value;
      maxDisc = defaultCoupon.maxDiscount;
    }

    if (subtotal < minPur) {
      return res.status(400).json({ success: false, message: `Minimum purchase of ₹${minPur} is required for this coupon.` });
    }

    let discountAmount = 0;
    if (discountType === 'percentage') {
      discountAmount = (subtotal * discountValue) / 100;
      if (maxDisc && discountAmount > maxDisc) {
        discountAmount = maxDisc;
      }
    } else {
      discountAmount = discountValue;
    }

    discountAmount = Math.min(discountAmount, subtotal);

    return res.status(200).json({
      success: true,
      code: uppercaseCode,
      couponType: discountType,
      discountAmount: Number(discountAmount.toFixed(2)),
      message: `Coupon '${uppercaseCode}' applied successfully!`
    });
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message });
  }
});

// 2. Fetch coupons list
router.get('/', authMiddleware.verifyToken, async (req, res) => {
  try {
    let filter = { isDeleted: false };
    if (req.user.role === 'vendor') {
      filter.vendor = req.user.id;
    }
    const list = await Coupon.find(filter).sort({ createdAt: -1 });
    res.status(200).json({ success: true, coupons: list });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// 3. Create a coupon
router.post('/', authMiddleware.verifyToken, authMiddleware.checkRole(['vendor', 'admin']), async (req, res) => {
  try {
    const { couponCode, couponName, couponType, discountType, discountValue, maximumDiscount, minimumPurchase, startDate, endDate, usageLimit } = req.body;
    
    if (!couponCode) {
      return res.status(400).json({ success: false, message: 'Coupon code is required.' });
    }

    const uppercaseCode = couponCode.toUpperCase().trim();
    const exists = await Coupon.findOne({ couponCode: uppercaseCode, isDeleted: false });
    if (exists) {
      return res.status(400).json({ success: false, message: 'Coupon code already exists.' });
    }

    const couponId = `CPN-${Math.random().toString(36).substring(2, 7).toUpperCase()}-${Date.now().toString().substring(8)}`;
    const newCoupon = new Coupon({
      couponId,
      vendor: req.user.id,
      couponCode: uppercaseCode,
      couponName: couponName || uppercaseCode,
      couponType: couponType || 'percentage_discount',
      discount: {
        type: discountType || 'percentage',
        value: Number(discountValue || 10),
        maximumDiscount: maximumDiscount ? Number(maximumDiscount) : undefined
      },
      minimumPurchase: minimumPurchase ? Number(minimumPurchase) : 0,
      validity: {
        startDate: startDate ? new Date(startDate) : new Date(),
        endDate: endDate ? new Date(endDate) : new Date(Date.now() + 30 * 24 * 60 * 60 * 1000),
        isActive: true
      },
      usageLimit: {
        totalUsageLimit: usageLimit ? Number(usageLimit) : 100,
        usagePerUser: 1,
        totalTimesUsed: 0
      },
      status: 'active'
    });

    await newCoupon.save();
    res.status(201).json({ success: true, coupon: newCoupon });
  } catch (err) {
    res.status(400).json({ success: false, message: err.message });
  }
});

// 4. Update coupon status or attributes
router.put('/:id', authMiddleware.verifyToken, authMiddleware.checkRole(['vendor', 'admin']), async (req, res) => {
  try {
    const coupon = await Coupon.findById(req.params.id);
    if (!coupon) return res.status(404).json({ success: false, message: 'Coupon not found.' });

    if (req.user.role === 'vendor' && coupon.vendor && coupon.vendor.toString() !== req.user.id.toString()) {
      return res.status(403).json({ success: false, message: 'Unauthorized usage.' });
    }

    const { status, couponName, discountValue, minimumPurchase, endDate, isActive } = req.body;
    if (status) coupon.status = status;
    if (isActive !== undefined) coupon.validity.isActive = isActive;
    if (couponName) coupon.couponName = couponName;
    if (discountValue !== undefined) coupon.discount.value = Number(discountValue);
    if (minimumPurchase !== undefined) coupon.minimumPurchase = Number(minimumPurchase);
    if (endDate) coupon.validity.endDate = new Date(endDate);

    await coupon.save();
    res.status(200).json({ success: true, coupon });
  } catch (err) {
    res.status(400).json({ success: false, message: err.message });
  }
});

// 5. Delete coupon
router.delete('/:id', authMiddleware.verifyToken, authMiddleware.checkRole(['vendor', 'admin']), async (req, res) => {
  try {
    const coupon = await Coupon.findById(req.params.id);
    if (!coupon) return res.status(404).json({ success: false, message: 'Coupon not found.' });

    if (req.user.role === 'vendor' && coupon.vendor && coupon.vendor.toString() !== req.user.id.toString()) {
      return res.status(403).json({ success: false, message: 'Unauthorized usage.' });
    }

    coupon.isDeleted = true;
    await coupon.save();
    res.status(200).json({ success: true, message: 'Coupon deleted successfully.' });
  } catch (err) {
    res.status(400).json({ success: false, message: err.message });
  }
});

module.exports = router;
