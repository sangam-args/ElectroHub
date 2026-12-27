import { Category } from '../models/Category.js';
import { AppError } from '../utils/AppError.js';
import { catchAsync } from '../utils/catchAsync.js';

export const getCategories = catchAsync(async (req, res) => {
  const categories = await Category.find({ isActive: true }).populate('parent', 'name slug').sort({ sortOrder: 1, name: 1 });
  res.json({ success: true, data: { categories } });
});

export const createCategory = catchAsync(async (req, res) => {
  const { name, parent } = req.body;
  if (await Category.findOne({ name })) throw new AppError('Category already exists', 409);
  if (parent) {
    const parentCat = await Category.findById(parent);
    if (!parentCat) throw new AppError('Parent category not found', 404);
  }
  const category = await Category.create(req.body);
  res.status(201).json({ success: true, data: { category } });
});

export const updateCategory = catchAsync(async (req, res) => {
  const { name } = req.body;
  if (name) {
    const existing = await Category.findOne({ name, _id: { $ne: req.params.id } });
    if (existing) throw new AppError('Another category with this name exists', 409);
  }
  const category = await Category.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true });
  if (!category) throw new AppError('Category not found', 404);
  res.json({ success: true, data: { category } });
});

export const deleteCategory = catchAsync(async (req, res) => {
  const hasChildren = await Category.findOne({ parent: req.params.id });
  if (hasChildren) throw new AppError('Cannot delete category with subcategories', 400);
  const category = await Category.findByIdAndDelete(req.params.id);
  if (!category) throw new AppError('Category not found', 404);
  res.json({ success: true, message: 'Category deleted successfully' });
});