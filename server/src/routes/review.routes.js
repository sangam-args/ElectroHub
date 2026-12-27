import express from 'express';
import { protect, restrictTo } from '../middleware/auth.js';
import { upload } from '../middleware/upload.js'; // Multer middleware
import {
  getProductReviews,
  createReview,
  getAllReviews,
  deleteReview,
} from '../controllers/review.controller.js';

const router = express.Router();

router.get('/product/:productId', getProductReviews);

// Max 3 media files (images or videos)
router.post('/', protect, upload.array('media', 3), createReview);

router.get('/admin/all', protect, restrictTo('admin', 'superadmin'), getAllReviews);
router.delete('/:id', protect, restrictTo('admin', 'superadmin'), deleteReview);

export default router;