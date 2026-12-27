import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import { useCart } from '../context/CartContext.jsx';
import { useWishlist } from '../context/WishlistContext.jsx';
import { 
  ArrowRight, ShieldCheck, Truck, Headphones, ChevronLeft, ChevronRight, 
  Star, Flame, Sparkles, ShoppingCart, Heart, Zap, TrendingUp, 
  Award, RefreshCw, Smartphone, Lightbulb, UtensilsCrossed, Fan
} from 'lucide-react';
import api from '../api/axios.js';

const Home = () => {
  const { user, isAuthenticated } = useAuth();
  const { addToCart } = useCart();
  const { toggleWishlist, isInWishlist } = useWishlist();
  const navigate = useNavigate();

  const [banners, setBanners] = useState([]);
  const [currentBanner, setCurrentBanner] = useState(0);
  const [featured, setFeatured] = useState([]);
  const [newArrivals, setNewArrivals] = useState([]);
  const [bestsellers, setBestsellers] = useState([]);
  const [usedProducts, setUsedProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [addingId, setAddingId] = useState(null);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [bannerRes, featuredRes, newRes, bestRes, usedRes] = await Promise.all([
          api.get('/banners').catch(() => ({ data: { data: { banners: [] } } })),
          api.get('/products', { params: { featured: 'true', limit: 8 } }).catch(() => ({ data: { data: { products: [] } } })),
          api.get('/products', { params: { sort: 'newest', limit: 8 } }).catch(() => ({ data: { data: { products: [] } } })),
          api.get('/products/bestsellers', { params: { limit: 8 } }).catch(() => ({ data: { data: { products: [] } } })),
          api.get('/used-products', { params: { limit: 4 } }).catch(() => ({ data: { data: { products: [] } } })),
        ]);
        setBanners(bannerRes.data.data.banners || []);
        setFeatured(featuredRes.data.data.products || []);
        setNewArrivals(newRes.data.data.products || []);
        setBestsellers(bestRes.data.data.products || []);
        setUsedProducts(usedRes.data.data.products || []);
      } catch (err) {
        console.error('Failed to load home data', err);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  useEffect(() => {
    if (banners.length <= 1) return;
    const timer = setInterval(() => setCurrentBanner(prev => (prev + 1) % banners.length), 5000);
    return () => clearInterval(timer);
  }, [banners.length]);

  const nextBanner = () => setCurrentBanner((currentBanner + 1) % banners.length);
  const prevBanner = () => setCurrentBanner((currentBanner - 1 + banners.length) % banners.length);

  const handleAddToCart = async (e, product) => {
    e.preventDefault();
    e.stopPropagation();
    if (!isAuthenticated) return navigate('/login', { state: { from: `/products/${product.slug}` } });
    setAddingId(product._id);
    try {
      await addToCart(product._id, product.minOrderQuantity || 1);
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to add to cart');
    } finally {
      setAddingId(null);
    }
  };

  const handleBuyNow = async (e, product) => {
    e.preventDefault();
    e.stopPropagation();
    if (!isAuthenticated) return navigate('/login', { state: { from: '/checkout' } });
    setAddingId(product._id);
    try {
      await addToCart(product._id, product.minOrderQuantity || 1);
      navigate('/checkout');
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to add to cart');
    } finally {
      setAddingId(null);
    }
  };

  const handleWishlist = (e, productId) => {
    e.preventDefault();
    e.stopPropagation();
    if (!isAuthenticated) return navigate('/login');
    toggleWishlist(productId);
  };

  return (
    <div className="min-h-screen bg-slate-50">
      
      {/* ============================================================
          1. HERO BANNER CAROUSEL
          ============================================================ */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 pt-4 sm:pt-6">
        {banners.length > 0 ? (
          <div className="relative rounded-2xl sm:rounded-3xl overflow-hidden group bg-slate-900 shadow-2xl">
            <div className="relative w-full h-[240px] sm:h-[380px] lg:h-[460px]">
              {banners.map((banner, idx) => (
                <Link
                  key={banner._id}
                  to={banner.link}
                  className={`absolute inset-0 transition-opacity duration-700 ${idx === currentBanner ? 'opacity-100 z-10' : 'opacity-0 z-0'}`}
                  aria-label={banner.title}
                >
                  <img 
                    src={banner.image} 
                    alt={banner.title} 
                    className="w-full h-full object-cover"
                    loading={idx === 0 ? 'eager' : 'lazy'}
                  />
                  <div className="absolute inset-0 bg-gradient-to-r from-black/80 via-black/50 to-transparent flex items-center">
                    <div className="px-6 sm:px-12 lg:px-16 max-w-2xl text-white">
                      <h1 className="text-2xl sm:text-4xl lg:text-5xl font-extrabold leading-tight mb-3 tracking-tight">
                        {banner.title}
                      </h1>
                      {banner.subtitle && (
                        <p className="text-sm sm:text-base lg:text-lg text-white/90 mb-5 max-w-lg leading-relaxed">
                          {banner.subtitle}
                        </p>
                      )}
                      <span className="inline-flex items-center gap-2 bg-white text-brand-700 px-5 py-2.5 sm:px-6 sm:py-3 rounded-xl text-sm sm:text-base font-bold hover:bg-brand-50 hover:-translate-y-0.5 transition-all shadow-lg">
                        {banner.linkText} <ArrowRight className="h-4 w-4" />
                      </span>
                    </div>
                  </div>
                </Link>
              ))}
            </div>
            
            {banners.length > 1 && (
              <>
                <button 
                  onClick={prevBanner} 
                  className="absolute left-3 sm:left-4 top-1/2 -translate-y-1/2 z-20 bg-white/20 hover:bg-white/40 backdrop-blur-md p-2 sm:p-3 rounded-full text-white opacity-0 group-hover:opacity-100 transition-all"
                  aria-label="Previous banner"
                >
                  <ChevronLeft className="h-5 w-5 sm:h-6 sm:w-6" />
                </button>
                <button 
                  onClick={nextBanner} 
                  className="absolute right-3 sm:right-4 top-1/2 -translate-y-1/2 z-20 bg-white/20 hover:bg-white/40 backdrop-blur-md p-2 sm:p-3 rounded-full text-white opacity-0 group-hover:opacity-100 transition-all"
                  aria-label="Next banner"
                >
                  <ChevronRight className="h-5 w-5 sm:h-6 sm:w-6" />
                </button>
                <div className="absolute bottom-4 left-1/2 -translate-x-1/2 z-20 flex gap-2">
                  {banners.map((_, i) => (
                    <button 
                      key={i} 
                      onClick={() => setCurrentBanner(i)} 
                      className={`h-1.5 rounded-full transition-all ${i === currentBanner ? 'w-8 bg-white' : 'w-1.5 bg-white/50'}`}
                      aria-label={`Go to banner ${i + 1}`}
                    />
                  ))}
                </div>
              </>
            )}
          </div>
        ) : (
          <div className="relative rounded-2xl sm:rounded-3xl overflow-hidden bg-gradient-to-br from-brand-600 via-brand-700 to-brand-900 p-8 sm:p-12 lg:p-16 text-white shadow-2xl">
            <div className="absolute top-0 right-0 w-96 h-96 bg-white/5 rounded-full blur-3xl"></div>
            <div className="absolute bottom-0 left-0 w-64 h-64 bg-amber-500/20 rounded-full blur-3xl"></div>
            <div className="relative z-10">
              <span className="inline-block bg-amber-400/20 border border-amber-400/30 text-amber-200 text-xs font-bold px-3 py-1 rounded-full mb-4">
                ⚡ Trusted by 10,000+ customers
              </span>
              <h1 className="text-3xl sm:text-5xl lg:text-6xl font-extrabold leading-tight mb-4 tracking-tight max-w-2xl">
                Electronics for <span className="text-amber-300">homes</span>, shops & businesses.
              </h1>
              <p className="text-brand-100 text-base sm:text-lg max-w-xl mb-6 leading-relaxed">
                Buy single units or in bulk — prices adjust automatically with quantity. No separate wholesale login needed.
              </p>
              <div className="flex flex-wrap gap-3">
                <Link to="/products" className="inline-flex items-center gap-2 bg-white text-brand-700 px-6 py-3 rounded-xl font-bold hover:bg-brand-50 transition-all shadow-lg">
                  Shop Now <ArrowRight className="h-4 w-4" />
                </Link>
                <Link to="/used-products" className="inline-flex items-center gap-2 bg-amber-500 text-white px-6 py-3 rounded-xl font-bold hover:bg-amber-600 transition-all shadow-lg">
                  <RefreshCw className="h-4 w-4" /> Second-Hand
                </Link>
              </div>
            </div>
          </div>
        )}
      </section>

      

      {/* ============================================================
          3. SHOP BY CATEGORY
          ============================================================ */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 mt-10 sm:mt-14">
        <div className="flex items-end justify-between mb-5">
          <div>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">Shop by Category</h2>
            <p className="text-sm text-slate-500 mt-1">Browse our top-selling collections</p>
          </div>
          <Link to="/products" className="hidden sm:flex items-center gap-1 text-brand-600 font-semibold text-sm hover:underline">
            View All <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 sm:gap-4">
          {[
            { name: 'Fans & Cooling', slug: 'fans-cooling', icon: Fan, gradient: 'from-blue-500 to-cyan-500' },
            { name: 'Lighting', slug: 'lighting', icon: Lightbulb, gradient: 'from-amber-500 to-yellow-500' },
            { name: 'Kitchen Appliances', slug: 'kitchen-appliances', icon: UtensilsCrossed, gradient: 'from-red-500 to-pink-500' },
            { name: 'Electronics', slug: 'electronics-accessories', icon: Smartphone, gradient: 'from-purple-500 to-indigo-500' },
          ].map((cat) => (
            <Link
              key={cat.slug}
              to={`/products?category=${cat.slug}`}
              className="group relative overflow-hidden rounded-2xl bg-white border border-slate-200 p-5 text-center hover:shadow-xl hover:-translate-y-1 transition-all"
            >
              <div className={`absolute inset-0 bg-gradient-to-br ${cat.gradient} opacity-0 group-hover:opacity-5 transition-opacity`}></div>
              <div className={`mx-auto mb-3 grid h-14 w-14 place-items-center rounded-2xl bg-gradient-to-br ${cat.gradient} text-white shadow-lg group-hover:scale-110 transition-transform`}>
                <cat.icon className="h-6 w-6" />
              </div>
              <h3 className="font-bold text-slate-900 text-sm group-hover:text-brand-700 transition-colors">
                {cat.name}
              </h3>
            </Link>
          ))}
        </div>
      </section>

      {/* ============================================================
          4. FEATURED PRODUCTS
          ============================================================ */}
      {!loading && featured.length > 0 && (
        <ProductSection
          title="Featured Products"
          subtitle="Hand-picked just for you"
          icon={<Sparkles className="h-5 w-5 sm:h-6 sm:w-6 text-amber-500" />}
          products={featured}
          link="/products?featured=true"
          onAddToCart={handleAddToCart}
          onBuyNow={handleBuyNow}
          onWishlist={handleWishlist}
          isInWishlist={isInWishlist}
          addingId={addingId}
        />
      )}

      {/* ============================================================
          5. BEST SELLERS
          ============================================================ */}
      {!loading && bestsellers.length > 0 && (
        <ProductSection
          title="Best Sellers"
          subtitle="Trending products customers love"
          icon={<Flame className="h-5 w-5 sm:h-6 sm:w-6 text-red-500" />}
          products={bestsellers}
          link="/products?sort=bestseller"
          showSoldCount
          onAddToCart={handleAddToCart}
          onBuyNow={handleBuyNow}
          onWishlist={handleWishlist}
          isInWishlist={isInWishlist}
          addingId={addingId}
        />
      )}

      {/* ============================================================
          6. NEW ARRIVALS
          ============================================================ */}
      {!loading && newArrivals.length > 0 && (
        <ProductSection
          title="New Arrivals"
          subtitle="Latest products just added"
          icon={<Zap className="h-5 w-5 sm:h-6 sm:w-6 text-brand-500" />}
          products={newArrivals}
          link="/products?sort=newest"
          onAddToCart={handleAddToCart}
          onBuyNow={handleBuyNow}
          onWishlist={handleWishlist}
          isInWishlist={isInWishlist}
          addingId={addingId}
        />
      )}

      {/* ============================================================
          7. PRE-OWNED DEVICES
          ============================================================ */}
      {!loading && usedProducts.length > 0 && (
        <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 mt-12 sm:mt-16">
          <div className="flex items-end justify-between mb-5">
            <div>
              <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight flex items-center gap-2">
                <span className="text-2xl sm:text-3xl">♻️</span> Pre-Owned Devices
              </h2>
              <p className="text-sm text-slate-500 mt-1">Quality-checked second-hand mobiles & laptops</p>
            </div>
            <Link to="/used-products" className="flex items-center gap-1 text-amber-600 font-semibold text-sm hover:underline">
              View All <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
            {usedProducts.map((p) => (
              <Link
                key={p._id}
                to={`/used-products/${p._id}`}
                className="group bg-white rounded-2xl overflow-hidden border border-slate-200 hover:shadow-xl hover:-translate-y-1 transition-all"
              >
                <div className="aspect-[4/3] bg-gradient-to-br from-slate-50 to-amber-50 p-6 flex items-center justify-center relative overflow-hidden">
                  <img
                    src={p.images[0]}
                    alt={p.title}
                    className="h-full w-full object-contain group-hover:scale-105 transition-transform duration-300"
                    loading="lazy"
                  />
                  <span className="absolute top-2 left-2 bg-amber-500 text-white text-[10px] font-bold px-2 py-0.5 rounded-full">
                    ♻️ Used
                  </span>
                </div>
                <div className="p-3 sm:p-4">
                  <p className="text-xs text-amber-600 font-bold uppercase tracking-wide truncate">{p.brand?.name}</p>
                  <h3 className="font-semibold text-slate-900 text-sm mt-1 line-clamp-2 h-10">{p.title}</h3>
                  <div className="flex items-baseline gap-2 mt-2">
                    <p className="text-lg font-extrabold text-slate-900">₹{p.price.toLocaleString()}</p>
                    <p className="text-xs text-slate-400 line-through">₹{p.mrp.toLocaleString()}</p>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        </section>
      )}

      {/* ============================================================
          8. FINAL CTA BANNER
          ============================================================ */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 mt-12 sm:mt-16 pb-8">
        <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-amber-400 via-orange-500 to-red-500 p-8 sm:p-12 text-center shadow-2xl">
          <div className="absolute top-0 right-0 w-64 h-64 bg-white/10 rounded-full blur-3xl"></div>
          <div className="absolute bottom-0 left-0 w-48 h-48 bg-white/10 rounded-full blur-3xl"></div>
          <div className="relative z-10">
            <span className="inline-block bg-white/20 backdrop-blur-sm text-white text-xs font-bold px-3 py-1 rounded-full mb-4">
              <TrendingUp className="inline h-3 w-3 mr-1" /> Best Deals
            </span>
            <h2 className="text-2xl sm:text-3xl lg:text-4xl font-extrabold text-white mb-3 tracking-tight">
              Looking for Pre-Owned Devices?
            </h2>
            <p className="text-white/90 mb-6 text-sm sm:text-base max-w-xl mx-auto">
              Quality-checked second-hand mobiles and laptops at unbeatable prices. Save up to 60% off!
            </p>
            <Link
              to="/used-products"
              className="inline-flex items-center gap-2 bg-white text-orange-600 px-6 sm:px-8 py-3 sm:py-3.5 rounded-xl font-bold shadow-lg hover:bg-slate-50 hover:-translate-y-0.5 transition-all text-sm sm:text-base"
            >
              Explore Second-Hand <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
};

// ============================================================
// Reusable Product Section Component
// ============================================================
const ProductSection = ({ 
  title, subtitle, icon, products, link, showSoldCount = false,
  onAddToCart, onBuyNow, onWishlist, isInWishlist, addingId
}) => (
  <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 mt-12 sm:mt-16">
    <div className="flex items-end justify-between mb-5">
      <div>
        <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight flex items-center gap-2">
          {icon} {title}
        </h2>
        {subtitle && <p className="text-sm text-slate-500 mt-1">{subtitle}</p>}
      </div>
      <Link
        to={link}
        className="flex items-center gap-1 text-brand-600 font-semibold text-sm hover:underline whitespace-nowrap"
      >
        View All <ArrowRight className="h-4 w-4" />
      </Link>
    </div>
    
    <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-4">
      {products.map((p) => (
        <ProductCard
          key={p._id}
          product={p}
          showSoldCount={showSoldCount}
          onAddToCart={onAddToCart}
          onBuyNow={onBuyNow}
          onWishlist={onWishlist}
          isWishlisted={isInWishlist(p._id)}
          isAdding={addingId === p._id}
        />
      ))}
    </div>
  </section>
);

// ============================================================
// Product Card Component (Reusable)
// ============================================================
const ProductCard = ({ product, showSoldCount, onAddToCart, onBuyNow, onWishlist, isWishlisted, isAdding }) => {
  const price = product.pricingSlabs?.[0]?.pricePerUnit || 0;
  const discount = product.mrp && product.mrp > price ? Math.round(((product.mrp - price) / product.mrp) * 100) : 0;

  return (
    <Link
      to={`/products/${product.slug}`}
      className="group relative flex flex-col bg-white rounded-2xl overflow-hidden border border-slate-200 hover:shadow-xl hover:-translate-y-1 transition-all duration-300"
    >
      {/* Image Container - 4:3 ratio, proper padding */}
      <div className="relative aspect-[4/3] bg-gradient-to-br from-slate-50 to-slate-100 p-6 flex items-center justify-center overflow-hidden">
        <img
          src={product.images?.[0]}
          alt={product.name}
          className="h-full w-full object-contain group-hover:scale-110 transition-transform duration-500"
          loading="lazy"
        />
        
        {/* Discount Badge */}
        {discount > 0 && (
          <div className="absolute top-2 left-2 bg-red-500 text-white text-[10px] font-bold px-2 py-1 rounded-full shadow-sm">
            -{discount}%
          </div>
        )}

        {/* Best Seller Badge */}
        {showSoldCount && product.totalSold > 0 && (
          <div className="absolute bottom-2 left-2 bg-orange-500 text-white text-[10px] font-bold px-2 py-0.5 rounded-full flex items-center gap-0.5 shadow-sm">
            🔥 {product.totalSold} sold
          </div>
        )}

        {/* Out of Stock Overlay */}
        {product.stock === 0 && (
          <div className="absolute inset-0 bg-black/40 flex items-center justify-center">
            <span className="bg-white text-slate-900 px-3 py-1 rounded-full text-xs font-bold">Out of Stock</span>
          </div>
        )}

        {/* Wishlist Button */}
        <button
          onClick={(e) => onWishlist(e, product._id)}
          className="absolute top-2 right-2 h-8 w-8 rounded-full bg-white/90 backdrop-blur-sm shadow-sm flex items-center justify-center hover:bg-white hover:scale-110 transition-all"
          aria-label="Add to wishlist"
        >
          <Heart className={`h-4 w-4 ${isWishlisted ? 'fill-red-500 text-red-500' : 'text-slate-400'}`} />
        </button>
      </div>

      {/* Content */}
      <div className="flex flex-col flex-1 p-3 sm:p-4">
        <p className="text-[10px] sm:text-xs font-bold text-brand-600 uppercase tracking-wide truncate">
          {product.brand?.name || 'Brand'}
        </p>
        
        <h3 className="mt-1 text-sm font-medium text-slate-900 line-clamp-2 h-10 group-hover:text-brand-700 transition-colors">
          {product.name}
        </h3>

        <div className="mt-2 flex items-baseline gap-2 flex-wrap">
          <p className="text-base sm:text-lg font-extrabold text-slate-900">
            ₹{price.toLocaleString()}
          </p>
          {product.unitType && product.unitType !== 'Piece' && (
            <span className="text-[10px] text-slate-500 font-semibold">/ {product.unitType}</span>
          )}
        </div>

        {/* Action Buttons */}
        <div className="mt-3 grid grid-cols-2 gap-1.5 sm:gap-2">
          <button
            onClick={(e) => onAddToCart(e, product)}
            disabled={product.stock === 0 || isAdding}
            className="flex items-center justify-center gap-1 rounded-lg border-2 border-brand-600 bg-white px-2 py-2 text-xs font-bold text-brand-600 hover:bg-brand-600 hover:text-white transition-all disabled:opacity-50 disabled:cursor-not-allowed"
            aria-label="Add to cart"
          >
            <ShoppingCart className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">Add</span>
          </button>
          <button
            onClick={(e) => onBuyNow(e, product)}
            disabled={product.stock === 0 || isAdding}
            className="flex items-center justify-center gap-1 rounded-lg bg-gradient-to-r from-orange-500 to-red-500 px-2 py-2 text-xs font-bold text-white hover:from-orange-600 hover:to-red-600 transition-all disabled:opacity-50 disabled:cursor-not-allowed shadow-sm"
            aria-label="Buy now"
          >
            <Zap className="h-3.5 w-3.5" />
            <span>Buy Now</span>
          </button>
        </div>
      </div>
    </Link>
  );
};

export default Home;