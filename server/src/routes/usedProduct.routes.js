import express from 'express';
import { protect, restrictTo } from '../middleware/auth.js';
import { upload } from '../middleware/upload.js';
import {
  getUsedProducts,
  getUsedProductById,
  createUsedProduct,
  updateUsedProduct,
  deleteUsedProduct,
  getAdminUsedProducts,
} from '../controllers/usedProduct.controller.js';

const router = express.Router();

// Public routes
router.get('/', getUsedProducts);

// Admin routes (MUST come before /:id to avoid conflict)
router.get('/admin/all', protect, restrictTo('admin', 'superadmin'), getAdminUsedProducts);
router.post('/', protect, restrictTo('admin', 'superadmin'), upload.array('images', 6), createUsedProduct);
router.put('/:id', protect, restrictTo('admin', 'superadmin'), upload.array('images', 6), updateUsedProduct);
router.delete('/:id', protect, restrictTo('admin', 'superadmin'), deleteUsedProduct);

// Public detail (must come after /admin/all)
router.get('/:id', getUsedProductById);

export default router;