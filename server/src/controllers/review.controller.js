import { Review } from '../models/Review.js';
import { Order } from '../models/Order.js';
import { AppError } from '../utils/AppError.js';
import { catchAsync } from '../utils/catchAsync.js';

export const getProductReviews = catchAsync(async (req, res) => {
  const reviews = await Review.find({ product: req.params.productId })
    .populate('user', 'name')
    .sort({ createdAt: -1 });

  const totalReviews = reviews.length;
  const averageRating = totalReviews > 0
    ? (reviews.reduce((acc, item) => acc + item.rating, 0) / totalReviews).toFixed(1)
    : 0;

  res.json({ success: true, data: { reviews, averageRating, totalReviews } });
});

export const createReview = catchAsync(async (req, res) => {
  const { productId, orderId, rating, comment } = req.body;

  // 1. Verify purchase
  const order = await Order.findOne({
    _id: orderId,
    user: req.user._id,
    orderStatus: 'Delivered',
    'orderItems.product': productId,
  });

  if (!order) {
    throw new AppError('You can only review products you have purchased and received.', 403);
  }

  // 2. Check duplicate
  const existingReview = await Review.findOne({ product: productId, user: req.user._id });
  if (existingReview) {
    throw new AppError('You have already reviewed this product.', 400);
  }

  // 3. Handle uploaded media (Images & Videos)
  let reviewImages = [];
  let reviewVideos = [];

  if (req.files && req.files.length > 0) {
    req.files.forEach((file) => {
      const path = `/uploads/${file.filename}`;
      if (file.mimetype.startsWith('image/')) {
        reviewImages.push(path);
      } else if (file.mimetype.startsWith('video/')) {
        reviewVideos.push(path);
      }
    });
  }

  const review = await Review.create({
    product: productId,
    user: req.user._id,
    order: orderId,
    rating,
    comment,
    reviewImages,
    reviewVideos,
  });

  await review.populate('user', 'name');

  res.status(201).json({ success: true, message: 'Review added successfully', data: { review } });
});

export const getAllReviews = catchAsync(async (req, res) => {
  const reviews = await Review.find()
    .populate('user', 'name email')
    .populate('product', 'name images')
    .sort({ createdAt: -1 });

  res.json({ success: true, data: { reviews } });
});

export const deleteReview = catchAsync(async (req, res) => {
  const review = await Review.findByIdAndDelete(req.params.id);
  if (!review) throw new AppError('Review not found', 404);
  res.json({ success: true, message: 'Review deleted' });
});