import { Cart } from '../models/Cart.js';
import { Product } from '../models/Product.js';
import { AppError } from '../utils/AppError.js';
import { catchAsync } from '../utils/catchAsync.js';

// Helper to get populated cart
const getPopulatedCart = async (userId) => {
  let cart = await Cart.findOne({ user: userId }).populate({
    path: 'items.product',
    select: 'name slug images stock pricingSlabs minOrderQuantity brand category',
    populate: [
      { path: 'brand', select: 'name' },
      { path: 'category', select: 'name' },
    ],
  });

  if (!cart) {
    cart = await Cart.create({ user: userId, items: [] });
  }
  return cart;
};

// GET /api/cart
export const getCart = catchAsync(async (req, res) => {
  const cart = await getPopulatedCart(req.user._id);
  res.json({ success: true, data: { cart } });
});

// POST /api/cart/add
export const addToCart = catchAsync(async (req, res) => {
  const { productId, quantity } = req.body;
  const qty = parseInt(quantity);

  if (!qty || qty < 1) throw new AppError('Quantity must be at least 1', 400);

  const product = await Product.findById(productId);
  if (!product || !product.isActive) throw new AppError('Product not found', 404);

  let cart = await Cart.findOne({ user: req.user._id });
  if (!cart) cart = await Cart.create({ user: req.user._id, items: [] });

  // Check if product already exists in cart
  const itemIndex = cart.items.findIndex(
    (item) => item.product.toString() === productId
  );

  const currentQtyInCart = itemIndex > -1 ? cart.items[itemIndex].quantity : 0;
  const newTotalQty = currentQtyInCart + qty;

  // Check stock
  if (newTotalQty > product.stock) {
    throw new AppError(`Only ${product.stock} units available in stock`, 400);
  }

  // Check minimum order quantity
  if (newTotalQty < product.minOrderQuantity) {
    throw new AppError(`Minimum order quantity is ${product.minOrderQuantity}`, 400);
  }

  if (itemIndex > -1) {
    cart.items[itemIndex].quantity = newTotalQty;
  } else {
    cart.items.push({ product: productId, quantity: qty });
  }

  await cart.save();
  const populated = await getPopulatedCart(req.user._id);
  res.json({ success: true, message: 'Added to cart', data: { cart: populated } });
});

// PUT /api/cart/update
export const updateCartItem = catchAsync(async (req, res) => {
  const { productId, quantity } = req.body;
  const qty = parseInt(quantity);

  if (qty < 1) throw new AppError('Quantity must be at least 1', 400);

  const product = await Product.findById(productId);
  if (!product) throw new AppError('Product not found', 404);
  if (qty > product.stock) throw new AppError(`Only ${product.stock} units available`, 400);
  if (qty < product.minOrderQuantity) throw new AppError(`Minimum order quantity is ${product.minOrderQuantity}`, 400);

  const cart = await Cart.findOne({ user: req.user._id });
  if (!cart) throw new AppError('Cart not found', 404);

  const itemIndex = cart.items.findIndex((item) => item.product.toString() === productId);
  if (itemIndex === -1) throw new AppError('Item not in cart', 404);

  cart.items[itemIndex].quantity = qty;
  await cart.save();

  const populated = await getPopulatedCart(req.user._id);
  res.json({ success: true, data: { cart: populated } });
});

// DELETE /api/cart/remove/:productId
export const removeFromCart = catchAsync(async (req, res) => {
  const { productId } = req.params;

  const cart = await Cart.findOne({ user: req.user._id });
  if (!cart) throw new AppError('Cart not found', 404);

  cart.items = cart.items.filter((item) => item.product.toString() !== productId);
  await cart.save();

  const populated = await getPopulatedCart(req.user._id);
  res.json({ success: true, message: 'Removed from cart', data: { cart: populated } });
});

// DELETE /api/cart/clear
export const clearCart = catchAsync(async (req, res) => {
  const cart = await Cart.findOne({ user: req.user._id });
  if (cart) {
    cart.items = [];
    await cart.save();
  }
  res.json({ success: true, message: 'Cart cleared', data: { cart: { items: [] } } });
});