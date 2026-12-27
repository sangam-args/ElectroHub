import { Coupon } from '../models/Coupon.js';
import { AppError } from '../utils/AppError.js';
import { catchAsync } from '../utils/catchAsync.js';

// GET all coupons (Admin)
export const getAllCoupons = catchAsync(async (req, res) => {
  const coupons = await Coupon.find().sort({ createdAt: -1 });
  res.json({ success: true, data: { coupons } });
});

// POST create coupon (Admin)
export const createCoupon = catchAsync(async (req, res) => {
  const { code } = req.body;
  if (await Coupon.findOne({ code: code.toUpperCase() })) {
    throw new AppError('Coupon code already exists', 409);
  }
  const coupon = await Coupon.create(req.body);
  res.status(201).json({ success: true, data: { coupon } });
});

// DELETE coupon (Admin)
export const deleteCoupon = catchAsync(async (req, res) => {
  const coupon = await Coupon.findByIdAndDelete(req.params.id);
  if (!coupon) throw new AppError('Coupon not found', 404);
  res.json({ success: true, message: 'Coupon deleted' });
});

// POST validate coupon (Customer Checkout)
export const validateCoupon = catchAsync(async (req, res) => {
  const { code, cartTotal } = req.body;

  if (!code) throw new AppError('Please provide a coupon code', 400);

  const coupon = await Coupon.findOne({ code: code.toUpperCase(), isActive: true });

  if (!coupon) throw new AppError('Invalid or expired coupon code', 404);
  if (new Date() > coupon.expiryDate) throw new AppError('Coupon has expired', 400);
  if (cartTotal < coupon.minOrderValue) {
    throw new AppError(`Minimum order value to use this coupon is ₹${coupon.minOrderValue}`, 400);
  }

  let discountAmount = 0;
  if (coupon.discountType === 'flat') {
    discountAmount = coupon.discountValue;
  } else if (coupon.discountType === 'percentage') {
    discountAmount = Math.floor((cartTotal * coupon.discountValue) / 100);
    if (coupon.maxDiscount && discountAmount > coupon.maxDiscount) {
      discountAmount = coupon.maxDiscount;
    }
  }

  // Discount cannot exceed cart total
  if (discountAmount > cartTotal) discountAmount = cartTotal;

  res.json({
    success: true,
    message: 'Coupon applied successfully',
    data: {
      code: coupon.code,
      discountAmount,
    },
  });
});