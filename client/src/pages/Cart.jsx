import { Link, useNavigate } from 'react-router-dom';
import { 
  Trash2, ArrowRight, ShieldCheck, Loader2, ShoppingBag, 
  Plus, Minus, Zap, Truck, RotateCcw, Package, Tag, ArrowLeft
} from 'lucide-react';
import { useCart } from '../context/CartContext.jsx';
import { useAuth } from '../context/AuthContext.jsx';

const Cart = () => {
  const { cart, loading, updateQuantity, removeFromCart, getCartTotals } = useCart();
  const { isAuthenticated } = useAuth();
  const navigate = useNavigate();

  const { subtotal, savings, itemCount } = getCartTotals();

  // Shipping Logic (Free above 5000)
  const shipping = subtotal > 5000 || subtotal === 0 ? 0 : 150;
  const finalTotal = subtotal + shipping;
  const freeShippingThreshold = 5000;
  const amountForFreeShipping = Math.max(0, freeShippingThreshold - subtotal);

  // ================ AUTH GUARD ================
  if (!isAuthenticated) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center px-4 py-16">
        <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-8 sm:p-12 text-center max-w-md w-full">
          <div className="inline-flex items-center justify-center w-20 h-20 rounded-full bg-brand-50 mb-5">
            <ShoppingBag className="h-10 w-10 text-brand-600" />
          </div>
          <h1 className="text-2xl font-bold text-slate-900 mb-2">Your Cart is Waiting</h1>
          <p className="text-slate-600 mb-6">Please log in to view your cart and continue shopping.</p>
          <Link to="/login" className="btn-primary w-full py-3">
            Log In to Continue
          </Link>
          <Link 
            to="/products" 
            className="mt-3 inline-flex items-center gap-1 text-sm font-semibold text-slate-600 hover:text-brand-600 transition"
          >
            Or continue browsing <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </div>
    );
  }

  // ================ LOADING SKELETON ================
  if (loading) {
    return (
      <div className="min-h-screen bg-slate-50">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-8">
          <div className="h-8 bg-slate-200 rounded w-48 mb-8 animate-pulse" />
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            <div className="lg:col-span-2 space-y-4">
              {[1, 2, 3].map(i => (
                <div key={i} className="bg-white rounded-2xl border border-slate-200 p-4 flex gap-4">
                  <div className="h-24 w-24 rounded-xl bg-slate-200 animate-pulse flex-shrink-0" />
                  <div className="flex-1 space-y-2">
                    <div className="h-4 bg-slate-200 rounded w-24 animate-pulse" />
                    <div className="h-5 bg-slate-200 rounded w-3/4 animate-pulse" />
                    <div className="h-4 bg-slate-200 rounded w-32 animate-pulse" />
                  </div>
                </div>
              ))}
            </div>
            <div className="h-80 bg-white rounded-2xl border border-slate-200 animate-pulse" />
          </div>
        </div>
      </div>
    );
  }

  // ================ EMPTY CART ================
  if (!cart || cart.items.length === 0) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center px-4 py-16">
        <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-8 sm:p-12 text-center max-w-md w-full">
          <div className="inline-flex items-center justify-center w-24 h-24 rounded-full bg-slate-100 mb-5">
            <ShoppingBag className="h-12 w-12 text-slate-400" />
          </div>
          <h1 className="text-2xl font-bold text-slate-900 mb-2">Your Cart is Empty</h1>
          <p className="text-slate-600 mb-6">
            Looks like you haven't added anything yet. Start exploring our amazing products!
          </p>
          <Link to="/products" className="btn-primary w-full py-3 flex items-center justify-center gap-2">
            <Package className="h-5 w-5" /> Start Shopping
          </Link>
        </div>
      </div>
    );
  }

  // ================ CART WITH ITEMS ================
  return (
    <div className="min-h-screen bg-slate-50">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-6 sm:py-8">
        
        {/* HEADER */}
        <div className="flex items-center justify-between mb-6 sm:mb-8">
          <div>
            <nav className="text-xs text-slate-500 mb-1">
              <Link to="/" className="hover:text-brand-600">Home</Link>
              <span className="mx-1.5">/</span>
              <span className="text-slate-800 font-medium">Cart</span>
            </nav>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
              Shopping Cart
            </h1>
            <p className="text-sm text-slate-500 mt-1">
              {itemCount} {itemCount === 1 ? 'item' : 'items'} in your cart
            </p>
          </div>
          <Link 
            to="/products" 
            className="hidden sm:flex items-center gap-1 text-sm font-semibold text-brand-600 hover:underline"
          >
            <ArrowLeft className="h-4 w-4" /> Continue Shopping
          </Link>
        </div>

        {/* FREE SHIPPING PROGRESS BAR */}
        {subtotal > 0 && subtotal < freeShippingThreshold && (
          <div className="mb-6 bg-gradient-to-r from-brand-50 to-amber-50 border border-brand-100 rounded-xl p-4">
            <div className="flex items-center gap-2 mb-2">
              <Truck className="h-5 w-5 text-brand-600 flex-shrink-0" />
              <p className="text-sm font-semibold text-slate-900">
                Add <span className="text-brand-700">₹{amountForFreeShipping.toLocaleString()}</span> more for FREE delivery!
              </p>
            </div>
            <div className="h-2 bg-white rounded-full overflow-hidden">
              <div
                className="h-full bg-gradient-to-r from-brand-500 to-brand-600 rounded-full transition-all duration-500"
                style={{ width: `${Math.min(100, (subtotal / freeShippingThreshold) * 100)}%` }}
              />
            </div>
          </div>
        )}

        {subtotal >= freeShippingThreshold && (
          <div className="mb-6 bg-green-50 border border-green-200 rounded-xl p-4 flex items-center gap-2">
            <Truck className="h-5 w-5 text-green-600" />
            <p className="text-sm font-semibold text-green-800">
              🎉 You've unlocked FREE delivery!
            </p>
          </div>
        )}

        <div className="flex flex-col lg:flex-row gap-6 lg:gap-8">
          
          {/* ============================================================
              CART ITEMS LIST
              ============================================================ */}
          <div className="flex-1 min-w-0 space-y-3 sm:space-y-4">
            {cart.items.map((item) => {
              const slabs = item.product.pricingSlabs || [];
              const slab = slabs.find(s => item.quantity >= s.minQty && (s.maxQty === null || item.quantity <= s.maxQty)) || slabs[0];
              const unitPrice = slab ? slab.pricePerUnit : 0;
              const itemTotal = unitPrice * item.quantity;
              const retailPrice = slabs[0]?.pricePerUnit || 0;
              const itemSavings = (retailPrice - unitPrice) * item.quantity;

              return (
                <div
                  key={item.product._id}
                  className="group bg-white rounded-2xl border border-slate-200 p-3 sm:p-4 hover:shadow-md transition-all"
                >
                  <div className="flex gap-3 sm:gap-4">
                    {/* Image */}
                    <Link
                      to={`/products/${item.product.slug}`}
                      className="flex-shrink-0 w-24 h-24 sm:w-32 sm:h-32 rounded-xl bg-gradient-to-br from-slate-50 to-slate-100 p-2 flex items-center justify-center overflow-hidden"
                    >
                      <img
                        src={item.product.images[0]}
                        alt={item.product.name}
                        className="h-full w-full object-contain group-hover:scale-105 transition-transform duration-300"
                      />
                    </Link>

                    {/* Details */}
                    <div className="flex-1 min-w-0 flex flex-col justify-between">
                      <div>
                        <p className="text-[10px] sm:text-xs font-bold text-brand-600 uppercase tracking-wide">
                          {item.product.brand?.name || 'Brand'}
                        </p>
                        <Link
                          to={`/products/${item.product.slug}`}
                          className="font-semibold text-slate-900 hover:text-brand-600 line-clamp-2 text-sm sm:text-base mt-0.5 block"
                        >
                          {item.product.name}
                        </Link>
                        <p className="text-xs text-slate-500 mt-1">SKU: {item.product.sku}</p>
                      </div>

                      {/* Price */}
                      <div className="mt-2 flex flex-wrap items-baseline gap-2">
                        <p className="text-base sm:text-lg font-extrabold text-slate-900">
                          ₹{unitPrice.toLocaleString()}
                        </p>
                        <span className="text-xs text-slate-500">/ unit</span>
                        {itemSavings > 0 && (
                          <span className="text-[10px] sm:text-xs font-bold text-green-700 bg-green-100 px-2 py-0.5 rounded-full">
                            Save ₹{itemSavings.toLocaleString()}
                          </span>
                        )}
                      </div>
                    </div>

                    {/* Delete (mobile top-right) */}
                    <button
                      onClick={() => removeFromCart(item.product._id)}
                      className="sm:hidden p-1.5 text-red-500 hover:bg-red-50 rounded-lg self-start"
                      aria-label="Remove item"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>

                  {/* Bottom row: Quantity + Total + Actions */}
                  <div className="flex items-center justify-between gap-3 mt-3 pt-3 border-t border-slate-100">
                    {/* Quantity Controls */}
                    <div className="flex items-center border-2 border-slate-200 rounded-lg overflow-hidden bg-white">
                      <button
                        onClick={() => updateQuantity(item.product._id, item.quantity - 1)}
                        disabled={item.quantity <= item.product.minOrderQuantity}
                        className="h-8 w-8 sm:h-9 sm:w-9 flex items-center justify-center hover:bg-slate-100 disabled:opacity-40 disabled:cursor-not-allowed transition"
                        aria-label="Decrease quantity"
                      >
                        <Minus className="h-3.5 w-3.5" />
                      </button>
                      <span className="w-10 sm:w-12 text-center text-sm font-bold text-slate-900">
                        {item.quantity}
                      </span>
                      <button
                        onClick={() => updateQuantity(item.product._id, item.quantity + 1)}
                        disabled={item.quantity >= item.product.stock}
                        className="h-8 w-8 sm:h-9 sm:w-9 flex items-center justify-center hover:bg-slate-100 disabled:opacity-40 disabled:cursor-not-allowed transition"
                        aria-label="Increase quantity"
                      >
                        <Plus className="h-3.5 w-3.5" />
                      </button>
                    </div>

                    {/* Item Total */}
                    <div className="text-right">
                      <p className="text-xs text-slate-500">Item Total</p>
                      <p className="text-base sm:text-lg font-extrabold text-slate-900">
                        ₹{itemTotal.toLocaleString()}
                      </p>
                    </div>

                    {/* Buy Now + Delete */}
                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => {
                          navigate('/checkout');
                        }}
                        className="hidden sm:flex items-center gap-1 rounded-lg bg-gradient-to-r from-orange-500 to-red-500 px-3 py-2 text-xs font-bold text-white hover:from-orange-600 hover:to-red-600 transition shadow-sm"
                      >
                        <Zap className="h-3.5 w-3.5" /> Buy Now
                      </button>
                      <button
                        onClick={() => removeFromCart(item.product._id)}
                        className="hidden sm:flex p-2 text-red-500 hover:bg-red-50 rounded-lg transition"
                        aria-label="Remove item"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}

            {/* Continue Shopping (mobile) */}
            <Link
              to="/products"
              className="sm:hidden flex items-center justify-center gap-2 py-3 text-sm font-semibold text-brand-600 hover:bg-brand-50 rounded-lg transition"
            >
              <ArrowLeft className="h-4 w-4" /> Continue Shopping
            </Link>
          </div>

          {/* ============================================================
              ORDER SUMMARY (STICKY)
              ============================================================ */}
          <div className="w-full lg:w-96 flex-shrink-0">
            <div className="lg:sticky lg:top-24 space-y-4">
              
              {/* Summary Card */}
              <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
                <div className="p-5 border-b border-slate-200 bg-gradient-to-r from-slate-50 to-white">
                  <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2">
                    <ShoppingBag className="h-5 w-5 text-brand-600" />
                    Order Summary
                  </h2>
                </div>

                <div className="p-5 space-y-3">
                  <div className="flex justify-between text-sm">
                    <span className="text-slate-600">Subtotal ({itemCount} items)</span>
                    <span className="font-semibold text-slate-900">₹{subtotal.toLocaleString()}</span>
                  </div>

                  {savings > 0 && (
                    <div className="flex justify-between text-sm text-green-600">
                      <span className="flex items-center gap-1">
                        <Tag className="h-3.5 w-3.5" /> Wholesale Savings
                      </span>
                      <span className="font-semibold">-₹{savings.toLocaleString()}</span>
                    </div>
                  )}

                  <div className="flex justify-between text-sm">
                    <span className="text-slate-600">Delivery</span>
                    <span className="font-semibold">
                      {shipping === 0 ? (
                        <span className="text-green-600">FREE</span>
                      ) : (
                        `₹${shipping}`
                      )}
                    </span>
                  </div>

                  <div className="border-t border-slate-200 pt-3 mt-3">
                    <div className="flex justify-between items-center">
                      <span className="font-bold text-slate-900 text-base">Total</span>
                      <span className="text-2xl font-extrabold text-brand-700">
                        ₹{finalTotal.toLocaleString()}
                      </span>
                    </div>
                    <p className="text-xs text-slate-500 mt-1">Inclusive of all taxes</p>
                  </div>
                </div>

                <div className="p-5 bg-slate-50 border-t border-slate-100 space-y-3">
                  <button
                    onClick={() => navigate('/checkout')}
                    className="btn-primary w-full py-3.5 text-base flex items-center justify-center gap-2"
                  >
                    Proceed to Checkout <ArrowRight className="h-5 w-5" />
                  </button>

                  <div className="flex items-center justify-center gap-1 text-xs text-slate-500">
                    <ShieldCheck className="h-4 w-4 text-green-600" />
                    100% Secure & Encrypted Checkout
                  </div>
                </div>
              </div>

              {/* Trust Badges */}
              <div className="bg-white rounded-2xl border border-slate-200 p-4">
                <div className="grid grid-cols-3 gap-3 text-center">
                  <div className="flex flex-col items-center gap-1">
                    <Truck className="h-5 w-5 text-brand-600" />
                    <p className="text-[10px] font-semibold text-slate-700">Fast Delivery</p>
                  </div>
                  <div className="flex flex-col items-center gap-1">
                    <RotateCcw className="h-5 w-5 text-brand-600" />
                    <p className="text-[10px] font-semibold text-slate-700">7-Day Return</p>
                  </div>
                  <div className="flex flex-col items-center gap-1">
                    <ShieldCheck className="h-5 w-5 text-brand-600" />
                    <p className="text-[10px] font-semibold text-slate-700">100% Secure</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Cart;