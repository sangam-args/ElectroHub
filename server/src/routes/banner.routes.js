import express from 'express';
import { protect, restrictTo } from '../middleware/auth.js';
import { upload } from '../middleware/upload.js';
import {
  getActiveBanners,
  getAllBanners,
  createBanner,
  updateBanner,
  deleteBanner,
} from '../controllers/banner.controller.js';

const router = express.Router();

// Public route
router.get('/', getActiveBanners);

// Admin routes
router.use(protect, restrictTo('admin', 'superadmin'));
router.get('/admin/all', getAllBanners);
router.post('/', upload.single('image'), createBanner);
router.put('/:id', upload.single('image'), updateBanner);
router.delete('/:id', deleteBanner);

export default router;