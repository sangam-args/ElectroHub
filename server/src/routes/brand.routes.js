import express from 'express';
import { protect, restrictTo } from '../middleware/auth.js';
import { validateBody } from '../middleware/validate.js';
import {
  createBrandSchema,
  updateBrandSchema,
} from '../validators/brand.validator.js';
import {
  getBrands,
  createBrand,
  updateBrand,
  deleteBrand,
} from '../controllers/brand.controller.js';

const router = express.Router();

// PUBLIC ROUTES
router.get('/', getBrands);

// ADMIN PROTECTED ROUTES
router.use(protect, restrictTo('admin', 'superadmin'));

router.post('/', validateBody(createBrandSchema), createBrand);
router.put('/:id', validateBody(updateBrandSchema), updateBrand);
router.delete('/:id', deleteBrand);

export default router;