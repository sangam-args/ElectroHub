import { useEffect, useState } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import {
  ShoppingCart, ShieldCheck, Truck, Loader2, ChevronLeft, ChevronRight,
  Play, Heart, Star, Zap, RotateCcw, Award, Package, Minus, Plus
} from 'lucide-react';
import api from '../api/axios.js';
import { useAuth } from '../context/AuthContext.jsx';
import { useCart } from '../context/CartContext.jsx';
import { useWishlist } from '../context/WishlistContext.jsx';

const ProductDetails = () => {
  const { slug } = useParams();
  const navigate = useNavigate();
  const { isAuthenticated } = useAuth();
  const { addToCart } = useCart();
  const { toggleWishlist, isInWishlist } = useWishlist();

  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [activeMediaIndex, setActiveMediaIndex] = useState(0);
  const [quantity, setQuantity] = useState(1);
  const [pricing, setPricing] = useState(null);
  const [pricingLoading, setPricingLoading] = useState(false);
  const [adding, setAdding] = useState(false);
  const [buying, setBuying] = useState(false);
  const [reviews, setReviews] = useState([]);
  const [avgRating, setAvgRating] = useState(0);
  const [totalReviews, setTotalReviews] = useState(0);
  const [relatedProducts, setRelatedProducts] = useState([]);

  useEffect(() => {
    const fetchProduct = async () => {
      try {
        const { data } = await api.get(`/products/${slug}`);
        setProduct(data.data.product);
        setQuantity(data.data.product.minOrderQuantity || 1);

        const revRes = await api.get(`/reviews/product/${data.data.product._id}`);
        setReviews(revRes.data.data.reviews);
        setAvgRating(revRes.data.data.averageRating);
        setTotalReviews(revRes.data.data.totalReviews);

        const relatedRes = await api.get(`/products/${data.data.product._id}/related`, { params: { limit: 4 } });
        setRelatedProducts(relatedRes.data.data.products || []);
      } catch (err) {
        setError('Product not found.');
      } finally {
        setLoading(false);
      }
    };
    fetchProduct();
  }, [slug]);

  useEffect(() => {
    if (!product || !quantity || quantity < 1) return;
    const fetchPrice = async () => {
      setPricingLoading(true);
      try {
        const { data } = await api.post(`/products/${product._id}/calculate-price`, { quantity });
        setPricing(data.data);
      } catch (err) { setPricing(null); } finally { setPricingLoading(false); }
    };
    const timer = setTimeout(() => fetchPrice(), 400);
    return () => clearTimeout(timer);
  }, [product, quantity]);

  const handleAddToCart = async () => {
    if (!isAuthenticated) return navigate('/login', { state: { from: `/products/${slug}` } });
    setAdding(true);
    try {
      await addToCart(product._id, quantity);
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to add to cart');
    } finally {
      setAdding(false);
    }
  };

  const handleBuyNow = async () => {
    if (!isAuthenticated) return navigate('/login', { state: { from: `/products/${slug}` } });
    setBuying(true);
    try {
      await addToCart(product._id, quantity);
      navigate('/checkout');
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to add to cart');
    } finally {
      setBuying(false);
    }
  };

  const handleWishlist = () => {
    if (!isAuthenticated) return navigate('/login');
    toggleWishlist(product._id);
  };

  const incrementQty = () => setQuantity(prev => Math.min(product.stock, prev + 1));
  const decrementQty = () => setQuantity(prev => Math.max(product.minOrderQuantity || 1, prev - 1));

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-50">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-6">
          <div className="flex flex-col lg:flex-row gap-6 lg:gap-10">
            <div className="w-full lg:w-[45%]">
              <div className="aspect-square bg-slate-200 rounded-2xl animate-pulse" />
            </div>
            <div className="w-full lg:w-[55%] space-y-4">
              <div className="h-4 bg-slate-200 rounded w-24 animate-pulse" />
              <div className="h-8 bg-slate-200 rounded w-3/4 animate-pulse" />
              <div className="h-6 bg-slate-200 rounded w-32 animate-pulse" />
              <div className="h-32 bg-slate-200 rounded animate-pulse" />
              <div className="h-12 bg-slate-200 rounded animate-pulse" />
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center px-4">
        <div className="text-center max-w-md">
          <Package className="h-16 w-16 text-slate-300 mx-auto mb-4" />
          <h2 className="text-2xl font-bold text-slate-900 mb-2">Product not found</h2>
          <p className="text-slate-600 mb-6">The product you're looking for might have been removed or is unavailable.</p>
          <Link to="/products" className="btn-primary inline-flex">Browse Products</Link>
        </div>
      </div>
    );
  }

  const mediaList = product.images || [];
  const isVideo = (url) => url.endsWith('.mp4') || url.endsWith('.webm');
  const nextMedia = () => setActiveMediaIndex((prev) => (prev + 1) % mediaList.length);
  const prevMedia = () => setActiveMediaIndex((prev) => (prev - 1 + mediaList.length) % mediaList.length);

  const discountPercent = pricing && pricing.retailUnitPrice > pricing.unitPrice
    ? Math.round(((pricing.retailUnitPrice - pricing.unitPrice) / pricing.retailUnitPrice) * 100)
    : 0;

  const ratingDistribution = [5, 4, 3, 2, 1].map(star => ({
    star,
    count: reviews.filter(r => r.rating === star).length,
    percentage: totalReviews > 0 ? (reviews.filter(r => r.rating === star).length / totalReviews) * 100 : 0,
  }));

  return (
    <div className="min-h-screen bg-slate-50">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-4 sm:py-6">

        {/* Breadcrumb */}
        <nav className="mb-4 text-xs sm:text-sm text-slate-500 flex items-center gap-1.5 overflow-hidden">
          <Link to="/" className="hover:text-brand-600 whitespace-nowrap">Home</Link>
          <span>/</span>
          <Link to="/products" className="hover:text-brand-600 whitespace-nowrap">Products</Link>
          <span>/</span>
          <span className="text-slate-800 font-medium truncate">{product.name}</span>
        </nav>

        <div className="flex flex-col lg:flex-row gap-6 lg:gap-10">

          {/* ============================================================
              LEFT: IMAGE GALLERY
              ✅ NO STICKY on mobile/tablet
              ✅ Only sticky on XL (1280px+ desktop)
              ✅ Reduced height on mobile for better space
              ============================================================ */}
          <div className="w-full lg:w-[45%] relative xl:sticky xl:top-24 xl:self-start xl:h-fit">
            <div className="flex flex-col gap-3">

              {/* Main Image - Smaller aspect on mobile */}
              <div className="relative w-full aspect-[4/3] sm:aspect-square rounded-2xl border border-slate-200 bg-gradient-to-br from-white to-slate-50 overflow-hidden group">
                {mediaList.length > 0 ? (
                  isVideo(mediaList[activeMediaIndex]) ? (
                    <video
                      src={mediaList[activeMediaIndex]}
                      controls
                      className="w-full h-full object-contain"
                    />
                  ) : (
                    <img
                      src={mediaList[activeMediaIndex]}
                      alt={product.name}
                      className="w-full h-full object-contain p-4 sm:p-6"
                    />
                  )
                ) : (
                  <div className="flex items-center justify-center h-full text-slate-400">No Media</div>
                )}

                {discountPercent > 0 && (
                  <div className="absolute top-3 left-3 sm:top-4 sm:left-4 bg-red-500 text-white text-[10px] sm:text-xs font-bold px-2.5 py-1 sm:px-3 sm:py-1.5 rounded-full shadow-lg">
                    -{discountPercent}% OFF
                  </div>
                )}

                {mediaList.length > 1 && (
                  <>
                    <button
                      onClick={prevMedia}
                      className="absolute left-2 sm:left-3 top-1/2 -translate-y-1/2 bg-white/90 hover:bg-white p-2 rounded-full shadow-lg active:scale-95 transition-all"
                      aria-label="Previous image"
                    >
                      <ChevronLeft className="h-4 w-4 sm:h-5 sm:w-5 text-slate-800" />
                    </button>
                    <button
                      onClick={nextMedia}
                      className="absolute right-2 sm:right-3 top-1/2 -translate-y-1/2 bg-white/90 hover:bg-white p-2 rounded-full shadow-lg active:scale-95 transition-all"
                      aria-label="Next image"
                    >
                      <ChevronRight className="h-4 w-4 sm:h-5 sm:w-5 text-slate-800" />
                    </button>
                  </>
                )}
              </div>

              {/* Thumbnails */}
              {mediaList.length > 1 && (
                <div className="flex gap-2 overflow-x-auto pb-1 scrollbar-hide">
                  {mediaList.map((media, idx) => (
                    <button
                      key={idx}
                      onClick={() => setActiveMediaIndex(idx)}
                      className={`relative h-14 w-14 sm:h-20 sm:w-20 flex-shrink-0 rounded-lg border-2 overflow-hidden transition ${
                        activeMediaIndex === idx
                          ? 'border-brand-600 shadow-md'
                          : 'border-slate-200 hover:border-slate-400'
                      }`}
                      aria-label={`View image ${idx + 1}`}
                    >
                      {isVideo(media) ? (
                        <>
                          <video src={media} className="h-full w-full object-cover" />
                          <div className="absolute inset-0 bg-black/40 flex items-center justify-center">
                            <Play className="h-4 w-4 sm:h-5 sm:w-5 text-white" />
                          </div>
                        </>
                      ) : (
                        <img src={media} className="h-full w-full object-cover" alt={`Thumbnail ${idx + 1}`} />
                      )}
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* ============================================================
              RIGHT: PRODUCT INFO
              ============================================================ */}
          <div className="w-full lg:w-[55%] flex flex-col">

            {/* Brand */}
            <p className="text-brand-600 font-bold text-sm tracking-wide uppercase mb-2">
              {product.brand?.name}
            </p>

            {/* Title + Wishlist */}
            <div className="flex justify-between items-start gap-3 mb-3">
              <h1 className="text-xl sm:text-2xl lg:text-3xl font-extrabold text-slate-900 leading-tight tracking-tight">
                {product.name}
              </h1>
              <button
                onClick={handleWishlist}
                className="p-2 sm:p-2.5 border-2 border-slate-200 rounded-full hover:bg-red-50 hover:border-red-200 transition-all flex-shrink-0"
                aria-label="Add to wishlist"
              >
                <Heart className={`h-4 w-4 sm:h-5 sm:w-5 ${isInWishlist(product._id) ? 'fill-red-500 text-red-500' : 'text-slate-400'}`} />
              </button>
            </div>

            {/* Rating */}
            <div className="flex items-center gap-3 mb-4">
              <div className="flex items-center gap-1 bg-green-600 text-white text-xs sm:text-sm font-bold px-2 sm:px-2.5 py-1 rounded">
                {avgRating > 0 ? avgRating : '0'} <Star className="h-3 w-3 fill-white" />
              </div>
              <span className="text-xs sm:text-sm text-slate-500">
                ({totalReviews} {totalReviews === 1 ? 'review' : 'reviews'})
              </span>
              {product.stock > 0 && (
                <>
                  <span className="text-slate-300">•</span>
                  <span className="text-xs sm:text-sm font-semibold text-green-600">In Stock</span>
                </>
              )}
            </div>

            <hr className="my-4 border-slate-200" />

            {/* ============ PRICING CARD ============ */}
            <div className="bg-gradient-to-br from-brand-50 via-white to-white rounded-2xl p-4 sm:p-6 border border-brand-100 shadow-sm">
              <div className="flex items-start justify-between gap-4 mb-1 flex-wrap">
                {pricingLoading ? (
                  <div className="h-10 w-32 bg-slate-200 animate-pulse rounded" />
                ) : pricing ? (
                  <div className="flex flex-wrap items-baseline gap-2 sm:gap-3">
                    <p className="text-2xl sm:text-4xl font-extrabold text-slate-900">
                      ₹{pricing.subtotal.toLocaleString()}
                    </p>
                    {pricing.totalSavings > 0 && (
                      <p className="text-sm sm:text-base text-slate-400 line-through font-medium">
                        ₹{(pricing.retailUnitPrice * quantity).toLocaleString()}
                      </p>
                    )}
                  </div>
                ) : null}

                {pricing && pricing.totalSavings > 0 && (
                  <span className="text-green-700 font-bold text-[10px] sm:text-sm bg-green-100 px-2 sm:px-3 py-1 rounded-full whitespace-nowrap">
                    Save ₹{pricing.totalSavings.toLocaleString()}
                  </span>
                )}
              </div>

              <p className="text-xs sm:text-sm text-slate-600 mb-4 sm:mb-5">
                ₹{pricing?.unitPrice?.toLocaleString()} <span className="text-slate-400">per unit</span>
                {product.unitType !== 'Piece' && ` · Sold as ${product.unitType}`}
              </p>

              {/* Quantity + Buttons */}
              <div className="space-y-3">
                <div>
                  <label className="label text-[10px] sm:text-xs uppercase tracking-wide">Quantity</label>
                  <div className="flex items-center gap-2">
                    <button
                      onClick={decrementQty}
                      disabled={quantity <= (product.minOrderQuantity || 1)}
                      className="h-10 w-10 sm:h-11 sm:w-11 rounded-xl border-2 border-slate-200 bg-white flex items-center justify-center hover:border-brand-400 disabled:opacity-40 disabled:cursor-not-allowed transition flex-shrink-0"
                      aria-label="Decrease quantity"
                    >
                      <Minus className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
                    </button>
                    <input
                      type="number"
                      min={product.minOrderQuantity || 1}
                      max={product.stock}
                      value={quantity}
                      onChange={(e) => setQuantity(Math.max(product.minOrderQuantity || 1, Math.min(product.stock, parseInt(e.target.value) || 1)))}
                      className="input text-center text-base sm:text-lg font-bold w-16 sm:w-20 h-10 sm:h-11"
                    />
                    <button
                      onClick={incrementQty}
                      disabled={quantity >= product.stock}
                      className="h-10 w-10 sm:h-11 sm:w-11 rounded-xl border-2 border-slate-200 bg-white flex items-center justify-center hover:border-brand-400 disabled:opacity-40 disabled:cursor-not-allowed transition flex-shrink-0"
                      aria-label="Increase quantity"
                    >
                      <Plus className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
                    </button>
                    <span className="text-[10px] sm:text-xs text-slate-500 ml-1">
                      {product.stock} available
                    </span>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-2 sm:gap-3 pt-1">
                  <button
                    onClick={handleAddToCart}
                    disabled={product.stock === 0 || adding || buying}
                    className="btn-primary py-3 text-sm sm:text-base flex items-center justify-center gap-1.5 sm:gap-2"
                  >
                    {adding ? (
                      <Loader2 className="h-4 w-4 sm:h-5 sm:w-5 animate-spin" />
                    ) : (
                      <ShoppingCart className="h-4 w-4 sm:h-5 sm:w-5" />
                    )}
                    <span className="hidden sm:inline">{adding ? 'Adding...' : product.stock === 0 ? 'Out of Stock' : 'Add to Cart'}</span>
                    <span className="sm:hidden">{adding ? '...' : product.stock === 0 ? 'Out' : 'Add'}</span>
                  </button>
                  <button
                    onClick={handleBuyNow}
                    disabled={product.stock === 0 || adding || buying}
                    className="btn-buy-now py-3 text-sm sm:text-base flex items-center justify-center gap-1.5 sm:gap-2"
                  >
                    {buying ? (
                      <Loader2 className="h-4 w-4 sm:h-5 sm:w-5 animate-spin" />
                    ) : (
                      <Zap className="h-4 w-4 sm:h-5 sm:w-5" />
                    )}
                    <span className="hidden sm:inline">{buying ? 'Processing...' : 'Buy Now'}</span>
                    <span className="sm:hidden">Buy</span>
                  </button>
                </div>
              </div>

              {product.stock > 0 && product.stock < 10 && (
                <p className="text-red-600 text-xs sm:text-sm font-semibold mt-3 flex items-center gap-1">
                  ⚡ Hurry, only {product.stock} left in stock!
                </p>
              )}
            </div>

            {/* ============ TRUST BADGES ============ */}
            <div className="grid grid-cols-4 gap-2 mt-4 sm:mt-6">
              <div className="flex flex-col items-center gap-1 p-2 sm:p-3 rounded-xl bg-white border border-slate-200 text-center">
                <Truck className="h-4 w-4 sm:h-5 sm:w-5 text-brand-600" />
                <p className="text-[9px] sm:text-xs font-semibold text-slate-700 leading-tight">Free Delivery</p>
                <p className="text-[8px] sm:text-[10px] text-slate-500">₹5000+</p>
              </div>
              <div className="flex flex-col items-center gap-1 p-2 sm:p-3 rounded-xl bg-white border border-slate-200 text-center">
                <ShieldCheck className="h-4 w-4 sm:h-5 sm:w-5 text-brand-600" />
                <p className="text-[9px] sm:text-xs font-semibold text-slate-700 leading-tight">Warranty</p>
                <p className="text-[8px] sm:text-[10px] text-slate-500 truncate max-w-full">{product.warranty}</p>
              </div>
              <div className="flex flex-col items-center gap-1 p-2 sm:p-3 rounded-xl bg-white border border-slate-200 text-center">
                <RotateCcw className="h-4 w-4 sm:h-5 sm:w-5 text-brand-600" />
                <p className="text-[9px] sm:text-xs font-semibold text-slate-700 leading-tight">Returns</p>
                <p className="text-[8px] sm:text-[10px] text-slate-500">7 Days</p>
              </div>
              <div className="flex flex-col items-center gap-1 p-2 sm:p-3 rounded-xl bg-white border border-slate-200 text-center">
                <Award className="h-4 w-4 sm:h-5 sm:w-5 text-brand-600" />
                <p className="text-[9px] sm:text-xs font-semibold text-slate-700 leading-tight">Genuine</p>
                <p className="text-[8px] sm:text-[10px] text-slate-500">100%</p>
              </div>
            </div>

            {/* ============ DESCRIPTION + SPECS ============ */}
            <div className="mt-6 sm:mt-8">
              <h2 className="text-base sm:text-lg font-bold text-slate-900 mb-2 sm:mb-3">Product Description</h2>
              <p className="text-xs sm:text-sm text-slate-600 leading-relaxed mb-4 sm:mb-6">
                {product.description}
              </p>

              <h2 className="text-base sm:text-lg font-bold text-slate-900 mb-2 sm:mb-3">Specifications</h2>
              <div className="bg-white rounded-xl border border-slate-200 overflow-hidden">
                {product.specifications.map((spec, idx) => (
                  <div
                    key={idx}
                    className={`flex justify-between py-2.5 sm:py-3 px-3 sm:px-4 text-xs sm:text-sm ${
                      idx !== product.specifications.length - 1 ? 'border-b border-slate-100' : ''
                    }`}
                  >
                    <span className="text-slate-500">{spec.key}</span>
                    <span className="font-semibold text-slate-800 text-right ml-2">{spec.value}</span>
                  </div>
                ))}
                <div className="flex justify-between py-2.5 sm:py-3 px-3 sm:px-4 text-xs sm:text-sm border-t border-slate-100">
                  <span className="text-slate-500">SKU</span>
                  <span className="font-semibold text-slate-800">{product.sku}</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* ============================================================
            REVIEWS SECTION
            ============================================================ */}
        <div className="mt-12 sm:mt-16 border-t border-slate-200 pt-8 sm:pt-10">
          <h2 className="text-xl sm:text-2xl lg:text-3xl font-extrabold text-slate-900 mb-4 sm:mb-6">
            Customer Reviews
          </h2>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 lg:gap-8">
            <div className="lg:col-span-1">
              <div className="bg-white border border-slate-200 rounded-2xl p-4 sm:p-6 lg:sticky lg:top-24">
                <p className="text-4xl sm:text-5xl font-extrabold text-slate-900 mb-2 text-center">
                  {avgRating > 0 ? avgRating : '0'}
                </p>
                <div className="flex justify-center gap-1 mb-3">
                  {[1, 2, 3, 4, 5].map(s => (
                    <Star
                      key={s}
                      className={`h-4 w-4 sm:h-5 sm:w-5 ${avgRating >= s ? 'fill-amber-400 text-amber-400' : 'text-slate-300'}`}
                    />
                  ))}
                </div>
                <p className="text-xs sm:text-sm text-slate-500 text-center mb-4 sm:mb-5">
                  Based on {totalReviews} {totalReviews === 1 ? 'review' : 'reviews'}
                </p>

                <div className="space-y-2">
                  {ratingDistribution.map(({ star, count, percentage }) => (
                    <div key={star} className="flex items-center gap-2 text-xs">
                      <span className="text-slate-600 w-6 flex items-center gap-0.5">
                        {star} <Star className="h-3 w-3 fill-amber-400 text-amber-400" />
                      </span>
                      <div className="flex-1 h-2 bg-slate-100 rounded-full overflow-hidden">
                        <div
                          className="h-full bg-amber-400 rounded-full transition-all"
                          style={{ width: `${percentage}%` }}
                        />
                      </div>
                      <span className="text-slate-500 w-6 text-right">{count}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            <div className="lg:col-span-2 space-y-3 sm:space-y-4">
              {reviews.length === 0 ? (
                <div className="text-center py-12 sm:py-16 bg-white rounded-2xl border-2 border-dashed border-slate-200">
                  <Star className="h-10 w-10 sm:h-12 sm:w-12 text-slate-300 mx-auto mb-3" />
                  <p className="text-sm sm:text-base text-slate-700 font-semibold mb-1">No reviews yet</p>
                  <p className="text-xs sm:text-sm text-slate-500">Purchase this product to be the first to review</p>
                </div>
              ) : (
                reviews.map(review => (
                  <div key={review._id} className="bg-white border border-slate-200 rounded-2xl p-4 sm:p-5">
                    <div className="flex items-center justify-between mb-2 sm:mb-3">
                      <div className="flex items-center gap-2 sm:gap-2.5">
                        <div className="h-8 w-8 sm:h-10 sm:w-10 bg-gradient-to-br from-brand-500 to-brand-700 text-white rounded-full flex items-center justify-center font-bold text-xs sm:text-sm">
                          {review.user?.name?.charAt(0)?.toUpperCase() || 'U'}
                        </div>
                        <div>
                          <p className="font-bold text-slate-900 text-xs sm:text-sm">{review.user?.name || 'User'}</p>
                          <p className="text-[10px] sm:text-xs text-slate-500">
                            {new Date(review.createdAt).toLocaleDateString('en-IN', {
                              day: 'numeric', month: 'short', year: 'numeric'
                            })}
                          </p>
                        </div>
                      </div>
                      <div className="flex gap-0.5">
                        {[1, 2, 3, 4, 5].map(s => (
                          <Star
                            key={s}
                            className={`h-3 w-3 sm:h-4 sm:w-4 ${review.rating >= s ? 'fill-amber-400 text-amber-400' : 'text-slate-200'}`}
                          />
                        ))}
                      </div>
                    </div>
                    <p className="text-xs sm:text-sm text-slate-700 leading-relaxed">{review.comment}</p>

                    {((review.reviewImages?.length > 0) || (review.reviewVideos?.length > 0)) && (
                      <div className="flex flex-wrap gap-2 mt-3 pt-3 border-t border-slate-100">
                        {review.reviewImages?.map((img, i) => (
                          <a
                            key={`img-${i}`}
                            href={img}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="h-16 w-16 sm:h-20 sm:w-20 rounded-lg border overflow-hidden hover:opacity-80 transition"
                          >
                            <img src={img} className="h-full w-full object-cover" alt={`Review ${i + 1}`} />
                          </a>
                        ))}
                        {review.reviewVideos?.map((vid, i) => (
                          <div key={`vid-${i}`} className="h-16 w-16 sm:h-20 sm:w-20 rounded-lg border overflow-hidden relative bg-slate-900">
                            <video src={vid} className="h-full w-full object-cover" />
                            <div className="absolute inset-0 bg-black/40 flex items-center justify-center pointer-events-none">
                              <Play className="h-5 w-5 sm:h-6 sm:w-6 text-white" />
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                ))
              )}
            </div>
          </div>
        </div>

        {/* ============================================================
            RELATED PRODUCTS
            ============================================================ */}
        {relatedProducts.length > 0 && (
          <div className="mt-12 sm:mt-16 border-t border-slate-200 pt-8 sm:pt-10">
            <div className="flex items-end justify-between mb-4 sm:mb-5">
              <div>
                <h2 className="text-xl sm:text-2xl lg:text-3xl font-extrabold text-slate-900 tracking-tight">
                  You May Also Like
                </h2>
                <p className="text-xs sm:text-sm text-slate-500 mt-1">Similar products based on category and brand</p>
              </div>
              <Link to="/products" className="hidden sm:flex items-center gap-1 text-brand-600 font-semibold text-sm hover:underline">
                View All
              </Link>
            </div>
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-4">
              {relatedProducts.map(p => (
                <RelatedProductCard key={p._id} product={p} />
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

// ============================================================
// Related Product Card (Reusable)
// ============================================================
const RelatedProductCard = ({ product }) => {
  const price = product.pricingSlabs?.[0]?.pricePerUnit || 0;

  return (
    <Link
      to={`/products/${product.slug}`}
      className="group flex flex-col bg-white rounded-2xl overflow-hidden border border-slate-200 hover:shadow-xl hover:-translate-y-1 transition-all duration-300"
    >
      <div className="relative aspect-[4/3] bg-gradient-to-br from-slate-50 to-slate-100 p-4 sm:p-5 flex items-center justify-center overflow-hidden">
        <img
          src={product.images?.[0]}
          alt={product.name}
          className="h-full w-full object-contain group-hover:scale-110 transition-transform duration-500"
          loading="lazy"
        />
        {product.stock === 0 && (
          <div className="absolute inset-0 bg-black/40 flex items-center justify-center">
            <span className="bg-white text-slate-900 px-2 sm:px-3 py-1 rounded-full text-[10px] sm:text-xs font-bold">
              Out of Stock
            </span>
          </div>
        )}
      </div>
      <div className="flex flex-col flex-1 p-3 sm:p-4">
        <p className="text-[10px] sm:text-xs font-bold text-brand-600 uppercase tracking-wide truncate">
          {product.brand?.name}
        </p>
        <h3 className="mt-1 text-xs sm:text-sm font-medium text-slate-900 line-clamp-2 h-9 sm:h-10 group-hover:text-brand-700 transition-colors">
          {product.name}
        </h3>
        <div className="mt-2 flex items-baseline gap-2">
          <p className="text-sm sm:text-lg font-extrabold text-slate-900">
            ₹{price.toLocaleString()}
          </p>
        </div>
      </div>
    </Link>
  );
};

export default ProductDetails;