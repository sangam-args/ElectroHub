import express from 'express';
import { protect, restrictTo } from '../middleware/auth.js';
import {
  getDashboardStats, getAllOrders, updateOrderStatus,
  getAdminProducts, getAdminProductById, getAllCustomers,
  getAllReturns, approveReturn, rejectReturn,
  getSalesReport, getTopProducts, getTopCategories, getTopCustomers, getInventoryReport,
  getLoginActivities, getUserLoginActivity, // NEW
} from '../controllers/admin.controller.js';

const router = express.Router();
router.use(protect, restrictTo('admin', 'superadmin'));

// Dashboard
router.get('/stats', getDashboardStats);

// Orders
router.get('/orders', getAllOrders);
router.put('/orders/:id/status', updateOrderStatus);

// Returns
router.get('/returns', getAllReturns);
router.put('/orders/:id/return/approve', approveReturn);
router.put('/orders/:id/return/reject', rejectReturn);

// Products
router.get('/products', getAdminProducts);
router.get('/products/:id', getAdminProductById);

// Customers
router.get('/customers', getAllCustomers);

// Reports
router.get('/reports/sales', getSalesReport);
router.get('/reports/top-products', getTopProducts);
router.get('/reports/top-categories', getTopCategories);
router.get('/reports/top-customers', getTopCustomers);
router.get('/reports/inventory', getInventoryReport);

// Login Activity (NEW)
router.get('/login-activity', getLoginActivities);
router.get('/login-activity/user/:userId', getUserLoginActivity);

export default router;