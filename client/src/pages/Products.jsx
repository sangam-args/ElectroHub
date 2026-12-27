import { useEffect, useState } from 'react';
import { Link, useSearchParams, useNavigate } from 'react-router-dom';
import { 
  Search, Filter, ChevronLeft, ChevronRight, Loader2, Heart, 
  ShoppingCart, Zap, X, SlidersHorizontal, Package
} from 'lucide-react';
import api from '../api/axios.js';
import { useWishlist } from '../context/WishlistContext.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import { useCart } from '../context/CartContext.jsx';

const Products = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const navigate = useNavigate();
  const { isAuthenticated } = useAuth();
  const { toggleWishlist, isInWishlist } = useWishlist();
  const { addToCart } = useCart();

  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [brands, setBrands] = useState([]);
  const [loading, setLoading] = useState(true);
  const [pagination, setPagination] = useState({ page: 1, pages: 1, total: 0 });
  const [showMobileFilters, setShowMobileFilters] = useState(false);
  const [addingId, setAddingId] = useState(null);
  const [searchInput, setSearchInput] = useState('');

  const category = searchParams.get('category') || '';
  const brand = searchParams.get('brand') || '';
  const q = searchParams.get('q') || '';
  const sort = searchParams.get('sort') || 'newest';
  const page = parseInt(searchParams.get('page')) || 1;

  // Sync search input with URL
  useEffect(() => {
    setSearchInput(q);
  }, [q]);

  useEffect(() => {
    const fetchMeta = async () => {
      try {
        const [catRes, brandRes] = await Promise.all([
          api.get('/categories'),
          api.get('/brands'),
        ]);
        setCategories(catRes.data.data.categories.filter(c => !c.parent));
        setBrands(brandRes.data.data.brands);
      } catch (err) {
        console.error('Failed to load filters', err);
      }
    };
    fetchMeta();
  }, []);

  useEffect(() => {
    const fetchProducts = async () => {
      setLoading(true);
      try {
        const params = { page, limit: 12, sort };
        if (category) params.category = category;
        if (brand) params.brand = brand;
        if (q) params.q = q;

        const { data } = await api.get('/products', { params });
        setProducts(data.data.products);
        setPagination(data.data.pagination);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchProducts();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [category, brand, q, sort, page]);

  const updateFilter = (key, value) => {
    const newParams = new URLSearchParams(searchParams);
    if (value) newParams.set(key, value);
    else newParams.delete(key);
    if (key !== 'page') newParams.set('page', '1');
    setSearchParams(newParams);
  };

  const clearAllFilters = () => {
    setSearchParams({});
    setShowMobileFilters(false);
  };

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    updateFilter('q', searchInput.trim());
    setShowMobileFilters(false);
  };

  const handleWishlist = (e, productId) => {
    e.preventDefault();
    e.stopPropagation();
    if (!isAuthenticated) {
      navigate('/login', { state: { from: '/products' } });
      return;
    }
    toggleWishlist(productId);
  };

  const handleAddToCart = async (e, product) => {
    e.preventDefault();
    e.stopPropagation();
    if (!isAuthenticated) return navigate('/login');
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
    if (!isAuthenticated) return navigate('/login');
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

  const activeFilterCount = [category, brand, q].filter(Boolean).length;

  // Get current category/brand names for display
  const currentCategory = categories.find(c => c.slug === category);
  const currentBrand = brands.find(b => b.slug === brand);

  return (
    <div className="min-h-screen bg-slate-50">
      {/* ============ PAGE HEADER ============ */}
      <div className="bg-white border-b border-slate-200">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-6">
          <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
            <div>
              <nav className="text-xs text-slate-500 mb-1">
                <Link to="/" className="hover:text-brand-600">Home</Link>
                <span className="mx-1.5">/</span>
                <span className="text-slate-800 font-medium">Products</span>
              </nav>
              <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
                {currentCategory ? currentCategory.name : currentBrand ? currentBrand.name : 'All Products'}
              </h1>
              <p className="text-sm text-slate-500 mt-1">
                {pagination.total} {pagination.total === 1 ? 'product' : 'products'} found
              </p>
            </div>

            <div className="flex items-center gap-2">
              {/* Search (Desktop) */}
              <form onSubmit={handleSearchSubmit} className="hidden md:block relative flex-1 max-w-md">
                <Search className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <input
                  type="text"
                  placeholder="Search products..."
                  value={searchInput}
                  onChange={(e) => setSearchInput(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2.5 pl-10 pr-4 text-sm outline-none transition focus:border-brand-400 focus:bg-white focus:ring-2 focus:ring-brand-100"
                />
              </form>

              {/* Mobile Filter Button */}
              <button
                onClick={() => setShowMobileFilters(true)}
                className="lg:hidden flex items-center gap-2 rounded-xl border-2 border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 hover:border-brand-300 transition"
              >
                <SlidersHorizontal className="h-4 w-4" />
                Filters
                {activeFilterCount > 0 && (
                  <span className="bg-brand-600 text-white rounded-full text-[10px] w-5 h-5 flex items-center justify-center font-bold">
                    {activeFilterCount}
                  </span>
                )}
              </button>

              {/* Sort Dropdown */}
              <select
                value={sort}
                onChange={(e) => updateFilter('sort', e.target.value)}
                className="rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm font-semibold text-slate-700 outline-none cursor-pointer hover:border-brand-300 transition focus:border-brand-400 focus:ring-2 focus:ring-brand-100"
              >
                <option value="newest">Newest First</option>
                <option value="price_asc">Price: Low to High</option>
                <option value="price_desc">Price: High to Low</option>
                <option value="name_asc">Name: A-Z</option>
              </select>
            </div>
          </div>

          {/* Active Filters Tags */}
          {activeFilterCount > 0 && (
            <div className="mt-4 flex flex-wrap items-center gap-2">
              <span className="text-xs font-semibold text-slate-500">Active:</span>
              {currentCategory && (
                <FilterTag label={currentCategory.name} onRemove={() => updateFilter('category', '')} />
              )}
              {currentBrand && (
                <FilterTag label={currentBrand.name} onRemove={() => updateFilter('brand', '')} />
              )}
              {q && (
                <FilterTag label={`"${q}"`} onRemove={() => updateFilter('q', '')} />
              )}
              <button
                onClick={clearAllFilters}
                className="text-xs font-semibold text-red-500 hover:text-red-600 hover:underline ml-1"
              >
                Clear all
              </button>
            </div>
          )}
        </div>
      </div>

      {/* ============ MAIN CONTENT ============ */}
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-8">
        <div className="flex gap-6 lg:gap-8">
          
          {/* ============ DESKTOP SIDEBAR FILTERS ============ */}
          <aside className="hidden lg:block w-64 flex-shrink-0">
            <div className="sticky top-24 space-y-6">
              <FilterSidebar
                categories={categories}
                brands={brands}
                category={category}
                brand={brand}
                updateFilter={updateFilter}
                clearAllFilters={clearAllFilters}
                activeFilterCount={activeFilterCount}
              />
            </div>
          </aside>

          {/* ============ PRODUCT GRID ============ */}
          <div className="flex-1 min-w-0">
            {loading ? (
              <LoadingSkeleton />
            ) : products.length === 0 ? (
              <EmptyState onClear={clearAllFilters} />
            ) : (
              <>
                <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-3 sm:gap-4">
                  {products.map((product) => (
                    <ProductCard
                      key={product._id}
                      product={product}
                      onWishlist={handleWishlist}
                      onAddToCart={handleAddToCart}
                      onBuyNow={handleBuyNow}
                      isWishlisted={isInWishlist(product._id)}
                      isAdding={addingId === product._id}
                    />
                  ))}
                </div>

                {/* ============ PAGINATION ============ */}
                {pagination.pages > 1 && (
                  <Pagination
                    page={page}
                    pages={pagination.pages}
                    onPageChange={(p) => updateFilter('page', p)}
                  />
                )}
              </>
            )}
          </div>
        </div>
      </div>

      {/* ============ MOBILE FILTER DRAWER ============ */}
      {showMobileFilters && (
        <div 
          className="lg:hidden fixed inset-0 z-50 flex"
          onClick={() => setShowMobileFilters(false)}
        >
          <div className="absolute inset-0 bg-black/50 backdrop-blur-sm" />
          <div 
            className="relative ml-auto w-full max-w-sm bg-white shadow-xl h-full overflow-y-auto animate-slide-in-right"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="sticky top-0 bg-white border-b border-slate-200 p-4 flex items-center justify-between z-10">
              <h2 className="text-lg font-bold text-slate-900">Filters</h2>
              <button
                onClick={() => setShowMobileFilters(false)}
                className="p-2 rounded-lg hover:bg-slate-100 transition"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            
            <div className="p-4">
              {/* Mobile Search */}
              <form onSubmit={handleSearchSubmit} className="mb-6">
                <label className="label">Search</label>
                <div className="relative">
                  <Search className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                  <input
                    type="text"
                    placeholder="Search products..."
                    value={searchInput}
                    onChange={(e) => setSearchInput(e.target.value)}
                    className="input pl-10"
                  />
                </div>
              </form>

              <FilterSidebar
                categories={categories}
                brands={brands}
                category={category}
                brand={brand}
                updateFilter={(key, value) => {
                  updateFilter(key, value);
                  setShowMobileFilters(false);
                }}
                clearAllFilters={clearAllFilters}
                activeFilterCount={activeFilterCount}
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

// ============================================================
// Sub-components
// ============================================================

const FilterSidebar = ({ categories, brands, category, brand, updateFilter, clearAllFilters, activeFilterCount }) => (
  <div className="space-y-6">
    {/* Clear filters */}
    {activeFilterCount > 0 && (
      <button
        onClick={clearAllFilters}
        className="w-full flex items-center justify-center gap-2 rounded-lg border-2 border-red-200 bg-red-50 py-2 text-sm font-semibold text-red-600 hover:bg-red-100 transition"
      >
        <X className="h-4 w-4" /> Clear All Filters
      </button>
    )}

    {/* Categories */}
    <div className="bg-white rounded-2xl border border-slate-200 p-5">
      <h3 className="font-bold text-slate-900 mb-3 flex items-center gap-2 text-sm uppercase tracking-wide">
        <Filter className="h-4 w-4 text-brand-600" /> Categories
      </h3>
      <ul className="space-y-1">
        <li>
          <button
            onClick={() => updateFilter('category', '')}
            className={`w-full text-left px-3 py-2 rounded-lg text-sm transition ${
              !category 
                ? 'bg-brand-50 text-brand-700 font-bold' 
                : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
            }`}
          >
            All Categories
          </button>
        </li>
        {categories.map((c) => (
          <li key={c._id}>
            <button
              onClick={() => updateFilter('category', c.slug)}
              className={`w-full text-left px-3 py-2 rounded-lg text-sm transition ${
                category === c.slug 
                  ? 'bg-brand-50 text-brand-700 font-bold' 
                  : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
              }`}
            >
              {c.name}
            </button>
          </li>
        ))}
      </ul>
    </div>

    {/* Brands */}
    <div className="bg-white rounded-2xl border border-slate-200 p-5">
      <h3 className="font-bold text-slate-900 mb-3 flex items-center gap-2 text-sm uppercase tracking-wide">
        <Filter className="h-4 w-4 text-brand-600" /> Brands
      </h3>
      <ul className="space-y-1 max-h-80 overflow-y-auto">
        <li>
          <button
            onClick={() => updateFilter('brand', '')}
            className={`w-full text-left px-3 py-2 rounded-lg text-sm transition ${
              !brand 
                ? 'bg-brand-50 text-brand-700 font-bold' 
                : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
            }`}
          >
            All Brands
          </button>
        </li>
        {brands.map((b) => (
          <li key={b._id}>
            <button
              onClick={() => updateFilter('brand', b.slug)}
              className={`w-full text-left px-3 py-2 rounded-lg text-sm transition ${
                brand === b.slug 
                  ? 'bg-brand-50 text-brand-700 font-bold' 
                  : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
              }`}
            >
              {b.name}
            </button>
          </li>
        ))}
      </ul>
    </div>
  </div>
);

const FilterTag = ({ label, onRemove }) => (
  <span className="inline-flex items-center gap-1 bg-brand-50 border border-brand-200 text-brand-700 text-xs font-semibold px-2.5 py-1 rounded-full">
    {label}
    <button onClick={onRemove} className="hover:bg-brand-200 rounded-full p-0.5 transition">
      <X className="h-3 w-3" />
    </button>
  </span>
);

// ============================================================
// Product Card Component
// ============================================================
const ProductCard = ({ product, onWishlist, onAddToCart, onBuyNow, isWishlisted, isAdding }) => {
  const price = product.pricingSlabs?.[0]?.pricePerUnit || 0;
  const mrp = product.pricingSlabs?.[0]?.pricePerUnit * 1.25; // Approximation for display
  const discount = Math.round(((mrp - price) / mrp) * 100);

  return (
    <Link
      to={`/products/${product.slug}`}
      className="group relative flex flex-col bg-white rounded-2xl overflow-hidden border border-slate-200 hover:shadow-xl hover:-translate-y-1 transition-all duration-300"
    >
      {/* Image Container */}
      <div className="relative aspect-[4/3] bg-gradient-to-br from-slate-50 to-slate-100 p-6 flex items-center justify-center overflow-hidden">
        <img
          src={product.images?.[0]}
          alt={product.name}
          className="h-full w-full object-contain group-hover:scale-110 transition-transform duration-500"
          loading="lazy"
        />

        {/* Discount Badge */}
        {discount > 20 && (
          <div className="absolute top-2 left-2 bg-red-500 text-white text-[10px] font-bold px-2 py-1 rounded-full shadow-sm">
            -{discount}%
          </div>
        )}

        {/* Out of Stock Overlay */}
        {product.stock === 0 && (
          <div className="absolute inset-0 bg-black/40 flex items-center justify-center">
            <span className="bg-white text-slate-900 px-3 py-1 rounded-full text-xs font-bold">Out of Stock</span>
          </div>
        )}

        {/* Wishlist */}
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

        {/* Actions */}
        <div className="mt-3 grid grid-cols-2 gap-1.5 sm:gap-2">
          <button
            onClick={(e) => onAddToCart(e, product)}
            disabled={product.stock === 0 || isAdding}
            className="flex items-center justify-center gap-1 rounded-lg border-2 border-brand-600 bg-white px-2 py-2 text-xs font-bold text-brand-600 hover:bg-brand-600 hover:text-white transition-all disabled:opacity-50"
            aria-label="Add to cart"
          >
            <ShoppingCart className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">Add</span>
          </button>
          <button
            onClick={(e) => onBuyNow(e, product)}
            disabled={product.stock === 0 || isAdding}
            className="flex items-center justify-center gap-1 rounded-lg bg-gradient-to-r from-orange-500 to-red-500 px-2 py-2 text-xs font-bold text-white hover:from-orange-600 hover:to-red-600 transition-all disabled:opacity-50 shadow-sm"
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

// ============================================================
// Loading Skeleton
// ============================================================
const LoadingSkeleton = () => (
  <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-3 sm:gap-4">
    {[...Array(8)].map((_, i) => (
      <div key={i} className="bg-white rounded-2xl overflow-hidden border border-slate-200">
        <div className="aspect-[4/3] bg-slate-100 animate-pulse" />
        <div className="p-4 space-y-2">
          <div className="h-3 w-16 bg-slate-200 rounded animate-pulse" />
          <div className="h-4 w-full bg-slate-200 rounded animate-pulse" />
          <div className="h-4 w-3/4 bg-slate-200 rounded animate-pulse" />
          <div className="h-6 w-24 bg-slate-200 rounded animate-pulse mt-2" />
          <div className="grid grid-cols-2 gap-2 mt-3">
            <div className="h-8 bg-slate-200 rounded-lg animate-pulse" />
            <div className="h-8 bg-slate-200 rounded-lg animate-pulse" />
          </div>
        </div>
      </div>
    ))}
  </div>
);

// ============================================================
// Empty State
// ============================================================
const EmptyState = ({ onClear }) => (
  <div className="text-center py-20 bg-white rounded-2xl border border-slate-200">
    <div className="inline-flex items-center justify-center w-20 h-20 rounded-full bg-slate-100 mb-4">
      <Package className="h-10 w-10 text-slate-400" />
    </div>
    <h3 className="text-xl font-bold text-slate-900 mb-2">No products found</h3>
    <p className="text-sm text-slate-500 mb-6 max-w-md mx-auto">
      We couldn't find any products matching your filters. Try adjusting your search or clear all filters.
    </p>
    <button onClick={onClear} className="btn-primary">
      Clear All Filters
    </button>
  </div>
);

// ============================================================
// Pagination
// ============================================================
const Pagination = ({ page, pages, onPageChange }) => {
  const getPageNumbers = () => {
    const numbers = [];
    const maxVisible = 5;
    
    if (pages <= maxVisible) {
      for (let i = 1; i <= pages; i++) numbers.push(i);
    } else {
      numbers.push(1);
      if (page > 3) numbers.push('...');
      
      const start = Math.max(2, page - 1);
      const end = Math.min(pages - 1, page + 1);
      for (let i = start; i <= end; i++) numbers.push(i);
      
      if (page < pages - 2) numbers.push('...');
      numbers.push(pages);
    }
    return numbers;
  };

  return (
    <div className="mt-10 flex items-center justify-center gap-1.5 flex-wrap">
      <button
        disabled={page === 1}
        onClick={() => onPageChange(page - 1)}
        className="p-2 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed transition"
        aria-label="Previous page"
      >
        <ChevronLeft className="h-4 w-4" />
      </button>

      {getPageNumbers().map((num, idx) => (
        num === '...' ? (
          <span key={`dots-${idx}`} className="px-2 text-slate-400">...</span>
        ) : (
          <button
            key={num}
            onClick={() => onPageChange(num)}
            className={`min-w-[40px] h-10 rounded-lg text-sm font-semibold transition ${
              page === num
                ? 'bg-brand-600 text-white shadow-md'
                : 'bg-white border border-slate-200 text-slate-700 hover:bg-slate-50'
            }`}
          >
            {num}
          </button>
        )
      ))}

      <button
        disabled={page === pages}
        onClick={() => onPageChange(page + 1)}
        className="p-2 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed transition"
        aria-label="Next page"
      >
        <ChevronRight className="h-4 w-4" />
      </button>
    </div>
  );
};

export default Products;