import { User } from '../models/User.js';
import { AppError } from '../utils/AppError.js';
import { catchAsync } from '../utils/catchAsync.js';

export const updateProfile = catchAsync(async (req, res) => {
  const { name, phone } = req.body;
  const user = await User.findById(req.user._id);
  if (!user) throw new AppError('User not found', 404);

  if (name) user.name = name;
  if (phone) user.phone = phone;

  await user.save();
  res.json({ success: true, data: { user } });
});

export const addAddress = catchAsync(async (req, res) => {
  const user = await User.findById(req.user._id);
  if (!user) throw new AppError('User not found', 404);

  const newAddress = req.body;
  
  // If this is the first address, make it default
  if (user.addresses.length === 0) newAddress.isDefault = true;
  
  // If setting as default, remove default from others
  if (newAddress.isDefault) {
    user.addresses.forEach(addr => addr.isDefault = false);
  }

  user.addresses.push(newAddress);
  await user.save();

  res.json({ success: true, message: 'Address added', data: { addresses: user.addresses } });
});

export const deleteAddress = catchAsync(async (req, res) => {
  const user = await User.findById(req.user._id);
  if (!user) throw new AppError('User not found', 404);

  user.addresses = user.addresses.filter(addr => addr._id.toString() !== req.params.addressId);
  await user.save();

  res.json({ success: true, message: 'Address deleted', data: { addresses: user.addresses } });
});

export const setDefaultAddress = catchAsync(async (req, res) => {
  const user = await User.findById(req.user._id);
  if (!user) throw new AppError('User not found', 404);

  user.addresses.forEach(addr => {
    addr.isDefault = addr._id.toString() === req.params.addressId;
  });
  
  await user.save();
  res.json({ success: true, message: 'Default address updated', data: { addresses: user.addresses } });
});