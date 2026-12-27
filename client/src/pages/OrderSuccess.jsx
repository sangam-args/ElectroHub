import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import {
  CheckCircle2, Package, Truck, ShoppingBag, ArrowRight, Home,
  Download, Share2, Clock, MapPin, CreditCard, Sparkles,
  Calendar, Star, MessageCircle
} from 'lucide-react';
import api from '../api/axios.js';
import { generateInvoice } from '../utils/generateInvoice.js';
import { useAuth } from '../context/AuthContext.jsx';

const OrderSuccess = () => {
  const { id } = useParams();
  const { user } = useAuth();
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);
  const [showConfetti, setShowConfetti] = useState(true);

  useEffect(() => {
    const fetchOrder = async () => {
      try {
        const { data } = await api.get(`/orders/${id}`);
        setOrder(data.data.order);
      } catch (err) {
        console.error('Failed to load order:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchOrder();

    // Stop confetti after 5 seconds
    const timer = setTimeout(() => setShowConfetti(false), 5000);
    return () => clearTimeout(timer);
  }, [id]);

  const handleDownloadInvoice = async () => {
    try {
      const { data } = await api.get('/settings');
      generateInvoice(order, user, data.data.settings);
    } catch (err) {
      generateInvoice(order, user);
    }
  };

  const handleShare = (platform) => {
    const url = window.location.origin + `/order/${id}`;
    const text = `I just placed an order #${id.slice(-6).toUpperCase()} on ElectroHub! 🎉`;
    
    if (platform === 'whatsapp') {
      window.open(`https://wa.me/?text=${encodeURIComponent(text + ' ' + url)}`, '_blank');
    } else if (platform === 'email') {
      window.location.href = `mailto:?subject=Order Confirmed&body=${encodeURIComponent(text + '\n\n' + url)}`;
    }
  };

  const orderId = id.slice(-6).toUpperCase();
  const estimatedDate = order?.estimatedDeliveryDate 
    ? new Date(order.estimatedDeliveryDate).toLocaleDateString('en-IN', { 
        weekday: 'long', day: 'numeric', month: 'long' 
      })
    : '5 business days';

  return (
    <div className="min-h-[calc(100vh-70px)] bg-gradient-to-br from-green-50 via-slate-50 to-brand-50 relative overflow-hidden">
      
      {/* ============ CONFETTI ANIMATION ============ */}
      {showConfetti && (
        <div className="absolute inset-0 pointer-events-none overflow-hidden">
          {[...Array(30)].map((_, i) => (
            <div
              key={i}
              className="absolute animate-confetti"
              style={{
                left: `${Math.random() * 100}%`,
                top: `-${Math.random() * 20}%`,
                animationDelay: `${Math.random() * 3}s`,
                animationDuration: `${3 + Math.random() * 2}s`,
                backgroundColor: ['#10b981', '#125eff', '#f59e0b', '#ec4899', '#8b5cf6'][Math.floor(Math.random() * 5)],
                width: `${6 + Math.random() * 8}px`,
                height: `${6 + Math.random() * 8}px`,
                borderRadius: Math.random() > 0.5 ? '50%' : '2px',
                transform: `rotate(${Math.random() * 360}deg)`,
              }}
            />
          ))}
        </div>
      )}

      {/* Decorative blobs */}
      <div className="absolute top-0 left-1/4 w-72 h-72 bg-green-200/40 rounded-full blur-3xl"></div>
      <div className="absolute bottom-0 right-1/4 w-96 h-96 bg-brand-200/40 rounded-full blur-3xl"></div>

      <div className="relative z-10 max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12">
        
        {/* ============ HERO SUCCESS MESSAGE ============ */}
        <div className="text-center mb-8">
          
          {/* Animated Check Circle */}
          <div className="inline-flex items-center justify-center mb-6 relative">
            <div className="absolute inset-0 bg-green-400 rounded-full blur-2xl opacity-40 animate-pulse"></div>
            <div className="relative h-24 w-24 sm:h-28 sm:w-28 rounded-full bg-gradient-to-br from-green-400 to-green-600 flex items-center justify-center shadow-2xl shadow-green-500/40 animate-bounce-in">
              <CheckCircle2 className="h-14 w-14 sm:h-16 sm:w-16 text-white stroke-[2.5]" />
            </div>
          </div>

          {/* Sparkles around */}
          <div className="flex justify-center gap-2 mb-4">
            <Sparkles className="h-5 w-5 text-amber-400 animate-pulse" />
            <Sparkles className="h-4 w-4 text-pink-400 animate-pulse animation-delay-500" />
            <Sparkles className="h-5 w-5 text-brand-500 animate-pulse animation-delay-1000" />
          </div>

          <h1 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold text-slate-900 tracking-tight mb-3">
            🎉 Order Placed Successfully!
          </h1>
          <p className="text-base sm:text-lg text-slate-600 max-w-xl mx-auto mb-2">
            Thank you for your purchase{user?.name ? `, ${user.name.split(' ')[0]}` : ''}! Your order has been confirmed.
          </p>
          <p className="text-sm text-slate-500">
            A confirmation email will be sent to you shortly.
          </p>

          {/* Order ID Badge */}
          <div className="inline-flex items-center gap-2 bg-white shadow-md border border-slate-200 rounded-full px-5 py-2.5 mt-5">
            <span className="text-xs font-semibold text-slate-500">Order ID:</span>
            <span className="font-extrabold text-slate-900 text-base tracking-wide">#{orderId}</span>
          </div>
        </div>

        {/* ============ ORDER DETAILS CARD ============ */}
        {!loading && order && (
          <div className="bg-white rounded-2xl shadow-xl border border-slate-200 overflow-hidden mb-6">
            
            {/* Header */}
            <div className="p-5 bg-gradient-to-r from-brand-50 to-white border-b border-slate-100 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="bg-brand-600 p-2.5 rounded-xl text-white">
                  <Package className="h-5 w-5" />
                </div>
                <div>
                  <h2 className="font-bold text-slate-900 text-sm sm:text-base">Order Summary</h2>
                  <p className="text-xs text-slate-500">What's coming your way</p>
                </div>
              </div>
              <Link 
                to={`/order/${id}`}
                className="text-xs font-bold text-brand-600 hover:text-brand-700 flex items-center gap-1"
              >
                View Full <ArrowRight className="h-3 w-3" />
              </Link>
            </div>

            {/* Product Thumbnails */}
            <div className="p-5">
              <div className="flex items-center gap-3 mb-4 overflow-x-auto scrollbar-hide pb-2">
                {order.orderItems.slice(0, 4).map((item, i) => (
                  <div key={i} className="flex-shrink-0 h-16 w-16 sm:h-20 sm:w-20 rounded-xl bg-gradient-to-br from-slate-50 to-slate-100 p-2 border border-slate-200">
                    <img src={item.image} alt={item.name} className="h-full w-full object-contain" />
                  </div>
                ))}
                {order.orderItems.length > 4 && (
                  <div className="flex-shrink-0 h-16 w-16 sm:h-20 sm:w-20 rounded-xl bg-slate-100 border border-slate-200 flex items-center justify-center text-slate-600 font-bold text-sm">
                    +{order.orderItems.length - 4}
                  </div>
                )}
                <div className="flex-1 min-w-0 ml-2">
                  <p className="text-sm font-semibold text-slate-800 line-clamp-2">
                    {order.orderItems[0]?.name}
                    {order.orderItems.length > 1 && (
                      <span className="text-slate-500 font-normal"> +{order.orderItems.length - 1} more</span>
                    )}
                  </p>
                  <p className="text-xs text-slate-500 mt-0.5">
                    {order.orderItems.reduce((sum, i) => sum + i.quantity, 0)} items total
                  </p>
                </div>
              </div>

              {/* Key Details Grid */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 sm:gap-4 pt-4 border-t border-slate-100">
                <div className="flex items-center gap-2.5">
                  <div className="bg-green-50 p-2 rounded-lg flex-shrink-0">
                    <Calendar className="h-4 w-4 text-green-600" />
                  </div>
                  <div className="min-w-0">
                    <p className="text-[10px] font-semibold text-slate-500 uppercase">Expected Delivery</p>
                    <p className="text-xs font-bold text-slate-900 truncate">{estimatedDate}</p>
                  </div>
                </div>
                <div className="flex items-center gap-2.5">
                  <div className="bg-brand-50 p-2 rounded-lg flex-shrink-0">
                    <CreditCard className="h-4 w-4 text-brand-600" />
                  </div>
                  <div className="min-w-0">
                    <p className="text-[10px] font-semibold text-slate-500 uppercase">Total Paid</p>
                    <p className="text-xs font-bold text-slate-900 truncate">₹{order.totalPrice.toLocaleString()}</p>
                  </div>
                </div>
                <div className="flex items-center gap-2.5">
                  <div className="bg-amber-50 p-2 rounded-lg flex-shrink-0">
                    <MapPin className="h-4 w-4 text-amber-600" />
                  </div>
                  <div className="min-w-0">
                    <p className="text-[10px] font-semibold text-slate-500 uppercase">Delivering To</p>
                    <p className="text-xs font-bold text-slate-900 truncate">
                      {order.shippingAddress.city}, {order.shippingAddress.state}
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* ============ WHAT HAPPENS NEXT ============ */}
        <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-5 sm:p-6 mb-6">
          <h3 className="font-bold text-slate-900 mb-4 flex items-center gap-2 text-sm sm:text-base">
            <Clock className="h-4 w-4 text-brand-600" />
            What happens next?
          </h3>
          <div className="space-y-3">
            {[
              { icon: CheckCircle2, title: 'Order Confirmed', desc: 'We received your order', done: true, color: 'green' },
              { icon: Package, title: 'Packing', desc: 'Your items will be packed soon', done: false, color: 'brand' },
              { icon: Truck, title: 'Shipping', desc: 'On the way to you', done: false, color: 'brand' },
              { icon: Home, title: 'Delivered', desc: `Expected by ${estimatedDate}`, done: false, color: 'brand' },
            ].map((step, idx) => {
              const Icon = step.icon;
              return (
                <div key={idx} className="flex items-center gap-3">
                  <div className={`h-9 w-9 rounded-full flex items-center justify-center flex-shrink-0 ${
                    step.done 
                      ? 'bg-green-100 text-green-600' 
                      : 'bg-slate-100 text-slate-400'
                  }`}>
                    <Icon className="h-4 w-4" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className={`text-sm font-bold ${step.done ? 'text-green-700' : 'text-slate-700'}`}>
                      {step.title}
                    </p>
                    <p className="text-xs text-slate-500 truncate">{step.desc}</p>
                  </div>
                  {idx < 3 && (
                    <div className={`absolute-left-4 w-0.5 h-4 ml-4 mt-9 ${step.done ? 'bg-green-300' : 'bg-slate-200'}`} style={{ display: 'none' }} />
                  )}
                </div>
              );
            })}
          </div>
        </div>

        {/* ============ ACTION BUTTONS ============ */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-6">
          <Link 
            to={`/order/${id}`}
            className="btn-primary py-3.5 text-base flex items-center justify-center gap-2"
          >
            <Package className="h-5 w-5" /> Track Your Order
          </Link>
          <Link 
            to="/products"
            className="btn-outline py-3.5 text-base flex items-center justify-center gap-2"
          >
            <ShoppingBag className="h-5 w-5" /> Continue Shopping
          </Link>
        </div>

        {/* ============ SECONDARY ACTIONS ============ */}
        <div className="flex flex-wrap items-center justify-center gap-2 mb-8">
          {order && (
            <button
              onClick={handleDownloadInvoice}
              className="inline-flex items-center gap-2 px-4 py-2 text-sm font-semibold text-slate-700 bg-white border border-slate-200 rounded-xl hover:bg-slate-50 hover:border-brand-300 transition"
            >
              <Download className="h-4 w-4" /> Download Invoice
            </button>
          )}
          <button
            onClick={() => handleShare('whatsapp')}
            className="inline-flex items-center gap-2 px-4 py-2 text-sm font-semibold text-green-700 bg-green-50 border border-green-200 rounded-xl hover:bg-green-100 transition"
          >
            <MessageCircle className="h-4 w-4" /> Share on WhatsApp
          </button>
          <button
            onClick={() => handleShare('email')}
            className="inline-flex items-center gap-2 px-4 py-2 text-sm font-semibold text-slate-700 bg-white border border-slate-200 rounded-xl hover:bg-slate-50 transition"
          >
            <Share2 className="h-4 w-4" /> Share via Email
          </button>
        </div>

        {/* ============ FOOTER MESSAGE ============ */}
        <div className="text-center pt-6 border-t border-slate-200">
          <div className="flex items-center justify-center gap-2 mb-2">
            <Star className="h-4 w-4 text-amber-400 fill-amber-400" />
            <Star className="h-4 w-4 text-amber-400 fill-amber-400" />
            <Star className="h-4 w-4 text-amber-400 fill-amber-400" />
            <Star className="h-4 w-4 text-amber-400 fill-amber-400" />
            <Star className="h-4 w-4 text-amber-400 fill-amber-400" />
          </div>
          <p className="text-sm text-slate-600 mb-1">
            Thank you for choosing <span className="font-bold text-brand-600">ElectroHub</span>!
          </p>
          <p className="text-xs text-slate-500">
            Have questions? <Link to="/contact" className="text-brand-600 font-semibold hover:underline">Contact support</Link>
          </p>
        </div>
      </div>
    </div>
  );
};

export default OrderSuccess;