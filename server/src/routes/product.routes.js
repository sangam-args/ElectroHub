import express from 'express';
import { protect, restrictTo } from '../middleware/auth.js';
import { validateBody } from '../middleware/validate.js';
import { upload } from '../middleware/upload.js'; // <-- Naya Import
import { createProductSchema, updateProductSchema } from '../validators/product.validator.js';
import {
  getProducts, getProductBySlug, createProduct, updateProduct, deleteProduct, calculatePrice, getBestsellers, getRelatedProducts,
} from '../controllers/product.controller.js';

const router = express.Router();

router.get('/', getProducts);
router.get('/bestsellers', getBestsellers);
router.get('/:id/related', getRelatedProducts);
router.get('/:slug', getProductBySlug);
router.post('/:id/calculate-price', calculatePrice);

router.use(protect, restrictTo('admin', 'superadmin'));

// Upload array of 'images' (max 5)
router.post('/', upload.array('images', 5), validateBody(createProductSchema), createProduct);
router.put('/:id', upload.array('images', 5), validateBody(updateProductSchema), updateProduct);
router.delete('/:id', deleteProduct);

export default router;