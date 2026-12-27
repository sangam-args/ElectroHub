import express from 'express';
import { protect } from '../middleware/auth.js';
import { upload } from '../middleware/upload.js'; // Ensure multer is imported
import {
  placeOrder, getMyOrders, getOrderById,
  cancelOrder, requestReturn, changeAddress, verifyDeliveryOtp,
} from '../controllers/order.controller.js';

const router = express.Router();
router.use(protect);

router.post('/', placeOrder);
router.get('/my-orders', getMyOrders);
router.get('/:id', getOrderById);
router.put('/:id/cancel', cancelOrder);
router.put('/:id/return', upload.array('evidence', 3), requestReturn); // Photo upload middleware
router.put('/:id/change-address', changeAddress);
router.put('/:id/verify-delivery-otp', verifyDeliveryOtp);

export default router;