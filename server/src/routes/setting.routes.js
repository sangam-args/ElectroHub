import express from 'express';
import { protect, restrictTo } from '../middleware/auth.js';
import { getSettings, updateSettings } from '../controllers/setting.controller.js';

const router = express.Router();

// Public route to get settings (to show charges on checkout)
router.get('/', getSettings);

// Admin only update
router.put('/', protect, restrictTo('admin', 'superadmin'), updateSettings);

export default router;