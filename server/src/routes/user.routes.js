import express from 'express';
import { protect } from '../middleware/auth.js';
import { updateProfile, addAddress, deleteAddress, setDefaultAddress } from '../controllers/user.controller.js';

const router = express.Router();
router.use(protect);

router.put('/profile', updateProfile);
router.post('/address', addAddress);
router.delete('/address/:addressId', deleteAddress);
router.put('/address/:addressId/default', setDefaultAddress);

export default router;