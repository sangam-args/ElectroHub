import { UsedProduct } from '../models/UsedProduct.js';
import { AppError } from '../utils/AppError.js';
import { catchAsync } from '../utils/catchAsync.js';

// GET /api/used-products — Public with filters
export const getUsedProducts = catchAsync(async (req, res) => {
  const { deviceType, brand, condition, minPrice, maxPrice, sort, page = 1, limit = 12, q } = req.query;

  const filter = { isActive: true };
  if (deviceType) filter.deviceType = deviceType;
  if (brand) filter.brand = brand;
  if (condition) filter.condition = condition;
  
  if (minPrice || maxPrice) {
    filter.price = {};
    if (minPrice) filter.price.$gte = Number(minPrice);
    if (maxPrice) filter.price.$lte = Number(maxPrice);
  }

  if (q) {
    filter.$or = [
      { title: { $regex: q, $options: 'i' } },
      { model: { $regex: q, $options: 'i' } },
      { description: { $regex: q, $options: 'i' } },
    ];
  }

  const sortMap = {
    price_asc: { price: 1 },
    price_desc: { price: -1 },
    newest: { createdAt: -1 },
  };

  const pageNum = Math.max(1, parseInt(page));
  const limitNum = Math.min(50, Math.max(1, parseInt(limit)));
  const skip = (pageNum - 1) * limitNum;

  const [products, total] = await Promise.all([
    UsedProduct.find(filter)
      .populate('brand', 'name slug')
      .sort(sortMap[sort] || { createdAt: -1 })
      .skip(skip)
      .limit(limitNum)
      .lean(),
    UsedProduct.countDocuments(filter),
  ]);

  res.json({
    success: true,
    data: {
      products,
      pagination: { total, page: pageNum, limit: limitNum, pages: Math.ceil(total / limitNum) },
    },
  });
});

// GET /api/used-products/:id
export const getUsedProductById = catchAsync(async (req, res) => {
  const product = await UsedProduct.findById(req.params.id).populate('brand', 'name slug');
  if (!product || !product.isActive) throw new AppError('Product not found', 404);
  res.json({ success: true, data: { product } });
});

// ADMIN: CREATE
export const createUsedProduct = catchAsync(async (req, res) => {
  if (!req.files || req.files.length === 0) {
    throw new AppError('At least one image is required', 400);
  }
  const imagePaths = req.files.map(file => `/uploads/${file.filename}`);
  
  const data = { ...req.body };
  data.images = imagePaths;
  
  // Parse specifications if sent as stringified JSON
  if (typeof data.specifications === 'string') {
    data.specifications = JSON.parse(data.specifications);
  }
  
  if (typeof data.batteryHealth === 'string' && data.batteryHealth !== '') {
    data.batteryHealth = Number(data.batteryHealth);
  } else if (data.batteryHealth === '') {
    delete data.batteryHealth;
  }

  data.price = Number(data.price);
  data.mrp = Number(data.mrp);

  const product = await UsedProduct.create(data);
  res.status(201).json({ success: true, data: { product } });
});

// ADMIN: UPDATE
export const updateUsedProduct = catchAsync(async (req, res) => {
  const product = await UsedProduct.findById(req.params.id);
  if (!product) throw new AppError('Product not found', 404);

  const updateData = { ...req.body };

  if (typeof updateData.specifications === 'string') {
    updateData.specifications = JSON.parse(updateData.specifications);
  }

  if (typeof updateData.batteryHealth === 'string' && updateData.batteryHealth !== '') {
    updateData.batteryHealth = Number(updateData.batteryHealth);
  } else if (updateData.batteryHealth === '') {
    delete updateData.batteryHealth;
  }

  if (updateData.price) updateData.price = Number(updateData.price);
  if (updateData.mrp) updateData.mrp = Number(updateData.mrp);
  
  if (req.files && req.files.length > 0) {
    const newPaths = req.files.map(file => `/uploads/${file.filename}`);
    updateData.images = [...(product.images || []), ...newPaths];
  }

  Object.assign(product, updateData);
  await product.save();
  res.json({ success: true, data: { product } });
});

// ADMIN: DELETE (Soft)
export const deleteUsedProduct = catchAsync(async (req, res) => {
  const product = await UsedProduct.findByIdAndUpdate(
    req.params.id,
    { isActive: false },
    { new: true }
  );
  if (!product) throw new AppError('Product not found', 404);
  res.json({ success: true, message: 'Product deactivated' });
});

// ADMIN: GET ALL (including inactive)
export const getAdminUsedProducts = catchAsync(async (req, res) => {
  const products = await UsedProduct.find().populate('brand', 'name').sort({ createdAt: -1 });
  res.json({ success: true, data: { products } });
});