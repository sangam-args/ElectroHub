import { Brand } from '../models/Brand.js';
import { AppError } from '../utils/AppError.js';
import { catchAsync } from '../utils/catchAsync.js';

// GET /api/brands (Public)
export const getBrands = catchAsync(async (req, res) => {
  const brands = await Brand.find({ isActive: true }).sort({ name: 1 });
  res.json({ success: true, data: { brands } });
});

// POST /api/brands (Admin Only)
export const createBrand = catchAsync(async (req, res) => {
  const { name } = req.body;

  const existing = await Brand.findOne({ name });
  if (existing) throw new AppError('Brand with this name already exists', 409);

  const brand = await Brand.create(req.body);
  res.status(201).json({ success: true, data: { brand } });
});

// PUT /api/brands/:id (Admin Only)
export const updateBrand = catchAsync(async (req, res) => {
  const { id } = req.params;
  const { name } = req.body;

  if (name) {
    const existing = await Brand.findOne({ name, _id: { $ne: id } });
    if (existing) throw new AppError('Another brand with this name exists', 409);
  }

  const brand = await Brand.findByIdAndUpdate(id, req.body, {
    new: true,
    runValidators: true,
  });

  if (!brand) throw new AppError('Brand not found', 404);
  res.json({ success: true, data: { brand } });
});

// DELETE /api/brands/:id (Admin Only)
export const deleteBrand = catchAsync(async (req, res) => {
  const { id } = req.params;

  const brand = await Brand.findByIdAndDelete(id);
  if (!brand) throw new AppError('Brand not found', 404);

  res.json({ success: true, message: 'Brand deleted successfully' });
});