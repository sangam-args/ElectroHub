import express from 'express';
import { authLimiter } from '../middleware/rateLimiter.js';
import { validateBody } from '../middleware/validate.js';
import {
  registerSchema,
  loginSchema,
} from '../validators/auth.validator.js';
import {
  register,
  login,
  refresh,
  logout,
  me,
  forgotPassword,
  resetPassword
} from '../controllers/auth.controller.js';
import { protect } from '../middleware/auth.js';

const router = express.Router();

router.post('/register', authLimiter, validateBody(registerSchema), register);
router.post('/login',    authLimiter, validateBody(loginSchema),    login);
router.post('/refresh',  refresh);
router.post('/logout',   logout);
router.get ('/me',       protect, me);
router.post('/forgot-password', authLimiter, forgotPassword);
router.put('/reset-password/:token', resetPassword);

export default router;