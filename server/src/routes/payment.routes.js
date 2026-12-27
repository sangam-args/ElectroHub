import express from 'express';
import { protect } from '../middleware/auth.js';
import { initiatePaymentHandler, verifyPaymentHandler } from '../controllers/payment.controller.js';

const router = express.Router();

// Initiate payment (Protected, requires login)
router.post('/initiate', protect, initiatePaymentHandler);

// Verify payment (Public callback from gateway)
router.get('/verify', verifyPaymentHandler);

export default router;