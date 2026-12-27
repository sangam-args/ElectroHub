import { Banner } from '../models/Banner.js';
import { AppError } from '../utils/AppError.js';
import { catchAsync } from '../utils/catchAsync.js';

// GET /api/banners (Public - only active)
export const getActiveBanners = catchAsync(async (req, res) => {
  const banners = await Banner.find({ isActive: true }).sort({ sortOrder: 1, createdAt: -1 });
  res.json({ success: true, data: { banners } });
});

// GET /api/banners/admin/all (Admin - includes inactive)
export const getAllBanners = catchAsync(async (req, res) => {
  const banners = await Banner.find().sort({ sortOrder: 1, createdAt: -1 });
  res.json({ success: true, data: { banners } });
});

// POST /api/banners (Admin - with image upload)
export const createBanner = catchAsync(async (req, res) => {
  if (!req.file) throw new AppError('Banner image is required', 400);

  const banner = await Banner.create({
    ...req.body,
    image: `/uploads/${req.file.filename}`,
    sortOrder: Number(req.body.sortOrder) || 0,
  });
  res.status(201).json({ success: true, data: { banner } });
});

// PUT /api/banners/:id (Admin)
export const updateBanner = catchAsync(async (req, res) => {
  const banner = await Banner.findById(req.params.id);
  if (!banner) throw new AppError('Banner not found', 404);

  const updateData = { ...req.body };
  if (req.file) {
    updateData.image = `/uploads/${req.file.filename}`;
  }
  if (updateData.sortOrder) updateData.sortOrder = Number(updateData.sortOrder);

  Object.assign(banner, updateData);
  await banner.save();

  res.json({ success: true, data: { banner } });
});

// DELETE /api/banners/:id (Admin)
export const deleteBanner = catchAsync(async (req, res) => {
  const banner = await Banner.findByIdAndDelete(req.params.id);
  if (!banner) throw new AppError('Banner not found', 404);
  res.json({ success: true, message: 'Banner deleted' });
});