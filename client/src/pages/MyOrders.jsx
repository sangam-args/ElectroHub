import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { 
  Package, ChevronRight, Loader2, Truck, CheckCircle2, XCircle, 
  Clock, MapPin, ShoppingBag, ArrowRight, Eye, RefreshCw
} from 'lucide-react';
import api from '../api/axios.js';

const STATUS_CONFIG = {
  Pending: { label: 'Pending', color: 'bg-amber-100 text-amber-700 border-amber-200', icon: Clock },
  Processing: { label: 'Processing', color: 'bg-blue-100 text-blue-700 border-blue-200', icon: Clock },
  Shipped: { label: 'Shipped', color: 'bg-indigo-100 text-indigo-700 border-indigo-200', icon: Truck },
  Delivered: { label: 'Delivered', color: 'bg-green-100 text-green-700 border-green-200', icon: CheckCircle2 },
  Cancelled: { label: 'Cancelled', color: 'bg-red-100 text-red-700 border-red-200', icon: XCircle },
};

const TABS = [
  { key: 'all', label: 'All Orders' },
  { key: 'active', label: 'Active' },
  { key: 'Delivered', label: 'Delivered' },
  { key: 'Cancelled', label: 'Cancelled' },
];

const MyOrders = () => {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('all');

  useEffect(() => {
    const fetchOrders = async () => {
      try {
        const { data } = await api.get('/orders/my-orders');
        setOrders(data.data.orders);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchOrders();
  }, []);

  // Filter orders based on active tab
  const filteredOrders = orders.filter(order => {
    if (activeTab === 'all') return true;
    if (activeTab === 'active') return ['Pending', 'Processing', 'Shipped'].includes(order.orderStatus);
    return order.orderStatus === activeTab;
  });

  // Tab counts
  const getTabCount = (key) => {
    if (key === 'all') return orders.length;
    if (key === 'active') return orders.filter(o => ['Pending', 'Processing', 'Shipped'].includes(o.orderStatus)).length;
    return orders.filter(o => o.orderStatus === key).length;
  };

  // ================ LOADING SKELETON ================
  if (loading) {
    return (
      <div className="min-h-screen bg-slate-50">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8 py-8">
          <div className="h-8 bg-slate-200 rounded w-48 mb-6 animate-pulse" />
          <div className="flex gap-2 mb-6">
            {[1,2,3,4].map(i => <div key={i} className="h-10 bg-slate-200 rounded-lg w-32 animate-pulse" />)}
          </div>
          <div className="space-y-4">
            {[1, 2, 3].map(i => (
              <div key={i} className="bg-white rounded-2xl border border-slate-200 p-5">
                <div className="flex gap-4">
                  <div className="h-24 w-24 rounded-xl bg-slate-200 animate-pulse flex-shrink-0" />
                  <div className="flex-1 space-y-2">
                    <div className="h-4 bg-slate-200 rounded w-32 animate-pulse" />
                    <div className="h-5 bg-slate-200 rounded w-3/4 animate-pulse" />
                    <div className="h-4 bg-slate-200 rounded w-48 animate-pulse" />
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  // ================ EMPTY STATE ================
  if (orders.length === 0) {
    return (
      <div className="min-h-[calc(100vh-200px)] bg-slate-50 flex items-center justify-center px-4 py-16">
        <div className="bg-white rounded-3xl shadow-sm border border-slate-200 p-8 sm:p-12 text-center max-w-md w-full">
          <div className="inline-flex items-center justify-center w-24 h-24 rounded-full bg-gradient-to-br from-brand-50 to-slate-100 mb-6">
            <ShoppingBag className="h-12 w-12 text-brand-500" />
          </div>
          <h1 className="text-2xl font-bold text-slate-900 mb-2">No Orders Yet</h1>
          <p className="text-slate-600 mb-6 leading-relaxed">
            You haven't placed any orders yet. Explore our collection and start shopping!
          </p>
          <Link to="/products" className="btn-primary w-full py-3 flex items-center justify-center gap-2">
            <Package className="h-5 w-5" /> Start Shopping
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8 py-6 sm:py-8">
        
        {/* ============ HEADER ============ */}
        <div className="mb-6">
          <nav className="text-xs text-slate-500 mb-1">
            <Link to="/" className="hover:text-brand-600">Home</Link>
            <span className="mx-1.5">/</span>
            <span className="text-slate-800 font-medium">My Orders</span>
          </nav>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
            My Orders
          </h1>
          <p className="text-sm text-slate-500 mt-1">
            Track, manage and view all your orders in one place
          </p>
        </div>

        {/* ============ FILTER TABS ============ */}
        <div className="mb-6 bg-white rounded-2xl border border-slate-200 p-1.5 overflow-x-auto scrollbar-hide">
          <div className="flex gap-1 min-w-max">
            {TABS.map(tab => {
              const count = getTabCount(tab.key);
              const isActive = activeTab === tab.key;
              return (
                <button
                  key={tab.key}
                  onClick={() => setActiveTab(tab.key)}
                  className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-semibold transition-all whitespace-nowrap ${
                    isActive
                      ? 'bg-brand-600 text-white shadow-md shadow-brand-500/20'
                      : 'text-slate-600 hover:bg-slate-100'
                  }`}
                >
                  {tab.label}
                  {count > 0 && (
                    <span className={`text-xs font-bold px-1.5 py-0.5 rounded-full ${
                      isActive ? 'bg-white/20 text-white' : 'bg-slate-200 text-slate-700'
                    }`}>
                      {count}
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        </div>

        {/* ============ NO ORDERS IN FILTER ============ */}
        {filteredOrders.length === 0 ? (
          <div className="bg-white rounded-2xl border border-slate-200 p-12 text-center">
            <Package className="h-12 w-12 text-slate-300 mx-auto mb-3" />
            <h3 className="font-bold text-slate-900 mb-1">No {activeTab !== 'all' ? activeTab.toLowerCase() : ''} orders</h3>
            <p className="text-sm text-slate-500 mb-4">You don't have any orders in this category yet.</p>
            <button 
              onClick={() => setActiveTab('all')} 
              className="btn-outline text-sm"
            >
              View All Orders
            </button>
          </div>
        ) : (
          <div className="space-y-4">
            {filteredOrders.map((order) => (
              <OrderCard key={order._id} order={order} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

// ============================================================
// Order Card Component
// ============================================================
const OrderCard = ({ order }) => {
  const status = STATUS_CONFIG[order.orderStatus] || STATUS_CONFIG.Pending;
  const StatusIcon = status.icon;
  const isCancelled = order.orderStatus === 'Cancelled';
  const isDelivered = order.orderStatus === 'Delivered';

  // Get first 2-3 product images
  const productImages = order.orderItems.slice(0, 3).map(item => item.image);

  // Calculate progress
  const statusSteps = ['Pending', 'Processing', 'Shipped', 'Delivered'];
  const currentStep = statusSteps.indexOf(order.orderStatus);
  const progressPercent = isCancelled ? 0 : ((currentStep + 1) / statusSteps.length) * 100;

  return (
    <div className="group bg-white rounded-2xl border border-slate-200 overflow-hidden hover:shadow-lg hover:border-slate-300 transition-all">
      
      {/* ============ HEADER BAR ============ */}
      <div className="flex items-center justify-between px-5 py-3 bg-slate-50 border-b border-slate-100">
        <div className="flex items-center gap-3 flex-wrap">
          <div>
            <p className="text-xs text-slate-500 font-medium">Order ID</p>
            <p className="font-bold text-slate-900 text-sm">#{order._id.slice(-8).toUpperCase()}</p>
          </div>
          <span className="w-px h-8 bg-slate-200 hidden sm:block"></span>
          <div className="hidden sm:block">
            <p className="text-xs text-slate-500 font-medium">Ordered On</p>
            <p className="font-bold text-slate-900 text-sm">
              {new Date(order.createdAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}
            </p>
          </div>
        </div>
        
        <div className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-bold border ${status.color}`}>
          <StatusIcon className="h-3 w-3" />
          {status.label}
        </div>
      </div>

      {/* ============ BODY ============ */}
      <div className="p-5">
        <div className="flex gap-4">
          
          {/* Product Images */}
          <div className="flex-shrink-0">
            {productImages.length === 1 ? (
              <Link to={`/order/${order._id}`}>
                <div className="h-24 w-24 sm:h-28 sm:w-28 rounded-xl bg-gradient-to-br from-slate-50 to-slate-100 p-2 border border-slate-200 overflow-hidden">
                  <img 
                    src={productImages[0]} 
                    alt="Product" 
                    className="h-full w-full object-contain group-hover:scale-105 transition-transform duration-300"
                  />
                </div>
              </Link>
            ) : (
              <div className="grid grid-cols-2 gap-1 w-24 sm:w-28">
                {productImages.slice(0, 3).map((img, i) => (
                  <Link 
                    key={i}
                    to={`/order/${order._id}`}
                    className={`rounded-lg bg-slate-50 p-1 border border-slate-200 overflow-hidden aspect-square ${i === 0 && productImages.length === 3 ? 'row-span-2 h-full' : ''}`}
                  >
                    <img src={img} alt="Product" className="h-full w-full object-contain" />
                  </Link>
                ))}
              </div>
            )}
          </div>

          {/* Order Info */}
          <div className="flex-1 min-w-0">
            <Link to={`/order/${order._id}`} className="group/link">
              <h3 className="font-bold text-slate-900 text-sm sm:text-base hover:text-brand-600 transition line-clamp-2 mb-1">
                {order.orderItems[0]?.name || 'Order'}
                {order.orderItems.length > 1 && (
                  <span className="text-slate-500 font-normal text-xs ml-1.5">
                    +{order.orderItems.length - 1} more
                  </span>
                )}
              </h3>
            </Link>

            <p className="text-xs text-slate-500 mb-2">
              {order.orderItems.length} {order.orderItems.length === 1 ? 'item' : 'items'} · Total: <span className="font-bold text-slate-900">₹{order.totalPrice.toLocaleString()}</span>
            </p>

            {/* Expected Delivery */}
            {!isCancelled && !isDelivered && order.estimatedDeliveryDate && (
              <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-brand-700 bg-brand-50 border border-brand-100 px-2.5 py-1 rounded-full mb-2">
                <Truck className="h-3 w-3" />
                Arriving by {new Date(order.estimatedDeliveryDate).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })}
              </div>
            )}

            {/* Delivered info */}
            {isDelivered && order.deliveredAt && (
              <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-green-700 bg-green-50 border border-green-100 px-2.5 py-1 rounded-full mb-2">
                <CheckCircle2 className="h-3 w-3" />
                Delivered on {new Date(order.deliveredAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })}
              </div>
            )}

            {/* Cancelled info */}
            {isCancelled && (
              <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-red-700 bg-red-50 border border-red-100 px-2.5 py-1 rounded-full mb-2">
                <XCircle className="h-3 w-3" />
                Order Cancelled
              </div>
            )}

            {/* Progress bar (only for active orders) */}
            {!isCancelled && !isDelivered && (
              <div className="mt-3">
                <div className="relative h-1.5 bg-slate-100 rounded-full overflow-hidden">
                  <div 
                    className="absolute top-0 left-0 h-full bg-gradient-to-r from-brand-500 to-brand-600 rounded-full transition-all duration-500"
                    style={{ width: `${progressPercent}%` }}
                  />
                </div>
                <div className="flex justify-between mt-1.5">
                  {statusSteps.map((step, i) => (
                    <span 
                      key={step}
                      className={`text-[9px] sm:text-[10px] font-semibold ${
                        i <= currentStep ? 'text-brand-600' : 'text-slate-400'
                      }`}
                    >
                      {step}
                    </span>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* ============ FOOTER ACTIONS ============ */}
      <div className="px-5 py-3 bg-slate-50 border-t border-slate-100 flex items-center justify-between gap-2 flex-wrap">
        <div className="flex items-center gap-1.5 text-xs text-slate-500">
          <MapPin className="h-3 w-3" />
          <span className="truncate max-w-[200px]">
            {order.shippingAddress.city}, {order.shippingAddress.state}
          </span>
        </div>

        <div className="flex items-center gap-2">
          {isDelivered && (
            <Link 
              to={`/products`}
              className="text-xs font-bold text-brand-600 hover:text-brand-700 bg-white hover:bg-brand-50 border border-brand-200 hover:border-brand-300 px-3 py-1.5 rounded-lg transition flex items-center gap-1"
            >
              <RefreshCw className="h-3 w-3" /> Buy Again
            </Link>
          )}
          <Link 
            to={`/order/${order._id}`}
            className="text-xs font-bold text-white bg-brand-600 hover:bg-brand-700 px-3.5 py-1.5 rounded-lg transition flex items-center gap-1 shadow-sm"
          >
            <Eye className="h-3 w-3" /> View Details
            <ChevronRight className="h-3 w-3" />
          </Link>
        </div>
      </div>
    </div>
  );
};

export default MyOrders;