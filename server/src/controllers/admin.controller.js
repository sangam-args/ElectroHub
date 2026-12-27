import { Order } from '../models/Order.js';
import { Product } from '../models/Product.js';
import { User } from '../models/User.js';
import { LoginActivity } from '../models/LoginActivity.js'; // NEW
import { AppError } from '../utils/AppError.js';
import { catchAsync } from '../utils/catchAsync.js';

// 1. Dashboard Stats
export const getDashboardStats = catchAsync(async (req, res) => {
  const revenueData = await Order.aggregate([{ $match: { orderStatus: { $ne: 'Cancelled' } } }, { $group: { _id: null, total: { $sum: '$totalPrice' } } }]);
  const totalRevenue = revenueData[0]?.total || 0;
  const totalOrders = await Order.countDocuments();
  const totalProducts = await Product.countDocuments({ isActive: true });
  const totalCustomers = await User.countDocuments({ role: 'customer' });
  const recentOrders = await Order.find().sort({ createdAt: -1 }).limit(5).populate('user', 'name email');

  const sixMonthsAgo = new Date();
  sixMonthsAgo.setMonth(sixMonthsAgo.getMonth() - 5);
  sixMonthsAgo.setDate(1); sixMonthsAgo.setHours(0, 0, 0, 0);
  const monthlySales = await Order.aggregate([
    { $match: { createdAt: { $gte: sixMonthsAgo }, orderStatus: { $ne: 'Cancelled' } } },
    { $group: { _id: { month: { $month: '$createdAt' }, year: { $year: '$createdAt' } }, revenue: { $sum: '$totalPrice' }, orders: { $sum: 1 } } },
    { $sort: { '_id.year': 1, '_id.month': 1 } },
  ]);

  res.json({ success: true, data: { stats: { revenue: totalRevenue, orders: totalOrders, products: totalProducts, customers: totalCustomers }, recentOrders, monthlySales } });
});

// 2. Orders
export const getAllOrders = catchAsync(async (req, res) => {
  const orders = await Order.find().sort({ createdAt: -1 }).populate('user', 'name email phone');
  res.json({ success: true, data: { orders } });
});

export const updateOrderStatus = catchAsync(async (req, res) => {
  const { status, note } = req.body;
  const validStatuses = ['Pending', 'Processing', 'Shipped', 'Delivered', 'Cancelled'];
  if (!validStatuses.includes(status)) throw new AppError('Invalid order status', 400);

  const order = await Order.findById(req.params.id).select('+deliveryOtp');
  if (!order) throw new AppError('Order not found', 404);
  if (order.orderStatus === status) throw new AppError('Order is already in this status', 400);

  if (status === 'Cancelled' && order.orderStatus !== 'Cancelled') {
    for (const item of order.orderItems) { await Product.findByIdAndUpdate(item.product, { $inc: { stock: item.quantity } }); }
  }
  if (status !== 'Cancelled' && order.orderStatus === 'Cancelled') {
    for (const item of order.orderItems) {
      const product = await Product.findById(item.product);
      if (product) {
        if (product.stock < item.quantity) throw new AppError(`Not enough stock to un-cancel.`, 400);
        await Product.findByIdAndUpdate(item.product, { $inc: { stock: -item.quantity } });
      }
    }
  }

  if (status === 'Shipped' && !order.deliveryOtp) {
    const otp = Math.floor(100000 + Math.random() * 900000).toString();
    order.deliveryOtp = otp;
    order.deliveryOtpGeneratedAt = new Date();
    console.log(`\n📦 OTP for Order ${order._id}: ${otp}\n`);
  }

  order.orderStatus = status;
  order.orderStatusHistory.push({ status, timestamp: new Date(), note: note || `Status updated to ${status}` });

  if (status === 'Delivered') { order.deliveredAt = Date.now(); order.deliveryOtp = null; }
  if (status === 'Cancelled') { order.estimatedDeliveryDate = null; order.deliveryOtp = null; order.cancelledBy = 'admin'; }

  await order.save();
  res.json({ success: true, message: 'Order status updated', data: { order } });
});

// 3. Returns
export const getAllReturns = catchAsync(async (req, res) => {
  const returns = await Order.find({
    'returnRequest.status': { $in: ['pending', 'approved', 'rejected'] }
  }).sort({ 'returnRequest.requestedAt': -1 }).populate('user', 'name email phone');
  res.json({ success: true, data: { returns } });
});

export const approveReturn = catchAsync(async (req, res) => {
  const order = await Order.findById(req.params.id);
  if (!order || order.returnRequest?.status !== 'pending') throw new AppError('No pending request found', 400);

  order.returnRequest.status = 'approved';
  order.returnRequest.reviewedAt = new Date();
  order.returnRequest.adminNote = req.body.note || null;
  if (order.returnRequest.requestType === 'return' && order.paymentStatus === 'Paid') {
    order.paymentStatus = 'Refunded';
  }
  order.orderStatusHistory.push({ status: order.orderStatus, timestamp: new Date(), note: 'Return/Replace request approved.' });
  await order.save();
  res.json({ success: true, message: 'Request approved', data: { order } });
});

export const rejectReturn = catchAsync(async (req, res) => {
  const order = await Order.findById(req.params.id);
  if (!order || order.returnRequest?.status !== 'pending') throw new AppError('No pending request found', 400);

  order.returnRequest.status = 'rejected';
  order.returnRequest.reviewedAt = new Date();
  order.returnRequest.adminNote = req.body.note || 'Rejected by admin';
  order.orderStatusHistory.push({ status: order.orderStatus, timestamp: new Date(), note: `Request rejected. ${req.body.note || ''}` });
  await order.save();
  res.json({ success: true, message: 'Request rejected', data: { order } });
});

// 4. Products
export const getAdminProducts = catchAsync(async (req, res) => {
  const products = await Product.find()
    .populate('category', 'name')
    .populate('brand', 'name')
    .sort({ createdAt: -1 });
  res.json({ success: true, data: { products } });
});

export const getAdminProductById = catchAsync(async (req, res) => {
  const product = await Product.findById(req.params.id)
    .populate('category', 'name slug')
    .populate('brand', 'name slug');
  if (!product) throw new AppError('Product not found', 404);
  res.json({ success: true, data: { product } });
});

// 5. Customers
export const getAllCustomers = catchAsync(async (req, res) => {
  const customers = await User.find({ role: 'customer' }).sort({ createdAt: -1 }).select('-password');

  const orderStats = await Order.aggregate([
    { $match: { orderStatus: { $ne: 'Cancelled' } } },
    {
      $group: {
        _id: '$user',
        totalOrders: { $sum: 1 },
        totalSpent: { $sum: '$totalPrice' }
      }
    }
  ]);

  const statsMap = orderStats.reduce((acc, curr) => {
    acc[curr._id.toString()] = {
      totalOrders: curr.totalOrders,
      totalSpent: curr.totalSpent
    };
    return acc;
  }, {});

  const customerData = customers.map(cust => {
    const stats = statsMap[cust._id.toString()] || { totalOrders: 0, totalSpent: 0 };
    return {
      ...cust.toObject(),
      totalOrders: stats.totalOrders,
      totalSpent: stats.totalSpent
    };
  });

  res.json({ success: true, data: { customers: customerData } });
});

// ================ REPORTS & ANALYTICS ================

// 1. Sales Report (with date range)
export const getSalesReport = catchAsync(async (req, res) => {
  const { from, to } = req.query;

  const matchStage = { orderStatus: { $ne: 'Cancelled' } };
  if (from || to) {
    matchStage.createdAt = {};
    if (from) matchStage.createdAt.$gte = new Date(from);
    if (to) {
      const toDate = new Date(to);
      toDate.setHours(23, 59, 59, 999);
      matchStage.createdAt.$lte = toDate;
    }
  }

  const dailySales = await Order.aggregate([
    { $match: matchStage },
    {
      $group: {
        _id: { $dateToString: { format: '%Y-%m-%d', date: '$createdAt' } },
        revenue: { $sum: '$totalPrice' },
        orders: { $sum: 1 },
        items: { $sum: { $size: '$orderItems' } },
      },
    },
    { $sort: { _id: 1 } },
  ]);

  const totals = await Order.aggregate([
    { $match: matchStage },
    {
      $group: {
        _id: null,
        revenue: { $sum: '$totalPrice' },
        orders: { $sum: 1 },
        totalDiscount: { $sum: '$discountAmount' },
        totalDelivery: { $sum: '$deliveryCharge' },
      },
    },
  ]);

  res.json({
    success: true,
    data: {
      dailySales,
      summary: totals[0] || { revenue: 0, orders: 0, totalDiscount: 0, totalDelivery: 0 },
    },
  });
});

// 2. Top Products
export const getTopProducts = catchAsync(async (req, res) => {
  const { limit = 10 } = req.query;

  const topProducts = await Order.aggregate([
    { $match: { orderStatus: { $ne: 'Cancelled' } } },
    { $unwind: '$orderItems' },
    {
      $group: {
        _id: '$orderItems.product',
        name: { $first: '$orderItems.name' },
        image: { $first: '$orderItems.image' },
        totalSold: { $sum: '$orderItems.quantity' },
        revenue: { $sum: '$orderItems.totalPrice' },
      },
    },
    { $sort: { revenue: -1 } },
    { $limit: Number(limit) },
  ]);

  res.json({ success: true, data: { products: topProducts } });
});

// 3. Top Categories
export const getTopCategories = catchAsync(async (req, res) => {
  const topCategories = await Order.aggregate([
    { $match: { orderStatus: { $ne: 'Cancelled' } } },
    { $unwind: '$orderItems' },
    {
      $lookup: {
        from: 'products',
        localField: 'orderItems.product',
        foreignField: '_id',
        as: 'productInfo',
      },
    },
    { $unwind: { path: '$productInfo', preserveNullAndEmptyArrays: true } },
    {
      $lookup: {
        from: 'categories',
        localField: 'productInfo.category',
        foreignField: '_id',
        as: 'categoryInfo',
      },
    },
    { $unwind: { path: '$categoryInfo', preserveNullAndEmptyArrays: true } },
    {
      $group: {
        _id: '$categoryInfo._id',
        name: { $first: '$categoryInfo.name' },
        totalSold: { $sum: '$orderItems.quantity' },
        revenue: { $sum: '$orderItems.totalPrice' },
      },
    },
    { $match: { _id: { $ne: null } } },
    { $sort: { revenue: -1 } },
  ]);

  res.json({ success: true, data: { categories: topCategories } });
});

// 4. Top Customers
export const getTopCustomers = catchAsync(async (req, res) => {
  const { limit = 10 } = req.query;

  const topCustomers = await Order.aggregate([
    { $match: { orderStatus: { $ne: 'Cancelled' } } },
    {
      $group: {
        _id: '$user',
        totalOrders: { $sum: 1 },
        totalSpent: { $sum: '$totalPrice' },
      },
    },
    { $sort: { totalSpent: -1 } },
    { $limit: Number(limit) },
    {
      $lookup: {
        from: 'users',
        localField: '_id',
        foreignField: '_id',
        as: 'userInfo',
      },
    },
    { $unwind: '$userInfo' },
    {
      $project: {
        _id: 1,
        name: '$userInfo.name',
        email: '$userInfo.email',
        phone: '$userInfo.phone',
        totalOrders: 1,
        totalSpent: 1,
      },
    },
  ]);

  res.json({ success: true, data: { customers: topCustomers } });
});

// 5. Inventory Report
export const getInventoryReport = catchAsync(async (req, res) => {
  const products = await Product.find({ isActive: true })
    .populate('category', 'name')
    .populate('brand', 'name')
    .select('name sku stock images category brand pricingSlabs')
    .sort({ stock: 1 });

  const lowStock = products.filter(p => p.stock > 0 && p.stock < 10);
  const outOfStock = products.filter(p => p.stock === 0);
  const healthyStock = products.filter(p => p.stock >= 10);

  let totalValue = 0;
  products.forEach(p => {
    const price = p.pricingSlabs[0]?.pricePerUnit || 0;
    totalValue += price * p.stock;
  });

  res.json({
    success: true,
    data: {
      products,
      lowStock,
      outOfStock,
      healthyStock,
      summary: {
        totalProducts: products.length,
        lowStockCount: lowStock.length,
        outOfStockCount: outOfStock.length,
        totalValue,
      },
    },
  });
});

// ================ LOGIN ACTIVITY (NEW) ================

// GET /api/admin/login-activity
export const getLoginActivities = catchAsync(async (req, res) => {
  const { userId, status, limit = 200 } = req.query;
  const filter = {};
  if (userId) filter.user = userId;
  if (status) filter.status = status;

  const activities = await LoginActivity.find(filter)
    .populate('user', 'name email role')
    .sort({ loginAt: -1 })
    .limit(Number(limit));

  const stats = await LoginActivity.aggregate([
    { $group: { _id: '$status', count: { $sum: 1 } } },
  ]);

  res.json({
    success: true,
    data: {
      activities,
      stats: {
        success: stats.find(s => s._id === 'success')?.count || 0,
        failed: stats.find(s => s._id === 'failed')?.count || 0,
      },
    },
  });
});

// GET /api/admin/login-activity/user/:userId
export const getUserLoginActivity = catchAsync(async (req, res) => {
  const activities = await LoginActivity.find({ user: req.params.userId })
    .sort({ loginAt: -1 })
    .limit(50);

  res.json({ success: true, data: { activities } });
});