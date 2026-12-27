import express from 'express';
import { protect, restrictTo } from '../middleware/auth.js';
import {
  submitContact,
  getAllContacts,
  replyToContact,
  updateContactStatus,
  deleteContact,
} from '../controllers/contact.controller.js';

const router = express.Router();

// Public - user can submit without login
router.post('/', submitContact);

// Admin routes
router.use(protect, restrictTo('admin', 'superadmin'));
router.get('/admin/all', getAllContacts);
router.put('/:id/reply', replyToContact);
router.put('/:id/status', updateContactStatus);
router.delete('/:id', deleteContact);

export default router;