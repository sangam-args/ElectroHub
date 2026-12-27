import crypto from 'crypto';
import { Order } from '../models/Order.js';
import { Cart } from '../models/Cart.js';
import { Product } from '../models/Product.js';
import { Setting } from '../models/Setting.js';
import { Coupon } from '../models/Coupon.js';
import { AppError } from '../utils/AppError.js';
import { catchAsync } from '../utils/catchAsync.js';
import { calculateDistance } from '../utils/geo.js';

const CANCEL_WINDOW_STATUSES = ['Pending', 'Processing'];
const RETURN_WINDOW_DAYS = 7;

const canCancel = (order) => CANCEL_WINDOW_STATUSES.includes(order.orderStatus);
const canChangeAddress = (order) => CANCEL_WINDOW_STATUSES.includes(order.orderStatus);
const canReturnOrReplace = (order) => {
  if (order.orderStatus !== 'Delivered') return false;
  if (order.returnRequest?.status === 'pending' || order.returnRequest?.status === 'approved') return false;
  const deliveredAt = order.deliveredAt || order.updatedAt;
  const daysSince = (Date.now() - new Date(deliveredAt).getTime()) / (1000 * 60 * 60 * 24);
  return daysSince <= RETURN_WINDOW_DAYS;
};

// 1. Place Order
export const placeOrder = catchAsync(async (req, res) => {
  const { shippingAddress, paymentMethod, userLat, userLng, couponCode } = req.body;

  const cart = await Cart.findOne({ user: req.user._id }).populate('items.product');
  if (!cart || cart.items.length === 0) throw new AppError('Your cart is empty', 400);

  let itemsPrice = 0;
  const orderItems = [];

  for (const item of cart.items) {
    const product = item.product;
    if (!product || !product.isActive) throw new AppError(`Product ${product?.name || 'Unknown'} is no longer available`, 400);
    if (item.quantity > product.stock) throw new AppError(`Only ${product.stock} units of ${product.name} left in stock`, 400);

    const slab = product.pricingSlabs.find(s => item.quantity >= s.minQty && (s.maxQty === null || item.quantity <= s.maxQty));
    const unitPrice = slab ? slab.pricePerUnit : product.pricingSlabs[0]?.pricePerUnit;
    if (!unitPrice) throw new AppError(`Pricing error for ${product.name}`, 500);

    const itemTotal = unitPrice * item.quantity;
    itemsPrice += itemTotal;

    orderItems.push({
      product: product._id, name: product.name, image: product.images[0],
      quantity: item.quantity, unitPrice, totalPrice: itemTotal,
    });
  }

  // Handle Coupon
  let discountAmount = 0;
  let appliedCoupon = null;
  if (couponCode) {
    const coupon = await Coupon.findOne({ code: couponCode.toUpperCase(), isActive: true });
    if (coupon && new Date() <= coupon.expiryDate && itemsPrice >= coupon.minOrderValue) {
      if (coupon.discountType === 'flat') discountAmount = coupon.discountValue;
      else {
        discountAmount = Math.floor((itemsPrice * coupon.discountValue) / 100);
        if (coupon.maxDiscount && discountAmount > coupon.maxDiscount) discountAmount = coupon.maxDiscount;
      }
      if (discountAmount > itemsPrice) discountAmount = itemsPrice;
      appliedCoupon = coupon.code;
    }
  }

  // Delivery Charge
  const settings = await Setting.findOne() || await Setting.create({});
  let deliveryCharge = 0;
  let distanceKm = 0;

  if (userLat && userLng) {
    distanceKm = calculateDistance(settings.storeLat, settings.storeLng, userLat, userLng);
    const isWholesaleOrder = itemsPrice >= settings.wholesaleFreeDeliveryThreshold;
    if (distanceKm > settings.maxFreeDistanceKm && !isWholesaleOrder) {
      const extraDistance = distanceKm - settings.maxFreeDistanceKm;
      deliveryCharge = Math.ceil(extraDistance * settings.deliveryChargePerKm);
    }
  } else {
    deliveryCharge = itemsPrice > 5000 ? 0 : 150;
  }

  const totalPrice = itemsPrice - discountAmount + deliveryCharge;
  const estimatedDeliveryDate = new Date();
  estimatedDeliveryDate.setDate(estimatedDeliveryDate.getDate() + 5);

  const order = await Order.create({
    user: req.user._id,
    orderItems,
    shippingAddress,
    itemsPrice,
    couponCode: appliedCoupon,
    discountAmount,
    distanceKm: distanceKm.toFixed(1),
    deliveryCharge,
    totalPrice,
    paymentMethod: paymentMethod || 'COD',
    paymentStatus: 'Pending', // ✅ BUG FIX: Always pending until verified
    orderStatusHistory: [{ status: 'Pending', timestamp: new Date(), note: 'Order placed successfully.' }],
    estimatedDeliveryDate,
  });

  for (const item of cart.items) {
    await Product.findByIdAndUpdate(item.product._id, { $inc: { stock: -item.quantity } });
  }
  cart.items = [];
  await cart.save();

  res.status(201).json({ success: true, message: 'Order placed successfully', data: { order } });
});

// 2. Get Orders
export const getMyOrders = catchAsync(async (req, res) => {
  const orders = await Order.find({ user: req.user._id }).sort({ createdAt: -1 });
  res.json({ success: true, data: { orders } });
});

export const getOrderById = catchAsync(async (req, res) => {
  const order = await Order.findById(req.params.id).populate('user', 'name email');
  if (!order) throw new AppError('Order not found', 404);

  if (order.user._id.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
    throw new AppError('Not authorized to view this order', 403);
  }

  const orderObj = order.toObject();
  orderObj.canCancel = canCancel(order);
  orderObj.canReturnOrReplace = canReturnOrReplace(order);
  orderObj.canChangeAddress = canChangeAddress(order);

  res.json({ success: true, data: { order: orderObj } });
});

// 3. Cancel Order
export const cancelOrder = catchAsync(async (req, res) => {
  const { reason, note } = req.body;
  if (!reason || reason.trim().length < 3) throw new AppError('Please provide a cancel reason', 400);

  const order = await Order.findById(req.params.id);
  if (!order) throw new AppError('Order not found', 404);
  if (order.user.toString() !== req.user._id.toString()) throw new AppError('Not authorized', 403);
  if (!canCancel(order)) throw new AppError(`Cannot cancel order with status "${order.orderStatus}".`, 400);

  for (const item of order.orderItems) {
    await Product.findByIdAndUpdate(item.product, { $inc: { stock: item.quantity } });
  }

  order.orderStatus = 'Cancelled';
  order.cancelReason = reason;
  order.cancelNote = note || null;
  order.cancelledBy = 'customer';
  order.cancelledAt = new Date();
  order.estimatedDeliveryDate = null;
  order.deliveryOtp = null;
  order.deliveryOtpGeneratedAt = null;

  if (order.paymentStatus === 'Paid') order.paymentStatus = 'Refunded';

  order.orderStatusHistory.push({
    status: 'Cancelled', timestamp: new Date(),
    note: `Cancelled by customer. Reason: ${reason}${note ? `. Note: ${note}` : ''}`,
  });

  await order.save();
  res.json({ success: true, message: 'Order cancelled successfully', data: { order } });
});

// 4. Return / Replace Request
export const requestReturn = catchAsync(async (req, res) => {
  const { requestType, reason, note } = req.body;

  if (!['return', 'replace'].includes(requestType)) throw new AppError('Invalid request type', 400);
  if (!reason || reason.trim().length < 3) throw new AppError('Please provide a reason', 400);
  if (!req.files || req.files.length === 0) throw new AppError('Please upload at least one photo of the product', 400);

  const imagePaths = req.files.map(file => `/uploads/${file.filename}`);

  const order = await Order.findById(req.params.id);
  if (!order) throw new AppError('Order not found', 404);
  if (order.user.toString() !== req.user._id.toString()) throw new AppError('Not authorized', 403);
  if (!canReturnOrReplace(order)) throw new AppError(`Return/Replace is only allowed within ${RETURN_WINDOW_DAYS} days of delivery.`, 400);

  order.returnRequest = {
    requestType, reason, note: note || null, evidenceImages: imagePaths,
    status: 'pending', requestedAt: new Date(), reviewedAt: null, adminNote: null,
  };

  order.orderStatusHistory.push({
    status: order.orderStatus, timestamp: new Date(),
    note: `${requestType === 'return' ? 'Return' : 'Replacement'} requested. Reason: ${reason}`,
  });

  await order.save();
  res.json({ success: true, message: `${requestType === 'return' ? 'Return' : 'Replacement'} request submitted.`, data: { order } });
});

// 5. Change Address
export const changeAddress = catchAsync(async (req, res) => {
  const { shippingAddress } = req.body;
  if (!shippingAddress || !shippingAddress.fullName || !shippingAddress.line1) throw new AppError('Invalid address', 400);

  const order = await Order.findById(req.params.id);
  if (!order) throw new AppError('Order not found', 404);
  if (order.user.toString() !== req.user._id.toString()) throw new AppError('Not authorized', 403);
  if (!canChangeAddress(order)) throw new AppError(`Cannot change address after order is "${order.orderStatus}".`, 400);

  const oldAddress = { ...order.shippingAddress };
  order.shippingAddress = shippingAddress;
  order.addressChangeHistory.push({ oldAddress, newAddress: shippingAddress, changedAt: new Date() });
  order.orderStatusHistory.push({ status: order.orderStatus, timestamp: new Date(), note: 'Delivery address updated by customer.' });

  await order.save();
  res.json({ success: true, message: 'Address updated successfully', data: { order } });
});

// 6. Verify OTP
export const verifyDeliveryOtp = catchAsync(async (req, res) => {
  const { otp } = req.body;
  if (!otp) throw new AppError('Please enter the OTP', 400);

  const order = await Order.findById(req.params.id).select('+deliveryOtp');
  if (!order) throw new AppError('Order not found', 404);
  if (order.user.toString() !== req.user._id.toString()) throw new AppError('Not authorized', 403);
  if (order.orderStatus !== 'Shipped') throw new AppError('OTP can only be entered after order is shipped', 400);
  if (order.deliveryOtpVerifiedAt) throw new AppError('Delivery already confirmed', 400);
  if (!order.deliveryOtp) throw new AppError('No OTP found. Contact support.', 400);

  if (String(otp).trim() !== order.deliveryOtp) throw new AppError('Invalid OTP. Try again.', 400);

  order.orderStatus = 'Delivered';
  order.deliveryOtpVerifiedAt = new Date();
  order.deliveredAt = new Date();
  order.deliveryOtp = null;
  order.orderStatusHistory.push({ status: 'Delivered', timestamp: new Date(), note: 'Delivery confirmed via OTP. Thank you!' });

  await order.save();
  res.json({ success: true, message: 'Delivery confirmed!', data: { order } });
});