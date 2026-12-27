import express from 'express';
import { protect, restrictTo } from '../middleware/auth.js';
import { validateBody } from '../middleware/validate.js';
import {
  createCategorySchema,
  updateCategorySchema,
} from '../validators/category.validator.js';
import {
  getCategories,
  createCategory,
  updateCategory,
  deleteCategory,
} from '../controllers/category.controller.js';

const router = express.Router();

// PUBLIC ROUTES (Read-only)
router.get('/', getCategories);

// ADMIN PROTECTED ROUTES (Write)
router.use(protect, restrictTo('admin', 'superadmin'));

router.post('/', validateBody(createCategorySchema), createCategory);
router.put('/:id', validateBody(updateCategorySchema), updateCategory);
router.delete('/:id', deleteCategory);

export default router;