import express from 'express';
import { protect, restrictTo } from '../middleware/auth.js';
import {
  getAllCoupons,
  createCoupon,
  deleteCoupon,
  validateCoupon,
} from '../controllers/coupon.controller.js';

const router = express.Router();

// Public/Customer route
router.post('/validate', protect, validateCoupon);

// Admin routes
router.use(protect, restrictTo('admin', 'superadmin'));
router.get('/', getAllCoupons);
router.post('/', createCoupon);
router.delete('/:id', deleteCoupon);

export default router;