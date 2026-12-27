import { Product } from '../models/Product.js';
import { Category } from '../models/Category.js';
import { Brand } from '../models/Brand.js';
import { Order } from '../models/Order.js';
import { AppError } from '../utils/AppError.js';
import { catchAsync } from '../utils/catchAsync.js';

// ============================================================
// 1. GET /api/products — Public with filters, smart search, sort, pagination
// ============================================================
export const getProducts = catchAsync(async (req, res) => {
  const {
    category, brand, q, minPrice, maxPrice, sort, page = 1, limit = 12, featured, inStock,
  } = req.query;

  const filter = { isActive: true };

  // --- Category Filter (from URL) ---
  if (category) {
    const isId = /^[0-9a-fA-F]{24}$/.test(category);
    const cat = isId ? await Category.findById(category) : await Category.findOne({ slug: category });
    if (!cat) throw new AppError('Category not found', 404);
    const subCats = await Category.find({ parent: cat._id }).select('_id');
    filter.category = { $in: [cat._id, ...subCats.map((s) => s._id)] };
  }

  // --- Brand Filter (from URL) ---
  if (brand) {
    const isId = /^[0-9a-fA-F]{24}$/.test(brand);
    const b = isId ? await Brand.findById(brand) : await Brand.findOne({ slug: brand });
    if (!b) throw new AppError('Brand not found', 404);
    filter.brand = b._id;
  }

  // --- SMART SEARCH LOGIC ---
  if (q) {
    const searchRegex = { $regex: q, $options: 'i' };

    // 1. Find matching categories (by name OR custom keywords)
    const matchingCategories = await Category.find({
      $or: [
        { name: searchRegex },
        { searchKeywords: searchRegex },
      ],
    }).select('_id');

    // 2. Include subcategories of matching parent categories
    let allCategoryIds = matchingCategories.map((c) => c._id);
    if (allCategoryIds.length > 0) {
      const subCats = await Category.find({
        parent: { $in: allCategoryIds },
      }).select('_id');
      allCategoryIds = [...allCategoryIds, ...subCats.map((s) => s._id)];
    }

    // 3. Find matching brands (by name OR custom keywords)
    const matchingBrands = await Brand.find({
      $or: [
        { name: searchRegex },
        { searchKeywords: searchRegex },
      ],
    }).select('_id');

    // 4. Build the OR conditions for products
    const orConditions = [
      { name: searchRegex },
      { description: searchRegex },
      { sku: searchRegex },
      { searchKeywords: searchRegex },
    ];

    if (matchingBrands.length > 0) {
      orConditions.push({ brand: { $in: matchingBrands.map((b) => b._id) } });
    }

    // Only add category match if no category filter is already applied from URL
    if (!category && allCategoryIds.length > 0) {
      orConditions.push({ category: { $in: allCategoryIds } });
    }

    filter.$or = orConditions;
  }

  // --- Other Filters ---
  if (featured === 'true') filter.isFeatured = true;
  if (inStock === 'true') filter.stock = { $gt: 0 };

  if (minPrice || maxPrice) {
    const priceCond = {};
    if (minPrice) priceCond.$gte = Number(minPrice);
    if (maxPrice) priceCond.$lte = Number(maxPrice);
    filter['pricingSlabs.0.pricePerUnit'] = priceCond;
  }

  // --- Sorting ---
  const sortMap = {
    price_asc: { 'pricingSlabs.0.pricePerUnit': 1 },
    price_desc: { 'pricingSlabs.0.pricePerUnit': -1 },
    newest: { createdAt: -1 },
    name_asc: { name: 1 },
  };

  // --- Pagination ---
  const pageNum = Math.max(1, parseInt(page));
  const limitNum = Math.min(100, Math.max(1, parseInt(limit)));
  const skip = (pageNum - 1) * limitNum;

  const [products, total] = await Promise.all([
    Product.find(filter)
      .populate('category', 'name slug')
      .populate('brand', 'name slug')
      .sort(sortMap[sort] || { createdAt: -1 })
      .skip(skip)
      .limit(limitNum)
      .lean(),
    Product.countDocuments(filter),
  ]);

  res.json({
    success: true,
    data: {
      products,
      pagination: { total, page: pageNum, limit: limitNum, pages: Math.ceil(total / limitNum) },
    },
  });
});

// ============================================================
// 2. GET /api/products/:slug
// ============================================================
export const getProductBySlug = catchAsync(async (req, res) => {
  const product = await Product.findOne({ slug: req.params.slug, isActive: true })
    .populate('category', 'name slug parent')
    .populate('brand', 'name slug logo');

  if (!product) throw new AppError('Product not found', 404);
  res.json({ success: true, data: { product } });
});

// ============================================================
// 3. POST /api/products (Admin) — WITH FILE UPLOAD
// ============================================================
export const createProduct = catchAsync(async (req, res) => {
  const { sku, category, brand } = req.body;

  if (await Product.findOne({ sku })) throw new AppError('SKU already exists', 409);
  if (!(await Category.findById(category))) throw new AppError('Category not found', 404);
  if (!(await Brand.findById(brand))) throw new AppError('Brand not found', 404);

  if (!req.files || req.files.length === 0) {
    throw new AppError('At least one product image is required', 400);
  }

  const imagePaths = req.files.map((file) => `/uploads/${file.filename}`);
  
  const productData = { ...req.body, images: imagePaths };

  // Parse search keywords from FormData (comma-separated)
  if (productData.searchKeywords && typeof productData.searchKeywords === 'string') {
    productData.searchKeywords = productData.searchKeywords
      .split(',')
      .map((k) => k.trim().toLowerCase())
      .filter(Boolean);
  } else if (!productData.searchKeywords) {
    productData.searchKeywords = [];
  }

  const product = await Product.create(productData);

  res.status(201).json({ success: true, data: { product } });
});

// ============================================================
// 4. PUT /api/products/:id (Admin) — WITH FILE UPLOAD & IMAGE SYNC
// ============================================================
export const updateProduct = catchAsync(async (req, res) => {
  const { id } = req.params;
  const { sku, existingImages } = req.body;

  if (sku) {
    const dup = await Product.findOne({ sku, _id: { $ne: id } });
    if (dup) throw new AppError('SKU already exists', 409);
  }

  const product = await Product.findById(id);
  if (!product) throw new AppError('Product not found', 404);

  const updateData = { ...req.body };

  // Reconstruct image array: Kept Existing + Newly Uploaded
  let finalImages = [];
  if (existingImages) {
    finalImages = JSON.parse(existingImages);
  }

  if (req.files && req.files.length > 0) {
    const newPaths = req.files.map((file) => `/uploads/${file.filename}`);
    finalImages = [...finalImages, ...newPaths];
  }

  if (finalImages.length === 0) {
    throw new AppError('At least one product image is required.', 400);
  }

  updateData.images = finalImages;
  delete updateData.existingImages;

  // Parse search keywords
  if (updateData.searchKeywords !== undefined) {
    if (typeof updateData.searchKeywords === 'string') {
      updateData.searchKeywords = updateData.searchKeywords
        .split(',')
        .map((k) => k.trim().toLowerCase())
        .filter(Boolean);
    } else if (Array.isArray(updateData.searchKeywords)) {
      updateData.searchKeywords = updateData.searchKeywords
        .map((k) => String(k).trim().toLowerCase())
        .filter(Boolean);
    } else {
      updateData.searchKeywords = [];
    }
  }

  Object.assign(product, updateData);
  await product.save();

  res.json({ success: true, data: { product } });
});

// ============================================================
// 5. DELETE /api/products/:id (Admin) — Soft Delete
// ============================================================
export const deleteProduct = catchAsync(async (req, res) => {
  const product = await Product.findByIdAndUpdate(
    req.params.id,
    { isActive: false },
    { new: true }
  );
  if (!product) throw new AppError('Product not found', 404);
  res.json({ success: true, message: 'Product deactivated (soft deleted)' });
});

// ============================================================
// 6. POST /api/products/:id/calculate-price (Pricing Engine)
// ============================================================
export const calculatePrice = catchAsync(async (req, res) => {
  const { id } = req.params;
  const { quantity } = req.body;

  const qty = parseInt(quantity);
  if (!qty || qty < 1) throw new AppError('Quantity must be ≥ 1', 400);

  const product = await Product.findById(id);
  if (!product || !product.isActive) throw new AppError('Product not found', 404);

  if (qty < product.minOrderQuantity) throw new AppError(`Minimum order quantity is ${product.minOrderQuantity}`, 400);
  if (qty > product.stock) throw new AppError(`Only ${product.stock} units in stock`, 400);

  const slab = product.pricingSlabs.find(
    (s) => qty >= s.minQty && (s.maxQty === null || qty <= s.maxQty)
  );

  if (!slab) throw new AppError('No pricing slab matched for this quantity', 400);

  const retailPrice = product.pricingSlabs[0]?.pricePerUnit ?? slab.pricePerUnit;
  const subtotal = slab.pricePerUnit * qty;
  const savings = (retailPrice - slab.pricePerUnit) * qty;

  res.json({
    success: true,
    data: {
      quantity: qty,
      unitPrice: slab.pricePerUnit,
      retailUnitPrice: retailPrice,
      subtotal,
      savingsPerUnit: retailPrice - slab.pricePerUnit,
      totalSavings: savings,
      appliedSlab: slab,
    },
  });
});

// ============================================================
// 7. GET /api/products/bestsellers
// ============================================================
export const getBestsellers = catchAsync(async (req, res) => {
  const limit = parseInt(req.query.limit) || 8;

  // Aggregate: count total quantity sold per product
  const topProducts = await Order.aggregate([
    { $match: { orderStatus: { $in: ['Delivered', 'Shipped', 'Processing'] } } },
    { $unwind: '$orderItems' },
    {
      $group: {
        _id: '$orderItems.product',
        totalSold: { $sum: '$orderItems.quantity' },
      },
    },
    { $sort: { totalSold: -1 } },
    { $limit: limit },
  ]);

  const productIds = topProducts.map(p => p._id);

  // Fetch product details
  const products = await Product.find({ _id: { $in: productIds }, isActive: true })
    .populate('brand', 'name slug')
    .populate('category', 'name slug')
    .lean();

  // Sort by original order
  const sorted = productIds
    .map(id => products.find(p => p._id.toString() === id.toString()))
    .filter(Boolean);

  // Add sold count
  const result = sorted.map(p => ({
    ...p,
    totalSold: topProducts.find(t => t._id.toString() === p._id.toString())?.totalSold || 0,
  }));

  res.json({ success: true, data: { products: result } });
});

// ============================================================
// 8. GET /api/products/:id/related
// ============================================================
export const getRelatedProducts = catchAsync(async (req, res) => {
  const { id } = req.params;
  const limit = parseInt(req.query.limit) || 4;

  const product = await Product.findById(id);
  if (!product) throw new AppError('Product not found', 404);

  // Find products with same category or brand, excluding current
  const related = await Product.find({
    _id: { $ne: id },
    isActive: true,
    $or: [
      { category: product.category },
      { brand: product.brand },
    ],
  })
    .populate('brand', 'name slug')
    .populate('category', 'name slug')
    .limit(limit)
    .lean();

  res.json({ success: true, data: { products: related } });
});