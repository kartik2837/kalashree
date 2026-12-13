// controllers/couponController.js
import Coupon from '../models/Coupon.js';
import Order from '../models/Order.js';

// ============================================================
//  ADMIN – CRUD Operations
// ============================================================

// Get all coupons (with filters, pagination)
export const getAllCoupons = async (req, res) => {
  try {
    const { page = 1, limit = 20, search, isActive } = req.query;
    const query = {};
    if (search) {
      query.code = { $regex: search, $options: 'i' };
    }
    if (isActive !== undefined) {
      query.isActive = isActive === 'true';
    }
    const skip = (page - 1) * limit;
    const [coupons, total] = await Promise.all([
      Coupon.find(query)
        .populate('createdBy', 'fullName email')
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(Number(limit)),
      Coupon.countDocuments(query),
    ]);
    res.json({
      success: true,
      data: coupons,
      pagination: { total, page: Number(page), limit: Number(limit), totalPages: Math.ceil(total / limit) },
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// Get single coupon by ID
export const getCouponById = async (req, res) => {
  try {
    const coupon = await Coupon.findById(req.params.id).populate('createdBy', 'fullName email');
    if (!coupon) return res.status(404).json({ success: false, message: 'Coupon not found' });
    res.json({ success: true, data: coupon });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// Create coupon (Admin only)
export const createCoupon = async (req, res) => {
  try {
    const {
      code,
      discountType,
      discountValue,
      minOrderAmount,
      maxDiscount,
      startDate,
      endDate,
      usageLimit,
      perUserLimit,
      applicableCategories,
      applicableProducts,
      isActive,
    } = req.body;

    // Validation
    if (!code) return res.status(400).json({ success: false, message: 'Coupon code is required' });
    if (!discountType) return res.status(400).json({ success: false, message: 'Discount type is required' });
    if (!discountValue || discountValue <= 0) return res.status(400).json({ success: false, message: 'Discount value must be > 0' });
    if (!startDate || !endDate) return res.status(400).json({ success: false, message: 'Start and end dates are required' });
    if (new Date(startDate) >= new Date(endDate)) {
      return res.status(400).json({ success: false, message: 'End date must be after start date' });
    }

    // Check if code already exists
    const existing = await Coupon.findOne({ code: code.toUpperCase() });
    if (existing) return res.status(400).json({ success: false, message: 'Coupon code already exists' });

    const coupon = new Coupon({
      code: code.toUpperCase(),
      discountType,
      discountValue,
      minOrderAmount: minOrderAmount || 0,
      maxDiscount: maxDiscount || null,
      startDate,
      endDate,
      usageLimit: usageLimit || null,
      perUserLimit: perUserLimit || 1,
      applicableCategories: applicableCategories || [],
      applicableProducts: applicableProducts || [],
      isActive: isActive !== undefined ? isActive : true,
      createdBy: req.user._id,
    });

    await coupon.save();
    res.status(201).json({ success: true, data: coupon, message: 'Coupon created successfully' });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// Update coupon
export const updateCoupon = async (req, res) => {
  try {
    const coupon = await Coupon.findById(req.params.id);
    if (!coupon) return res.status(404).json({ success: false, message: 'Coupon not found' });

    const {
      code,
      discountType,
      discountValue,
      minOrderAmount,
      maxDiscount,
      startDate,
      endDate,
      usageLimit,
      perUserLimit,
      applicableCategories,
      applicableProducts,
      isActive,
    } = req.body;

    if (code) {
      const existing = await Coupon.findOne({ code: code.toUpperCase(), _id: { $ne: req.params.id } });
      if (existing) return res.status(400).json({ success: false, message: 'Coupon code already exists' });
      coupon.code = code.toUpperCase();
    }
    if (discountType) coupon.discountType = discountType;
    if (discountValue !== undefined) coupon.discountValue = discountValue;
    if (minOrderAmount !== undefined) coupon.minOrderAmount = minOrderAmount;
    if (maxDiscount !== undefined) coupon.maxDiscount = maxDiscount;
    if (startDate) coupon.startDate = startDate;
    if (endDate) coupon.endDate = endDate;
    if (usageLimit !== undefined) coupon.usageLimit = usageLimit;
    if (perUserLimit !== undefined) coupon.perUserLimit = perUserLimit;
    if (applicableCategories !== undefined) coupon.applicableCategories = applicableCategories;
    if (applicableProducts !== undefined) coupon.applicableProducts = applicableProducts;
    if (isActive !== undefined) coupon.isActive = isActive;

    await coupon.save();
    res.json({ success: true, data: coupon, message: 'Coupon updated successfully' });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// Delete coupon (soft delete by setting isActive=false, or hard delete)
export const deleteCoupon = async (req, res) => {
  try {
    const coupon = await Coupon.findById(req.params.id);
    if (!coupon) return res.status(404).json({ success: false, message: 'Coupon not found' });
    // Hard delete
    await coupon.deleteOne();
    res.json({ success: true, message: 'Coupon deleted successfully' });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// Toggle active status
export const toggleCouponStatus = async (req, res) => {
  try {
    const coupon = await Coupon.findById(req.params.id);
    if (!coupon) return res.status(404).json({ success: false, message: 'Coupon not found' });
    coupon.isActive = !coupon.isActive;
    await coupon.save();
    res.json({ success: true, data: coupon, message: `Coupon ${coupon.isActive ? 'activated' : 'deactivated'}` });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// ============================================================
//  PUBLIC – Validate & Apply Coupon
// ============================================================

// Public: Validate coupon code (check if valid and calculate discount)
export const validateCoupon = async (req, res) => {
  try {
    const { code, cartTotal, userId, categoryIds, productIds } = req.body;
    if (!code) return res.status(400).json({ success: false, message: 'Coupon code is required' });

    const coupon = await Coupon.findOne({ code: code.toUpperCase() });
    if (!coupon) return res.status(404).json({ success: false, message: 'Invalid coupon code' });

    // Check if active
    if (!coupon.isActive) return res.status(400).json({ success: false, message: 'Coupon is not active' });

    // Check validity dates
    const now = new Date();
    if (now < new Date(coupon.startDate) || now > new Date(coupon.endDate)) {
      return res.status(400).json({ success: false, message: 'Coupon is expired or not yet valid' });
    }

    // Check usage limit
    if (coupon.usageLimit !== null && coupon.usedCount >= coupon.usageLimit) {
      return res.status(400).json({ success: false, message: 'Coupon usage limit exceeded' });
    }

    // Check per-user limit
    if (userId) {
      const userUsage = coupon.usedBy.filter((entry) => String(entry.user) === String(userId)).length;
      if (userUsage >= coupon.perUserLimit) {
        return res.status(400).json({ success: false, message: 'You have already used this coupon maximum times' });
      }
    }

    // Check min order amount
    if (cartTotal < coupon.minOrderAmount) {
      return res.status(400).json({
        success: false,
        message: `Minimum order amount of ₹${coupon.minOrderAmount} required`,
      });
    }

    // Optional: Check applicable categories/products (if implemented)
    // For now, we skip that for simplicity

    // Calculate discount
    let discountAmount = 0;
    if (coupon.discountType === 'percentage') {
      discountAmount = (cartTotal * coupon.discountValue) / 100;
      if (coupon.maxDiscount && discountAmount > coupon.maxDiscount) {
        discountAmount = coupon.maxDiscount;
      }
    } else {
      // fixed
      discountAmount = Math.min(coupon.discountValue, cartTotal);
    }

    res.json({
      success: true,
      data: {
        coupon,
        discountAmount: Math.round(discountAmount),
        cartTotal,
        finalTotal: Math.round(cartTotal - discountAmount),
      },
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// Public: Apply coupon to order (called during order creation)
export const applyCoupon = async (req, res) => {
  try {
    const { code, orderId, userId } = req.body;
    if (!code || !orderId) return res.status(400).json({ success: false, message: 'Coupon code and order ID required' });

    const order = await Order.findById(orderId);
    if (!order) return res.status(404).json({ success: false, message: 'Order not found' });

    // Check if coupon already applied
    if (order.couponApplied) return res.status(400).json({ success: false, message: 'Coupon already applied' });

    // Validate coupon again (to ensure still valid)
    const coupon = await Coupon.findOne({ code: code.toUpperCase() });
    if (!coupon) return res.status(404).json({ success: false, message: 'Invalid coupon' });
    // ... re-run validations (similar to validateCoupon)

    // Calculate discount
    let discountAmount = 0;
    const cartTotal = order.subtotal + order.deliveryFee + order.gst; // adjust as per your order structure
    if (coupon.discountType === 'percentage') {
      discountAmount = (cartTotal * coupon.discountValue) / 100;
      if (coupon.maxDiscount && discountAmount > coupon.maxDiscount) discountAmount = coupon.maxDiscount;
    } else {
      discountAmount = Math.min(coupon.discountValue, cartTotal);
    }
    discountAmount = Math.round(discountAmount);

    // Update order
    order.couponCode = coupon.code;
    order.couponDiscount = discountAmount;
    order.totalAmount = cartTotal - discountAmount;
    order.couponApplied = true;
    await order.save();

    // Increment usage count
    coupon.usedCount += 1;
    if (userId) {
      coupon.usedBy.push({ user: userId, orderId: order._id });
    }
    await coupon.save();

    res.json({
      success: true,
      data: { discountAmount, finalTotal: order.totalAmount },
      message: 'Coupon applied successfully',
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};