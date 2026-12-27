import { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useCart } from '../context/CartContext.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import api from '../api/axios.js';
import {
  ShieldCheck, Loader2, ArrowLeft, MapPin, Tag, XCircle,
  CheckCircle2, Truck, RotateCcw, Package, CreditCard, Banknote,
  ShoppingBag, Lock, Sparkles, Home, Wallet
} from 'lucide-react';

const PAYMENT_OPTIONS = [
  {
    value: 'COD',
    label: 'Cash on Delivery',
    desc: 'Pay when your order arrives',
    icon: Banknote,
    badge: null,
    selectedBorder: 'border-brand-500',
    selectedBg: 'bg-brand-50',
    iconBg: 'bg-brand-600',
  },
  {
    value: 'ESEWA',
    label: 'eSewa',
    desc: 'Pay via eSewa digital wallet',
    icon: Wallet,
    badge: '🇳🇵 Nepal',
    selectedBorder: 'border-green-500',
    selectedBg: 'bg-green-50',
    iconBg: 'bg-green-600',
  },
  {
    value: 'KHALTI',
    label: 'Khalti',
    desc: 'Pay via Khalti digital wallet',
    icon: CreditCard,
    badge: '🇳🇵 Nepal',
    selectedBorder: 'border-purple-500',
    selectedBg: 'bg-purple-50',
    iconBg: 'bg-purple-600',
  },
];

const Checkout = () => {
  const { cart, getCartTotals, refreshCart } = useCart();
  const { user } = useAuth();
  const { subtotal, itemCount } = getCartTotals();
  const navigate = useNavigate();

  const [loading, setLoading] = useState(false);
  const [isRedirecting, setIsRedirecting] = useState(false); // NEW: Redirect state
  const [error, setError] = useState('');

  const [location, setLocation] = useState({ lat: null, lng: null });
  const [locLoading, setLocLoading] = useState(false);
  const [locError, setLocError] = useState('');

  const [settings, setSettings] = useState(null);
  const [deliveryCharge, setDeliveryCharge] = useState(0);

  const [couponCode, setCouponCode] = useState('');
  const [appliedCoupon, setAppliedCoupon] = useState(null);
  const [couponLoading, setCouponLoading] = useState(false);
  const [couponError, setCouponError] = useState('');

  const [selectedAddressId, setSelectedAddressId] = useState(null);
  const [formData, setFormData] = useState({
    fullName: '', phone: '', line1: '', line2: '', city: '', state: '', pincode: '', paymentMethod: 'COD',
  });

  useEffect(() => {
    if (user?.addresses && user.addresses.length > 0) {
      const defaultAddr = user.addresses.find(a => a.isDefault) || user.addresses[0];
      handleSelectSavedAddress(defaultAddr);
    }
  }, [user]);

  const handleSelectSavedAddress = (addr) => {
    setSelectedAddressId(addr._id);
    setFormData(prev => ({
      ...prev,
      fullName: addr.fullName, phone: addr.phone, line1: addr.line1,
      line2: addr.line2 || '', city: addr.city, state: addr.state, pincode: addr.pincode
    }));
  };

  useEffect(() => {
    api.get('/settings').then(res => setSettings(res.data.data.settings)).catch(console.error);
  }, []);

  useEffect(() => {
    if (!settings) return;
    if (!location.lat || !location.lng) {
      setDeliveryCharge(subtotal > 5000 ? 0 : 150);
      return;
    }
    const R = 6371;
    const dLat = (location.lat - settings.storeLat) * (Math.PI / 180);
    const dLng = (location.lng - settings.storeLng) * (Math.PI / 180);
    const a = Math.sin(dLat/2)**2 + Math.cos(settings.storeLat*(Math.PI/180)) * Math.cos(location.lat*(Math.PI/180)) * Math.sin(dLng/2)**2;
    const distance = R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));
    const isWholesale = subtotal >= settings.wholesaleFreeDeliveryThreshold;

    if (distance > settings.maxFreeDistanceKm && !isWholesale) {
      const extraDist = distance - settings.maxFreeDistanceKm;
      setDeliveryCharge(Math.ceil(extraDist * settings.deliveryChargePerKm));
    } else {
      setDeliveryCharge(0);
    }
  }, [location, settings, subtotal]);

  const discount = appliedCoupon ? appliedCoupon.discountAmount : 0;
  const totalPrice = subtotal - discount + deliveryCharge;

  const handleApplyCoupon = async () => {
    if (!couponCode.trim()) return;
    setCouponLoading(true); setCouponError('');
    try {
      const { data } = await api.post('/coupons/validate', { code: couponCode, cartTotal: subtotal });
      setAppliedCoupon(data.data);
    } catch (err) {
      setCouponError(err.response?.data?.message || 'Invalid coupon');
      setAppliedCoupon(null);
    } finally { setCouponLoading(false); }
  };

  const removeCoupon = () => { setAppliedCoupon(null); setCouponCode(''); setCouponError(''); };

  const handleGetLocation = () => {
    setLocLoading(true); setLocError('');
    if (!navigator.geolocation) {
      setLocError('Geolocation not supported by your browser');
      setLocLoading(false);
      return;
    }
    navigator.geolocation.getCurrentPosition(
      (pos) => { setLocation({ lat: pos.coords.latitude, lng: pos.coords.longitude }); setLocLoading(false); },
      () => { setLocError('Allow location access for accurate delivery charges.'); setLocLoading(false); }
    );
  };

  const handleChange = (e) => setFormData({ ...formData, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      // 1. Create order
      const payload = {
        shippingAddress: {
          fullName: formData.fullName, phone: formData.phone, line1: formData.line1,
          line2: formData.line2, city: formData.city, state: formData.state, pincode: formData.pincode,
        },
        paymentMethod: formData.paymentMethod,
        userLat: location.lat, userLng: location.lng,
        couponCode: appliedCoupon ? appliedCoupon.code : null,
      };
      
      const { data } = await api.post('/orders', payload);
      const order = data.data.order;

      // 2. COD Flow
      if (formData.paymentMethod === 'COD') {
        await refreshCart();
        navigate(`/order-success/${order._id}`);
        return;
      }

      // 3. Online Payment Flow
      // IMPORTANT: Set redirecting state BEFORE clearing cart
      setIsRedirecting(true); 
      await refreshCart(); 

      const gateway = formData.paymentMethod === 'ESEWA' ? 'esewa' : 'khalti';
      const { data: paymentData } = await api.post('/payments/initiate', {
        orderId: order._id,
        gateway,
      });

      // 4. Redirect to Gateway
      if (gateway === 'esewa') {
        const { url, fields } = paymentData.data;
        const form = document.createElement('form');
        form.method = 'POST';
        form.action = url;
        
        Object.keys(fields).forEach((key) => {
          const input = document.createElement('input');
          input.type = 'hidden';
          input.name = key;
          input.value = fields[key];
          form.appendChild(input);
        });
        
        document.body.appendChild(form);
        form.submit();
        return;
      } else if (gateway === 'khalti') {
        const redirectUrl = paymentData.data.payment_url || paymentData.data.url;
        if (redirectUrl) {
          window.location.href = redirectUrl;
          return;
        }
      }

      throw new Error('Payment gateway URL not received. Please try again.');
    } catch (err) {
      setError(err.response?.data?.message || err.message || 'Failed to place order');
      setLoading(false);
      setIsRedirecting(false); // Reset on error
    }
  };

  // ================ REDIRECTING TO GATEWAY ================
  if (isRedirecting) {
    return (
      <div className="min-h-screen bg-slate-50 flex flex-col items-center justify-center px-4 py-16 text-center">
        <div className="bg-white p-8 rounded-3xl shadow-sm border border-slate-200 max-w-md w-full">
          <Loader2 className="h-12 w-12 animate-spin text-brand-600 mx-auto mb-4" />
          <h2 className="text-xl font-bold text-slate-900 mb-2">Connecting to Gateway...</h2>
          <p className="text-sm text-slate-600 leading-relaxed">
            Please wait while we securely redirect you to <strong>{formData.paymentMethod === 'ESEWA' ? 'eSewa' : 'Khalti'}</strong>. Do not close this window.
          </p>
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
          <p className="text-slate-600 mb-6">Add some products to your cart to proceed with checkout.</p>
          <Link to="/products" className="btn-primary w-full py-3 flex items-center justify-center gap-2">
            <Package className="h-5 w-5" /> Start Shopping
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-6 sm:py-8">
        
        {/* HEADER */}
        <div className="mb-6 sm:mb-8">
          <Link to="/cart" className="inline-flex items-center gap-1.5 text-sm font-semibold text-slate-600 hover:text-brand-600 mb-3 transition">
            <ArrowLeft className="h-4 w-4" /> Back to Cart
          </Link>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">Checkout</h1>
          <p className="text-sm text-slate-500 mt-1">Complete your purchase in just a few steps</p>
        </div>

        <form onSubmit={handleSubmit}>
          <div className="flex flex-col lg:flex-row gap-6 lg:gap-8">
            
            {/* LEFT SECTION */}
            <div className="flex-1 min-w-0 space-y-6">
              
              {/* Delivery Location */}
              <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden">
                <div className="p-4 sm:p-5 border-b border-slate-100 bg-gradient-to-r from-brand-50 to-white flex items-center gap-3">
                  <div className="bg-brand-600 p-2.5 rounded-xl text-white flex-shrink-0">
                    <MapPin className="h-5 w-5" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <h2 className="font-bold text-slate-900 text-sm sm:text-base">Delivery Location</h2>
                    <p className="text-xs text-slate-500 mt-0.5">
                      {location.lat ? '✓ Location detected — accurate charges applied' : 'Enable location for accurate delivery charges'}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={handleGetLocation}
                    disabled={locLoading}
                    className={`flex-shrink-0 px-3 sm:px-4 py-2 rounded-lg text-xs sm:text-sm font-bold transition ${
                      location.lat
                        ? 'bg-green-100 text-green-700 hover:bg-green-200'
                        : 'bg-brand-600 text-white hover:bg-brand-700'
                    }`}
                  >
                    {locLoading ? <Loader2 className="h-4 w-4 animate-spin" /> : location.lat ? '✓ Detected' : 'Detect Location'}
                  </button>
                </div>
                {locError && <div className="p-3 bg-red-50 text-red-600 text-xs border-t border-red-100">{locError}</div>}
              </div>

              {/* Saved Addresses */}
              {user?.addresses && user.addresses.length > 0 && (
                <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden">
                  <div className="p-4 sm:p-5 border-b border-slate-100">
                    <h2 className="font-bold text-slate-900 flex items-center gap-2 text-sm sm:text-base">
                      <Home className="h-5 w-5 text-brand-600" /> Saved Addresses
                    </h2>
                    <p className="text-xs text-slate-500 mt-0.5">Click to use a saved address</p>
                  </div>
                  <div className="p-4 sm:p-5 grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {user.addresses.map(addr => (
                      <button
                        type="button"
                        key={addr._id}
                        onClick={() => handleSelectSavedAddress(addr)}
                        className={`text-left p-3 sm:p-4 rounded-xl border-2 transition-all ${
                          selectedAddressId === addr._id
                            ? 'border-brand-500 bg-brand-50 shadow-sm'
                            : 'border-slate-200 hover:border-brand-300 hover:bg-slate-50'
                        }`}
                      >
                        <div className="flex items-start gap-2.5">
                          <div className={`flex-shrink-0 h-5 w-5 rounded-full border-2 flex items-center justify-center mt-0.5 ${
                            selectedAddressId === addr._id ? 'border-brand-600 bg-brand-600' : 'border-slate-300'
                          }`}>
                            {selectedAddressId === addr._id && <CheckCircle2 className="h-3 w-3 text-white" />}
                          </div>
                          <div className="flex-1 min-w-0">
                            <p className="font-bold text-slate-900 text-sm truncate">{addr.fullName}</p>
                            <p className="text-xs text-slate-500 mt-0.5 line-clamp-2 leading-relaxed">
                              {addr.line1}, {addr.city}, {addr.state} - {addr.pincode}
                            </p>
                            <p className="text-xs text-slate-400 mt-1">📞 {addr.phone}</p>
                          </div>
                        </div>
                      </button>
                    ))}
                  </div>
                  <div className="px-4 sm:px-5 pb-4 text-xs text-slate-500">💡 Or fill a new address below</div>
                </div>
              )}

              {/* Shipping Address Form */}
              <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden">
                <div className="p-4 sm:p-5 border-b border-slate-100">
                  <h2 className="font-bold text-slate-900 flex items-center gap-2 text-sm sm:text-base">
                    <Truck className="h-5 w-5 text-brand-600" /> Shipping Address
                  </h2>
                  <p className="text-xs text-slate-500 mt-0.5">Where should we deliver your order?</p>
                </div>
                <div className="p-4 sm:p-5 grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4">
                  <div>
                    <label className="label">Full Name *</label>
                    <input required name="fullName" value={formData.fullName} onChange={handleChange} className="input" placeholder="John Doe" />
                  </div>
                  <div>
                    <label className="label">Phone Number *</label>
                    <input required name="phone" value={formData.phone} onChange={handleChange} className="input" placeholder="98XXXXXXXX" inputMode="numeric" />
                  </div>
                  <div className="sm:col-span-2">
                    <label className="label">Address Line 1 *</label>
                    <input required name="line1" value={formData.line1} onChange={handleChange} className="input" placeholder="House no., Street" />
                  </div>
                  <div className="sm:col-span-2">
                    <label className="label">Address Line 2 (Optional)</label>
                    <input name="line2" value={formData.line2} onChange={handleChange} className="input" placeholder="Landmark, Area" />
                  </div>
                  <div>
                    <label className="label">City *</label>
                    <input required name="city" value={formData.city} onChange={handleChange} className="input" placeholder="Kathmandu" />
                  </div>
                  <div>
                    <label className="label">State *</label>
                    <input required name="state" value={formData.state} onChange={handleChange} className="input" placeholder="Bagmati" />
                  </div>
                  <div>
                    <label className="label">Pincode *</label>
                    <input required name="pincode" value={formData.pincode} onChange={handleChange} className="input" placeholder="44600" inputMode="numeric" />
                  </div>
                </div>
              </div>

              {/* Payment Method */}
              <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden">
                <div className="p-4 sm:p-5 border-b border-slate-100">
                  <h2 className="font-bold text-slate-900 flex items-center gap-2 text-sm sm:text-base">
                    <Wallet className="h-5 w-5 text-brand-600" /> Payment Method
                  </h2>
                  <p className="text-xs text-slate-500 mt-0.5">Choose how you'd like to pay</p>
                </div>
                <div className="p-4 sm:p-5 space-y-2.5">
                  {PAYMENT_OPTIONS.map(option => {
                    const Icon = option.icon;
                    const isSelected = formData.paymentMethod === option.value;
                    return (
                      <label key={option.value} className={`flex items-center gap-3 p-3.5 rounded-xl border-2 cursor-pointer transition ${isSelected ? `${option.selectedBorder} ${option.selectedBg} shadow-sm` : 'border-slate-200 hover:border-slate-300 hover:bg-slate-50'}`}>
                        <input type="radio" name="paymentMethod" value={option.value} checked={isSelected} onChange={handleChange} className="w-4 h-4 flex-shrink-0" />
                        <div className={`p-2 rounded-lg transition flex-shrink-0 ${isSelected ? `${option.iconBg} text-white` : 'bg-slate-100 text-slate-600'}`}>
                          <Icon className="h-5 w-5" />
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2 flex-wrap">
                            <p className="font-bold text-slate-900 text-sm">{option.label}</p>
                            {option.badge && <span className="text-[9px] font-bold px-1.5 py-0.5 rounded bg-slate-100 text-slate-600">{option.badge}</span>}
                          </div>
                          <p className="text-xs text-slate-500 mt-0.5">{option.desc}</p>
                        </div>
                      </label>
                    );
                  })}
                </div>
                {formData.paymentMethod !== 'COD' && (
                  <div className="px-4 sm:px-5 pb-4">
                    <div className="p-3 bg-blue-50 border border-blue-100 rounded-xl text-xs text-blue-800 flex items-start gap-2">
                      <ShieldCheck className="h-4 w-4 flex-shrink-0 mt-0.5" />
                      <span>You'll be redirected to <strong>{formData.paymentMethod === 'ESEWA' ? 'eSewa' : 'Khalti'}</strong> to complete your payment securely.</span>
                    </div>
                  </div>
                )}
              </div>

              {error && <div className="p-4 bg-red-50 border border-red-200 rounded-xl text-sm text-red-700 flex items-start gap-2"><XCircle className="h-4 w-4 flex-shrink-0 mt-0.5" /><span>{error}</span></div>}
            </div>

            {/* RIGHT SECTION (Order Summary) */}
            <div className="w-full lg:w-96 flex-shrink-0">
              <div className="lg:sticky lg:top-24 space-y-4">
                <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
                  <div className="p-5 border-b border-slate-200 bg-gradient-to-r from-slate-50 to-white">
                    <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2"><ShoppingBag className="h-5 w-5 text-brand-600" /> Order Summary</h2>
                  </div>
                  <div className="p-5 space-y-3">
                    <div className="flex justify-between text-sm"><span className="text-slate-600">Subtotal ({itemCount} items)</span><span className="font-semibold text-slate-900">₹{subtotal.toLocaleString()}</span></div>
                    
                    {/* Coupon */}
                    <div className="py-3 border-y border-slate-100">
                      {appliedCoupon ? (
                        <div className="flex items-center justify-between bg-green-50 text-green-700 px-3 py-2.5 rounded-xl border border-green-200">
                          <div className="flex items-center gap-2 min-w-0">
                            <Tag className="h-4 w-4 flex-shrink-0" />
                            <div className="min-w-0">
                              <p className="font-bold text-sm truncate">{appliedCoupon.code}</p>
                              <p className="text-[10px] opacity-80">You saved ₹{discount.toLocaleString()}</p>
                            </div>
                          </div>
                          <button type="button" onClick={removeCoupon} className="text-green-700 hover:text-red-500 transition flex-shrink-0"><XCircle className="h-5 w-5" /></button>
                        </div>
                      ) : (
                        <>
                          <label className="text-xs font-semibold text-slate-600 mb-2 flex items-center gap-1"><Tag className="h-3 w-3" /> Apply Coupon</label>
                          <div className="flex gap-2">
                            <input type="text" placeholder="Enter code" value={couponCode} onChange={e => setCouponCode(e.target.value.toUpperCase())} className="input py-2 text-sm uppercase flex-1" />
                            <button type="button" onClick={handleApplyCoupon} disabled={couponLoading || !couponCode.trim()} className="rounded-xl bg-brand-600 px-4 py-2 text-xs font-bold text-white hover:bg-brand-700 disabled:opacity-50 disabled:cursor-not-allowed transition">
                              {couponLoading ? <Loader2 className="h-4 w-4 animate-spin" /> : 'Apply'}
                            </button>
                          </div>
                          {couponError && <p className="text-red-500 text-xs mt-1.5 flex items-center gap-1">✗ {couponError}</p>}
                        </>
                      )}
                    </div>

                    {discount > 0 && <div className="flex justify-between text-sm text-green-600"><span className="flex items-center gap-1"><Sparkles className="h-3.5 w-3.5" /> Coupon Discount</span><span className="font-bold">-₹{discount.toLocaleString()}</span></div>}
                    
                    <div className="flex justify-between text-sm"><span className="text-slate-600">Delivery Charge</span><span className="font-semibold">{deliveryCharge === 0 ? <span className="text-green-600">FREE</span> : `₹${deliveryCharge}`}</span></div>
                    
                    <div className="border-t border-slate-200 pt-3 mt-3">
                      <div className="flex justify-between items-center"><span className="font-bold text-slate-900 text-base">Total</span><span className="text-2xl font-extrabold text-brand-700">₹{totalPrice.toLocaleString()}</span></div>
                      <p className="text-xs text-slate-500 mt-1">Inclusive of all taxes</p>
                    </div>
                  </div>
                  <div className="p-5 bg-slate-50 border-t border-slate-100 space-y-3">
                    <button type="submit" disabled={loading} className="btn-primary w-full py-3.5 text-base flex items-center justify-center gap-2">
                      {loading ? (
                        <><Loader2 className="h-5 w-5 animate-spin" /> {formData.paymentMethod === 'COD' ? 'Placing Order...' : 'Connecting...'}</>
                      ) : (
                        <><Lock className="h-4 w-4" />{formData.paymentMethod === 'COD' ? `Place Order · ₹${totalPrice.toLocaleString()}` : `Pay ₹${totalPrice.toLocaleString()} with ${formData.paymentMethod === 'ESEWA' ? 'eSewa' : 'Khalti'}`}</>
                      )}
                    </button>
                    <div className="flex items-center justify-center gap-1 text-xs text-slate-500"><ShieldCheck className="h-4 w-4 text-green-600" /> Safe & Secure Checkout</div>
                  </div>
                </div>

                {/* Trust Badges */}
                <div className="bg-white rounded-2xl border border-slate-200 p-4">
                  <div className="grid grid-cols-3 gap-3 text-center">
                    <div className="flex flex-col items-center gap-1"><Truck className="h-5 w-5 text-brand-600" /><p className="text-[10px] font-semibold text-slate-700">Fast Delivery</p></div>
                    <div className="flex flex-col items-center gap-1"><RotateCcw className="h-5 w-5 text-brand-600" /><p className="text-[10px] font-semibold text-slate-700">7-Day Return</p></div>
                    <div className="flex flex-col items-center gap-1"><ShieldCheck className="h-5 w-5 text-brand-600" /><p className="text-[10px] font-semibold text-slate-700">100% Secure</p></div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
};

export default Checkout;