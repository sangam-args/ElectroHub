import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { 
  Heart, ShoppingCart, Trash2, Zap, Package, ArrowRight, 
  Loader2, ShoppingBag, ArrowLeft 
} from 'lucide-react';
import { useWishlist } from '../context/WishlistContext.jsx';
import { useCart } from '../context/CartContext.jsx';
import { useAuth } from '../context/AuthContext.jsx';

const Wishlist = () => {
  const { wishlist, toggleWishlist } = useWishlist();
  const { addToCart } = useCart();
  const { isAuthenticated } = useAuth();
  const navigate = useNavigate();
  
  const [addingId, setAddingId] = useState(null);
  const { products } = wishlist;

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

  // ================ EMPTY STATE ================
  if (!products || products.length === 0) {
    return (
      <div className="min-h-[calc(100vh-200px)] bg-slate-50 flex items-center justify-center px-4 py-16">
        <div className="bg-white rounded-3xl shadow-sm border border-slate-200 p-8 sm:p-12 text-center max-w-md w-full">
          <div className="inline-flex items-center justify-center w-24 h-24 rounded-full bg-red-50 mb-6">
            <Heart className="h-12 w-12 text-red-400" />
          </div>
          <h1 className="text-2xl font-bold text-slate-900 mb-2">Your Wishlist is Empty</h1>
          <p className="text-slate-600 mb-6 leading-relaxed">
            Looks like you haven't saved any items yet. Explore our collection and tap the heart icon to save your favorites.
          </p>
          <Link to="/products" className="btn-primary w-full py-3 flex items-center justify-center gap-2">
            <ShoppingBag className="h-5 w-5" /> Explore Products
          </Link>
        </div>
      </div>
    );
  }

  // ================ WISHLIST WITH ITEMS ================
  return (
    <div className="min-h-screen bg-slate-50">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-6 sm:py-8">
        
        {/* HEADER */}
        <div className="mb-6 sm:mb-8">
          <nav className="text-xs text-slate-500 mb-1">
            <Link to="/" className="hover:text-brand-600">Home</Link>
            <span className="mx-1.5">/</span>
            <span className="text-slate-800 font-medium">Wishlist</span>
          </nav>
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight flex items-center gap-2">
                My Wishlist
                <span className="text-base sm:text-lg font-bold text-red-500 bg-red-50 px-2.5 py-1 rounded-full">
                  {products.length} {products.length === 1 ? 'item' : 'items'}
                </span>
              </h1>
              <p className="text-sm text-slate-500 mt-1">
                Items you've saved for later
              </p>
            </div>
            <Link 
              to="/products" 
              className="hidden sm:flex items-center gap-1 text-sm font-semibold text-brand-600 hover:underline"
            >
              <ArrowLeft className="h-4 w-4" /> Continue Shopping
            </Link>
          </div>
        </div>

        {/* PRODUCT GRID */}
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-4">
          {products.map((product) => {
            const price = product.pricingSlabs?.[0]?.pricePerUnit || 0;
            const isOutOfStock = product.stock === 0;

            return (
              <div
                key={product._id}
                className="group relative flex flex-col bg-white rounded-2xl overflow-hidden border border-slate-200 hover:shadow-xl hover:-translate-y-1 transition-all duration-300"
              >
                {/* IMAGE CONTAINER */}
                <div className="relative aspect-[4/3] bg-gradient-to-br from-slate-50 to-slate-100 p-6 flex items-center justify-center overflow-hidden">
                  <Link to={`/products/${product.slug}`} className="h-full w-full flex items-center justify-center">
                    <img
                      src={product.images?.[0]}
                      alt={product.name}
                      className="h-full w-full object-contain group-hover:scale-110 transition-transform duration-500"
                      loading="lazy"
                    />
                  </Link>

                  {/* Out of Stock Overlay */}
                  {isOutOfStock && (
                    <div className="absolute inset-0 bg-black/40 flex items-center justify-center pointer-events-none">
                      <span className="bg-white text-slate-900 px-3 py-1 rounded-full text-xs font-bold">Out of Stock</span>
                    </div>
                  )}

                  {/* Remove from Wishlist Button */}
                  <button
                    onClick={() => toggleWishlist(product._id)}
                    className="absolute top-2 right-2 h-8 w-8 rounded-full bg-white/90 backdrop-blur-sm shadow-sm flex items-center justify-center hover:bg-red-50 hover:scale-110 transition-all z-10"
                    title="Remove from Wishlist"
                  >
                    <Trash2 className="h-4 w-4 text-red-500" />
                  </button>
                </div>

                {/* CONTENT */}
                <div className="flex flex-col flex-1 p-3 sm:p-4">
                  <p className="text-[10px] sm:text-xs font-bold text-brand-600 uppercase tracking-wide truncate">
                    {product.brand?.name || 'Brand'}
                  </p>

                  <Link to={`/products/${product.slug}`} className="mt-1">
                    <h3 className="text-sm font-medium text-slate-900 line-clamp-2 h-10 hover:text-brand-700 transition-colors">
                      {product.name}
                    </h3>
                  </Link>

                  <div className="mt-2 flex items-baseline gap-2 flex-wrap">
                    <p className="text-base sm:text-lg font-extrabold text-slate-900">
                      ₹{price.toLocaleString()}
                    </p>
                    {product.unitType && product.unitType !== 'Piece' && (
                      <span className="text-[10px] text-slate-500 font-semibold">/ {product.unitType}</span>
                    )}
                  </div>

                  {/* ACTIONS */}
                  <div className="mt-3 grid grid-cols-2 gap-1.5 sm:gap-2">
                    <button
                      onClick={(e) => handleAddToCart(e, product)}
                      disabled={isOutOfStock || addingId === product._id}
                      className="flex items-center justify-center gap-1 rounded-lg border-2 border-brand-600 bg-white px-2 py-2 text-xs font-bold text-brand-600 hover:bg-brand-600 hover:text-white transition-all disabled:opacity-50 disabled:cursor-not-allowed"
                      title="Add to Cart"
                    >
                      {addingId === product._id ? (
                        <Loader2 className="h-3.5 w-3.5 animate-spin" />
                      ) : (
                        <ShoppingCart className="h-3.5 w-3.5" />
                      )}
                      <span className="hidden sm:inline">Add</span>
                    </button>
                    <button
                      onClick={(e) => handleBuyNow(e, product)}
                      disabled={isOutOfStock || addingId === product._id}
                      className="flex items-center justify-center gap-1 rounded-lg bg-gradient-to-r from-orange-500 to-red-500 px-2 py-2 text-xs font-bold text-white hover:from-orange-600 hover:to-red-600 transition-all disabled:opacity-50 disabled:cursor-not-allowed shadow-sm"
                      title="Buy Now"
                    >
                      <Zap className="h-3.5 w-3.5" />
                      <span>Buy Now</span>
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {/* Continue Shopping (Mobile) */}
        <Link
          to="/products"
          className="sm:hidden mt-6 flex items-center justify-center gap-2 py-3 text-sm font-semibold text-brand-600 hover:bg-brand-50 rounded-lg transition"
        >
          <ArrowLeft className="h-4 w-4" /> Continue Shopping
        </Link>
      </div>
    </div>
  );
};

export default Wishlist;