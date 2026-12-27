import { Wishlist } from '../models/Wishlist.js';
import { Product } from '../models/Product.js';
import { AppError } from '../utils/AppError.js';
import { catchAsync } from '../utils/catchAsync.js';

// GET /api/wishlist
export const getWishlist = catchAsync(async (req, res) => {
  let wishlist = await Wishlist.findOne({ user: req.user._id }).populate('products');
  if (!wishlist) wishlist = await Wishlist.create({ user: req.user._id, products: [] });
  res.json({ success: true, data: { wishlist } });
});

// POST /api/wishlist/toggle
export const toggleWishlist = catchAsync(async (req, res) => {
  const { productId } = req.body;
  const product = await Product.findById(productId);
  if (!product) throw new AppError('Product not found', 404);

  let wishlist = await Wishlist.findOne({ user: req.user._id });
  if (!wishlist) wishlist = await Wishlist.create({ user: req.user._id, products: [] });

  const index = wishlist.products.indexOf(productId);
  let action = 'added';

  if (index > -1) {
    wishlist.products.splice(index, 1);
    action = 'removed';
  } else {
    wishlist.products.push(productId);
  }

  await wishlist.save();
  const populated = await Wishlist.findById(wishlist._id).populate('products');
  res.json({ success: true, message: `Product ${action} to wishlist`, data: { wishlist: populated } });
});

// DELETE /api/wishlist/remove/:productId
export const removeFromWishlist = catchAsync(async (req, res) => {
  const { productId } = req.params;
  const wishlist = await Wishlist.findOne({ user: req.user._id });
  
  if (wishlist) {
    wishlist.products = wishlist.products.filter(id => id.toString() !== productId);
    await wishlist.save();
  }
  
  const populated = await Wishlist.findOne({ user: req.user._id }).populate('products');
  res.json({ success: true, data: { wishlist: populated } });
});