import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Loader2, Search, Download, ShoppingBag, Clock, CheckCircle2,
  XCircle, Truck, Package, IndianRupee, Eye, Calendar, User,
  ExternalLink, AlertCircle
} from 'lucide-react';
import { generateInvoice } from '../../utils/generateInvoice.js';
import api from '../../api/axios.js';

const STATUS_CONFIG = {
  Pending: { label: 'Pending', color: 'bg-amber-100 text-amber-700 border-amber-200', icon: Clock },
  Processing: { label: 'Processing', color: 'bg-blue-100 text-blue-700 border-blue-200', icon: Package },
  Shipped: { label: 'Shipped', color: 'bg-indigo-100 text-indigo-700 border-indigo-200', icon: Truck },
  Delivered: { label: 'Delivered', color: 'bg-green-100 text-green-700 border-green-200', icon: CheckCircle2 },
  Cancelled: { label: 'Cancelled', color: 'bg-red-100 text-red-700 border-red-200', icon: XCircle },
};

const AdminOrders = () => {
  const [orders, setOrders] = useState([]);
  const [settings, setSettings] = useState(null);
  const [loading, setLoading] = useState(true);
  const [updatingId, setUpdatingId] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [activeTab, setActiveTab] = useState('all');

  const fetchOrders = async () => {
    try {
      const { data } = await api.get('/admin/orders');
      setOrders(data.data.orders);
    } catch (err) {
      console.error('Failed to load orders', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchOrders();
    api.get('/settings')
      .then(res => setSettings(res.data.data.settings))
      .catch(console.error);
  }, []);

  const handleStatusChange = async (orderId, newStatus) => {
    if (!window.confirm(`Change status to "${newStatus}"? This will notify the customer.`)) return;

    setUpdatingId(orderId);
    try {
      await api.put(`/admin/orders/${orderId}/status`, { status: newStatus });
      setOrders(orders.map(o => o._id === orderId ? { ...o, orderStatus: newStatus } : o));
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to update status');
    } finally {
      setUpdatingId(null);
    }
  };

  // Filter + Search
  const filteredOrders = orders.filter(o => {
    const matchesSearch =
      o._id.toLowerCase().includes(searchTerm.toLowerCase()) ||
      o.user?.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      o.user?.email?.toLowerCase().includes(searchTerm.toLowerCase());

    if (activeTab === 'all') return matchesSearch;
    return matchesSearch && o.orderStatus === activeTab;
  });

  // Stats
  const totalCount = orders.length;
  const pendingCount = orders.filter(o => o.orderStatus === 'Pending').length;
  const deliveredCount = orders.filter(o => o.orderStatus === 'Delivered').length;
  const totalRevenue = orders
    .filter(o => o.orderStatus !== 'Cancelled')
    .reduce((sum, o) => sum + (o.totalPrice || 0), 0);

  // Tab counts
  const getTabCount = (key) => {
    if (key === 'all') return totalCount;
    return orders.filter(o => o.orderStatus === key).length;
  };

  // Export CSV
  const handleExportCSV = () => {
    const headers = ['Order ID', 'Date', 'Customer', 'Email', 'Items', 'Total (₹)', 'Payment', 'Status'];
    const rows = filteredOrders.map(o => [
      `#${o._id.slice(-6).toUpperCase()}`,
      new Date(o.createdAt).toLocaleDateString('en-IN'),
      o.user?.name || 'Unknown',
      o.user?.email || '',
      o.orderItems.length,
      o.totalPrice,
      `${o.paymentMethod} - ${o.paymentStatus}`,
      o.orderStatus,
    ]);

    const csv = [
      headers.join(','),
      ...rows.map(r => r.map(v => `"${v}"`).join(','))
    ].join('\n');

    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.download = `orders_${new Date().toISOString().split('T')[0]}.csv`;
    link.click();
  };

  // ================ LOADING SKELETON ================
  if (loading) {
    return (
      <div className="space-y-6">
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 sm:gap-4">
          {[1, 2, 3, 4].map(i => (
            <div key={i} className="bg-white rounded-xl border border-slate-200 p-5 h-24 animate-pulse" />
          ))}
        </div>
        <div className="bg-white rounded-xl border border-slate-200 overflow-hidden">
          <div className="p-6 border-b border-slate-200">
            <div className="h-6 bg-slate-200 rounded w-48 animate-pulse" />
          </div>
          <div className="p-4 space-y-3">
            {[1, 2, 3, 4, 5].map(i => (
              <div key={i} className="h-16 bg-slate-100 rounded-lg animate-pulse" />
            ))}
          </div>
        </div>
      </div>
    );
  }

  const tabs = [
    { key: 'all', label: 'All Orders' },
    { key: 'Pending', label: 'Pending' },
    { key: 'Processing', label: 'Processing' },
    { key: 'Shipped', label: 'Shipped' },
    { key: 'Delivered', label: 'Delivered' },
    { key: 'Cancelled', label: 'Cancelled' },
  ];

  return (
    <div className="space-y-6">

      {/* ============ STATS CARDS ============ */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        <div className="bg-white rounded-xl border border-slate-200 p-4 sm:p-5 hover:shadow-md transition-all">
          <div className="flex items-center gap-2.5 mb-3">
            <div className="p-2 rounded-xl bg-brand-50 text-brand-600 flex-shrink-0">
              <ShoppingBag className="h-4 w-4 sm:h-5 sm:w-5" />
            </div>
            <p className="text-[10px] sm:text-xs font-semibold text-slate-500 uppercase tracking-wide">
              Total Orders
            </p>
          </div>
          <p className="text-xl sm:text-2xl font-extrabold text-slate-900">{totalCount}</p>
          <p className="text-[10px] sm:text-xs text-slate-500 mt-1">All time</p>
        </div>

        <div className="bg-white rounded-xl border border-slate-200 p-4 sm:p-5 hover:shadow-md transition-all">
          <div className="flex items-center gap-2.5 mb-3">
            <div className="p-2 rounded-xl bg-amber-50 text-amber-600 flex-shrink-0">
              <Clock className="h-4 w-4 sm:h-5 sm:w-5" />
            </div>
            <p className="text-[10px] sm:text-xs font-semibold text-slate-500 uppercase tracking-wide">
              Pending
            </p>
          </div>
          <p className="text-xl sm:text-2xl font-extrabold text-amber-700">{pendingCount}</p>
          <p className="text-[10px] sm:text-xs text-slate-500 mt-1">Needs action</p>
        </div>

        <div className="bg-white rounded-xl border border-slate-200 p-4 sm:p-5 hover:shadow-md transition-all">
          <div className="flex items-center gap-2.5 mb-3">
            <div className="p-2 rounded-xl bg-green-50 text-green-600 flex-shrink-0">
              <CheckCircle2 className="h-4 w-4 sm:h-5 sm:w-5" />
            </div>
            <p className="text-[10px] sm:text-xs font-semibold text-slate-500 uppercase tracking-wide">
              Delivered
            </p>
          </div>
          <p className="text-xl sm:text-2xl font-extrabold text-green-700">{deliveredCount}</p>
          <p className="text-[10px] sm:text-xs text-slate-500 mt-1">
            {totalCount > 0 ? Math.round((deliveredCount / totalCount) * 100) : 0}% success
          </p>
        </div>

        <div className="bg-white rounded-xl border border-slate-200 p-4 sm:p-5 hover:shadow-md transition-all">
          <div className="flex items-center gap-2.5 mb-3">
            <div className="p-2 rounded-xl bg-purple-50 text-purple-600 flex-shrink-0">
              <IndianRupee className="h-4 w-4 sm:h-5 sm:w-5" />
            </div>
            <p className="text-[10px] sm:text-xs font-semibold text-slate-500 uppercase tracking-wide">
              Revenue
            </p>
          </div>
          <p className="text-xl sm:text-2xl font-extrabold text-purple-700">
            ₹{totalRevenue.toLocaleString()}
          </p>
          <p className="text-[10px] sm:text-xs text-slate-500 mt-1">Excl. cancelled</p>
        </div>
      </div>

      {/* ============ MAIN CARD ============ */}
      <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">

        {/* Header */}
        <div className="p-5 sm:p-6 border-b border-slate-200 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
          <div>
            <h2 className="text-xl font-bold text-slate-900 flex items-center gap-2">
              <ShoppingBag className="h-5 w-5 text-brand-600" />
              Manage Orders
            </h2>
            <p className="text-sm text-slate-500 mt-1">
              View, track and manage all customer orders
            </p>
          </div>

          <div className="flex items-center gap-2 w-full sm:w-auto">
            <div className="relative flex-1 sm:w-64">
              <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                placeholder="Search order, customer..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="input pl-9 py-2 text-sm"
              />
            </div>
            <button
              onClick={handleExportCSV}
              disabled={filteredOrders.length === 0}
              className="btn-outline whitespace-nowrap flex items-center gap-2 text-sm"
            >
              <Download className="h-4 w-4" />
              <span className="hidden sm:inline">Export</span>
            </button>
          </div>
        </div>

        {/* Tabs */}
        <div className="px-5 sm:px-6 py-3 border-b border-slate-200 bg-slate-50/50 overflow-x-auto scrollbar-hide">
          <div className="flex gap-1">
            {tabs.map(tab => {
              const count = getTabCount(tab.key);
              const isActive = activeTab === tab.key;
              return (
                <button
                  key={tab.key}
                  onClick={() => setActiveTab(tab.key)}
                  className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all whitespace-nowrap ${
                    isActive
                      ? 'bg-brand-600 text-white shadow-sm'
                      : 'text-slate-600 hover:bg-white'
                  }`}
                >
                  {tab.label}
                  {count > 0 && (
                    <span className={`text-[10px] font-bold px-1.5 py-0.5 rounded-full ${
                      isActive ? 'bg-white/20 text-white' : 'bg-slate-200 text-slate-600'
                    }`}>
                      {count}
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        </div>

        {/* Table (Desktop) */}
        <div className="hidden lg:block overflow-x-auto">
          {filteredOrders.length === 0 ? (
            <EmptyState activeTab={activeTab} />
          ) : (
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-50 text-slate-500 text-xs uppercase tracking-wider">
                  <th className="px-6 py-3 font-semibold">Order</th>
                  <th className="px-6 py-3 font-semibold">Customer</th>
                  <th className="px-6 py-3 font-semibold">Products</th>
                  <th className="px-6 py-3 font-semibold text-right">Total</th>
                  <th className="px-6 py-3 font-semibold">Payment</th>
                  <th className="px-6 py-3 font-semibold">Status</th>
                  <th className="px-6 py-3 font-semibold text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredOrders.map((order) => {
                  const statusConfig = STATUS_CONFIG[order.orderStatus] || STATUS_CONFIG.Pending;
                  const StatusIcon = statusConfig.icon;

                  return (
                    <tr key={order._id} className="hover:bg-slate-50 transition-colors group">
                      {/* Order ID */}
                      <td className="px-6 py-4">
                        <p className="font-bold text-slate-900 text-sm font-mono">
                          #{order._id.slice(-6).toUpperCase()}
                        </p>
                        <p className="text-[10px] text-slate-500 mt-0.5 flex items-center gap-1">
                          <Calendar className="h-2.5 w-2.5" />
                          {new Date(order.createdAt).toLocaleDateString('en-IN', {
                            day: 'numeric', month: 'short', year: 'numeric'
                          })}
                        </p>
                      </td>

                      {/* Customer */}
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-2">
                          <div className="h-8 w-8 rounded-full bg-gradient-to-br from-brand-500 to-brand-700 text-white flex items-center justify-center text-xs font-bold flex-shrink-0">
                            {order.user?.name?.charAt(0)?.toUpperCase() || 'U'}
                          </div>
                          <div className="min-w-0">
                            <p className="font-semibold text-slate-900 text-sm truncate max-w-[150px]">
                              {order.user?.name || 'Unknown'}
                            </p>
                            <p className="text-[10px] text-slate-500 truncate max-w-[150px]">
                              {order.user?.email}
                            </p>
                          </div>
                        </div>
                      </td>

                      {/* Products */}
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-1.5">
                          {order.orderItems.slice(0, 2).map((item, i) => (
                            <div key={i} className="h-9 w-9 rounded-lg bg-slate-100 border border-slate-200 p-1 overflow-hidden flex-shrink-0">
                              <img src={item.image} alt={item.name} className="h-full w-full object-contain" />
                            </div>
                          ))}
                          {order.orderItems.length > 2 && (
                            <span className="text-[10px] font-bold text-slate-600 bg-slate-100 px-2 py-1 rounded-lg">
                              +{order.orderItems.length - 2}
                            </span>
                          )}
                          {order.orderItems.length <= 2 && (
                            <span className="text-[10px] text-slate-500 ml-1">
                              {order.orderItems.length} {order.orderItems.length === 1 ? 'item' : 'items'}
                            </span>
                          )}
                        </div>
                      </td>

                      {/* Total */}
                      <td className="px-6 py-4 text-right">
                        <p className="font-extrabold text-slate-900 text-sm">
                          ₹{order.totalPrice.toLocaleString()}
                        </p>
                      </td>

                      {/* Payment */}
                      <td className="px-6 py-4">
                        <div className="flex flex-col gap-1">
                          <span className="text-[10px] font-bold text-slate-700">
                            {order.paymentMethod}
                          </span>
                          <span className={`text-[9px] font-bold px-1.5 py-0.5 rounded-full w-fit ${
                            order.paymentStatus === 'Paid'
                              ? 'bg-green-100 text-green-700'
                              : order.paymentStatus === 'Refunded'
                              ? 'bg-purple-100 text-purple-700'
                              : 'bg-slate-100 text-slate-600'
                          }`}>
                            {order.paymentStatus}
                          </span>
                        </div>
                      </td>

                      {/* Status */}
                      <td className="px-6 py-4">
                        {updatingId === order._id ? (
                          <Loader2 className="h-5 w-5 animate-spin text-brand-600" />
                        ) : (
                          <select
                            value={order.orderStatus}
                            onChange={(e) => handleStatusChange(order._id, e.target.value)}
                            className={`text-xs font-bold px-2.5 py-1.5 rounded-lg border-2 outline-none cursor-pointer ${statusConfig.color}`}
                          >
                            <option value="Pending">Pending</option>
                            <option value="Processing">Processing</option>
                            <option value="Shipped">Shipped</option>
                            <option value="Delivered">Delivered</option>
                            <option value="Cancelled">Cancelled</option>
                          </select>
                        )}
                      </td>

                      {/* Actions */}
                      <td className="px-6 py-4 text-right">
                        <div className="flex items-center justify-end gap-1 opacity-60 group-hover:opacity-100 transition-opacity">
                          <Link
                            to={`/order/${order._id}`}
                            className="p-2 text-brand-600 hover:bg-brand-50 rounded-lg transition"
                            title="View Order Details"
                          >
                            <Eye className="h-4 w-4" />
                          </Link>
                          <button
                            onClick={() => generateInvoice(order, order.user, settings)}
                            className="p-2 text-slate-600 hover:bg-slate-100 rounded-lg transition"
                            title="Download Invoice"
                          >
                            <Download className="h-4 w-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          )}
        </div>

        {/* Cards (Mobile + Tablet) */}
        <div className="lg:hidden p-4 space-y-3">
          {filteredOrders.length === 0 ? (
            <EmptyState activeTab={activeTab} />
          ) : (
            filteredOrders.map(order => {
              const statusConfig = STATUS_CONFIG[order.orderStatus] || STATUS_CONFIG.Pending;
              const StatusIcon = statusConfig.icon;

              return (
                <div
                  key={order._id}
                  className="bg-white rounded-xl border border-slate-200 p-4 hover:shadow-md transition-all"
                >
                  {/* Header */}
                  <div className="flex items-start justify-between gap-2 mb-3">
                    <div>
                      <p className="font-bold text-slate-900 text-sm font-mono">
                        #{order._id.slice(-6).toUpperCase()}
                      </p>
                      <p className="text-[10px] text-slate-500 mt-0.5">
                        {new Date(order.createdAt).toLocaleDateString('en-IN', {
                          day: 'numeric', month: 'short', year: 'numeric'
                        })}
                      </p>
                    </div>
                    <span className={`inline-flex items-center gap-1 px-2 py-1 rounded-full text-[10px] font-bold border ${statusConfig.color}`}>
                      <StatusIcon className="h-2.5 w-2.5" />
                      {statusConfig.label}
                    </span>
                  </div>

                  {/* Customer + Products */}
                  <div className="flex items-center gap-3 mb-3 pb-3 border-b border-slate-100">
                    <div className="h-9 w-9 rounded-full bg-gradient-to-br from-brand-500 to-brand-700 text-white flex items-center justify-center text-xs font-bold flex-shrink-0">
                      {order.user?.name?.charAt(0)?.toUpperCase() || 'U'}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="font-semibold text-slate-900 text-sm truncate">
                        {order.user?.name || 'Unknown'}
                      </p>
                      <p className="text-[10px] text-slate-500 truncate">
                        {order.user?.email}
                      </p>
                    </div>
                    <div className="text-right flex-shrink-0">
                      <p className="font-extrabold text-slate-900 text-sm">
                        ₹{order.totalPrice.toLocaleString()}
                      </p>
                      <p className="text-[10px] text-slate-500">
                        {order.orderItems.length} item{order.orderItems.length > 1 ? 's' : ''}
                      </p>
                    </div>
                  </div>

                  {/* Actions */}
                  <div className="flex items-center gap-2">
                    <select
                      value={order.orderStatus}
                      onChange={(e) => handleStatusChange(order._id, e.target.value)}
                      disabled={updatingId === order._id}
                      className={`flex-1 text-xs font-bold px-2.5 py-2 rounded-lg border-2 outline-none cursor-pointer ${statusConfig.color} disabled:opacity-50`}
                    >
                      <option value="Pending">Pending</option>
                      <option value="Processing">Processing</option>
                      <option value="Shipped">Shipped</option>
                      <option value="Delivered">Delivered</option>
                      <option value="Cancelled">Cancelled</option>
                    </select>
                    <Link
                      to={`/order/${order._id}`}
                      className="p-2 bg-brand-50 text-brand-600 hover:bg-brand-100 rounded-lg transition"
                      title="View Details"
                    >
                      <Eye className="h-4 w-4" />
                    </Link>
                    <button
                      onClick={() => generateInvoice(order, order.user, settings)}
                      className="p-2 bg-slate-100 text-slate-600 hover:bg-slate-200 rounded-lg transition"
                      title="Invoice"
                    >
                      <Download className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
};

// ============================================================
// Empty State Component
// ============================================================
const EmptyState = ({ activeTab }) => (
  <div className="text-center py-16 px-4">
    <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-slate-100 mb-4">
      <ShoppingBag className="h-8 w-8 text-slate-300" />
    </div>
    <h3 className="font-bold text-slate-900 mb-1">
      {activeTab === 'all' ? 'No orders yet' : `No ${activeTab.toLowerCase()} orders`}
    </h3>
    <p className="text-sm text-slate-500 max-w-sm mx-auto">
      {activeTab === 'all'
        ? 'Orders will appear here as customers start purchasing.'
        : 'Switch tabs or check back later.'}
    </p>
  </div>
);

export default AdminOrders;