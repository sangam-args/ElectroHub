import { useEffect, useState } from 'react';
import {
  Loader2, CheckCircle2, XCircle, Image as ImageIcon, X,
  Package, Clock, RotateCcw, ShoppingBag, AlertCircle, Eye,
  User, Phone, Mail, Calendar, IndianRupee, MessageSquare,
  ChevronRight, ArrowRight, Send
} from 'lucide-react';
import api from '../../api/axios.js';

const STATUS_CONFIG = {
  pending: { label: 'Pending', color: 'bg-amber-100 text-amber-700 border-amber-200', icon: Clock },
  approved: { label: 'Approved', color: 'bg-green-100 text-green-700 border-green-200', icon: CheckCircle2 },
  rejected: { label: 'Rejected', color: 'bg-red-100 text-red-700 border-red-200', icon: XCircle },
};

const AdminReturns = () => {
  const [returns, setReturns] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [actionLoading, setActionLoading] = useState(false);
  const [adminNote, setAdminNote] = useState('');
  const [activeTab, setActiveTab] = useState('all');

  const fetchReturns = async () => {
    try {
      const { data } = await api.get('/admin/returns');
      setReturns(data.data.returns);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchReturns(); }, []);

  const handleAction = async (orderId, action) => {
    if (!window.confirm(`${action === 'approve' ? 'Approve' : 'Reject'} this return request? This will notify the customer.`)) return;
    setActionLoading(true);
    try {
      await api.put(`/admin/orders/${orderId}/return/${action}`, { note: adminNote });
      setSelectedOrder(null);
      setAdminNote('');
      await fetchReturns();
    } catch (err) {
      alert(err.response?.data?.message || `Failed to ${action}`);
    } finally {
      setActionLoading(false);
    }
  };

  const openDetails = (order) => {
    setSelectedOrder(order);
    setAdminNote('');
  };

  // Filter
  const filteredReturns = returns.filter(r => {
    if (activeTab === 'all') return true;
    return r.returnRequest?.status === activeTab;
  });

  // Stats
  const totalCount = returns.length;
  const pendingCount = returns.filter(r => r.returnRequest?.status === 'pending').length;
  const approvedCount = returns.filter(r => r.returnRequest?.status === 'approved').length;
  const rejectedCount = returns.filter(r => r.returnRequest?.status === 'rejected').length;

  const getTabCount = (key) => {
    if (key === 'all') return totalCount;
    if (key === 'pending') return pendingCount;
    if (key === 'approved') return approvedCount;
    if (key === 'rejected') return rejectedCount;
    return 0;
  };

  // ================ LOADING SKELETON ================
  if (loading) {
    return (
      <div className="space-y-6">
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
          {[1, 2, 3, 4].map(i => (
            <div key={i} className="bg-white rounded-xl border border-slate-200 p-5 h-24 animate-pulse" />
          ))}
        </div>
        <div className="bg-white rounded-xl border border-slate-200 overflow-hidden">
          <div className="p-6 border-b border-slate-200">
            <div className="h-6 bg-slate-200 rounded w-48 animate-pulse" />
          </div>
          <div className="p-4 space-y-3">
            {[1, 2, 3].map(i => (
              <div key={i} className="h-20 bg-slate-100 rounded-lg animate-pulse" />
            ))}
          </div>
        </div>
      </div>
    );
  }

  const tabs = [
    { key: 'all', label: 'All Requests' },
    { key: 'pending', label: 'Pending' },
    { key: 'approved', label: 'Approved' },
    { key: 'rejected', label: 'Rejected' },
  ];

  return (
    <div className="space-y-6">

      {/* ============ STATS CARDS ============ */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        <div className="bg-white rounded-xl border border-slate-200 p-4 sm:p-5 hover:shadow-md transition-all">
          <div className="flex items-center gap-2.5 mb-3">
            <div className="p-2 rounded-xl bg-brand-50 text-brand-600 flex-shrink-0">
              <RotateCcw className="h-4 w-4 sm:h-5 sm:w-5" />
            </div>
            <p className="text-[10px] sm:text-xs font-semibold text-slate-500 uppercase tracking-wide">
              Total Requests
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
          <p className="text-[10px] sm:text-xs text-slate-500 mt-1">Needs review</p>
        </div>

        <div className="bg-white rounded-xl border border-slate-200 p-4 sm:p-5 hover:shadow-md transition-all">
          <div className="flex items-center gap-2.5 mb-3">
            <div className="p-2 rounded-xl bg-green-50 text-green-600 flex-shrink-0">
              <CheckCircle2 className="h-4 w-4 sm:h-5 sm:w-5" />
            </div>
            <p className="text-[10px] sm:text-xs font-semibold text-slate-500 uppercase tracking-wide">
              Approved
            </p>
          </div>
          <p className="text-xl sm:text-2xl font-extrabold text-green-700">{approvedCount}</p>
          <p className="text-[10px] sm:text-xs text-slate-500 mt-1">Processed</p>
        </div>

        <div className="bg-white rounded-xl border border-slate-200 p-4 sm:p-5 hover:shadow-md transition-all">
          <div className="flex items-center gap-2.5 mb-3">
            <div className="p-2 rounded-xl bg-red-50 text-red-500 flex-shrink-0">
              <XCircle className="h-4 w-4 sm:h-5 sm:w-5" />
            </div>
            <p className="text-[10px] sm:text-xs font-semibold text-slate-500 uppercase tracking-wide">
              Rejected
            </p>
          </div>
          <p className="text-xl sm:text-2xl font-extrabold text-red-700">{rejectedCount}</p>
          <p className="text-[10px] sm:text-xs text-slate-500 mt-1">Declined</p>
        </div>
      </div>

      {/* ============ MAIN CARD ============ */}
      <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">

        {/* Header */}
        <div className="p-5 sm:p-6 border-b border-slate-200">
          <div>
            <h2 className="text-xl font-bold text-slate-900 flex items-center gap-2">
              <RotateCcw className="h-5 w-5 text-brand-600" />
              Return & Replacement Requests
            </h2>
            <p className="text-sm text-slate-500 mt-1">
              Review customer return requests with evidence photos
            </p>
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
        <div className="hidden md:block overflow-x-auto">
          {filteredReturns.length === 0 ? (
            <EmptyState activeTab={activeTab} />
          ) : (
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-50 text-slate-500 text-xs uppercase tracking-wider">
                  <th className="px-6 py-3 font-semibold">Order & Products</th>
                  <th className="px-6 py-3 font-semibold">Customer</th>
                  <th className="px-6 py-3 font-semibold">Type / Reason</th>
                  <th className="px-6 py-3 font-semibold text-center">Status</th>
                  <th className="px-6 py-3 font-semibold text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredReturns.map((order) => {
                  const req = order.returnRequest;
                  const statusConfig = STATUS_CONFIG[req.status] || STATUS_CONFIG.pending;
                  const StatusIcon = statusConfig.icon;

                  return (
                    <tr key={order._id} className="hover:bg-slate-50 transition-colors group">
                      {/* Order & Products */}
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-3">
                          <div className="flex -space-x-2">
                            {order.orderItems?.slice(0, 2).map((item, i) => (
                              <div key={i} className="h-10 w-10 rounded-lg bg-slate-100 border-2 border-white p-1 overflow-hidden flex-shrink-0 shadow-sm">
                                <img src={item.image} alt={item.name} className="h-full w-full object-contain" />
                              </div>
                            ))}
                            {order.orderItems?.length > 2 && (
                              <div className="h-10 w-10 rounded-lg bg-slate-200 border-2 border-white flex items-center justify-center text-[10px] font-bold text-slate-600 flex-shrink-0 shadow-sm">
                                +{order.orderItems.length - 2}
                              </div>
                            )}
                          </div>
                          <div className="min-w-0">
                            <p className="font-bold text-slate-900 text-sm font-mono">
                              #{order._id.slice(-6).toUpperCase()}
                            </p>
                            <p className="text-[10px] text-slate-500 mt-0.5">
                              {new Date(req.requestedAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })}
                            </p>
                          </div>
                        </div>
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

                      {/* Type / Reason */}
                      <td className="px-6 py-4">
                        <span className={`inline-block px-2 py-0.5 rounded-md text-[10px] font-bold mb-1 ${
                          req.requestType === 'return'
                            ? 'bg-blue-100 text-blue-700'
                            : 'bg-purple-100 text-purple-700'
                        }`}>
                          {req.requestType === 'return' ? 'Return' : 'Replace'}
                        </span>
                        <p className="text-xs text-slate-700 truncate max-w-[180px]" title={req.reason}>
                          {req.reason}
                        </p>
                      </td>

                      {/* Status */}
                      <td className="px-6 py-4 text-center">
                        <span className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[10px] font-bold border ${statusConfig.color}`}>
                          <StatusIcon className="h-2.5 w-2.5" />
                          {statusConfig.label}
                        </span>
                      </td>

                      {/* Action */}
                      <td className="px-6 py-4 text-right">
                        <button
                          onClick={() => openDetails(order)}
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold text-brand-600 bg-brand-50 hover:bg-brand-100 transition"
                        >
                          <Eye className="h-3.5 w-3.5" />
                          View
                          <ChevronRight className="h-3 w-3" />
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          )}
        </div>

        {/* Mobile Cards */}
        <div className="md:hidden p-4 space-y-3">
          {filteredReturns.length === 0 ? (
            <EmptyState activeTab={activeTab} />
          ) : (
            filteredReturns.map((order) => {
              const req = order.returnRequest;
              const statusConfig = STATUS_CONFIG[req.status] || STATUS_CONFIG.pending;
              const StatusIcon = statusConfig.icon;

              return (
                <div
                  key={order._id}
                  className="bg-white rounded-xl border border-slate-200 p-4 hover:shadow-md transition-all cursor-pointer"
                  onClick={() => openDetails(order)}
                >
                  {/* Header */}
                  <div className="flex items-start justify-between gap-2 mb-3">
                    <div>
                      <p className="font-bold text-slate-900 text-sm font-mono">
                        #{order._id.slice(-6).toUpperCase()}
                      </p>
                      <p className="text-[10px] text-slate-500 mt-0.5">
                        {new Date(req.requestedAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })}
                      </p>
                    </div>
                    <span className={`inline-flex items-center gap-1 px-2 py-1 rounded-full text-[10px] font-bold border ${statusConfig.color}`}>
                      <StatusIcon className="h-2.5 w-2.5" />
                      {statusConfig.label}
                    </span>
                  </div>

                  {/* Customer + Type */}
                  <div className="flex items-center gap-2 mb-3 pb-3 border-b border-slate-100">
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
                    <span className={`px-2 py-0.5 rounded-md text-[9px] font-bold flex-shrink-0 ${
                      req.requestType === 'return'
                        ? 'bg-blue-100 text-blue-700'
                        : 'bg-purple-100 text-purple-700'
                    }`}>
                      {req.requestType === 'return' ? 'Return' : 'Replace'}
                    </span>
                  </div>

                  {/* Reason */}
                  <p className="text-xs text-slate-600 line-clamp-2 mb-3">
                    <span className="font-semibold text-slate-700">Reason: </span>
                    {req.reason}
                  </p>

                  {/* Footer */}
                  <button className="w-full flex items-center justify-center gap-1.5 py-2 rounded-lg bg-brand-50 text-brand-600 text-xs font-bold hover:bg-brand-100 transition">
                    <Eye className="h-3.5 w-3.5" /> View Details
                  </button>
                </div>
              );
            })
          )}
        </div>
      </div>

      {/* ============ DETAIL MODAL ============ */}
      {selectedOrder && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm overflow-y-auto"
          onClick={() => setSelectedOrder(null)}
        >
          <div
            className="bg-white rounded-2xl shadow-2xl max-w-3xl w-full my-8 animate-fade-in-up"
            onClick={e => e.stopPropagation()}
          >
            {/* Header */}
            <div className="p-5 border-b border-slate-200 flex justify-between items-center sticky top-0 bg-white rounded-t-2xl z-10">
              <div className="flex items-center gap-3">
                <div className="p-2.5 rounded-xl bg-brand-100 text-brand-700">
                  <RotateCcw className="h-5 w-5" />
                </div>
                <div>
                  <h3 className="text-lg font-bold text-slate-900">
                    {selectedOrder.returnRequest.requestType === 'return' ? 'Return' : 'Replacement'} Request
                  </h3>
                  <p className="text-xs text-slate-500 font-mono">
                    Order #{selectedOrder._id.slice(-6).toUpperCase()}
                  </p>
                </div>
              </div>
              <button
                onClick={() => setSelectedOrder(null)}
                className="p-1.5 hover:bg-slate-100 rounded-lg transition"
                aria-label="Close"
              >
                <X className="h-5 w-5 text-slate-500" />
              </button>
            </div>

            <div className="p-5 space-y-5 max-h-[calc(100vh-200px)] overflow-y-auto">

              {/* Status Badge */}
              <div className="flex justify-center">
                {(() => {
                  const statusConfig = STATUS_CONFIG[selectedOrder.returnRequest.status] || STATUS_CONFIG.pending;
                  const StatusIcon = statusConfig.icon;
                  return (
                    <span className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-full text-sm font-bold border-2 ${statusConfig.color}`}>
                      <StatusIcon className="h-4 w-4" />
                      {statusConfig.label.toUpperCase()}
                    </span>
                  );
                })()}
              </div>

              {/* Customer Info */}
              <div className="bg-slate-50 rounded-xl p-4 border border-slate-200">
                <div className="flex items-center gap-3 mb-3 pb-3 border-b border-slate-200">
                  <div className="h-12 w-12 rounded-full bg-gradient-to-br from-brand-500 to-brand-700 text-white flex items-center justify-center font-bold text-base flex-shrink-0">
                    {selectedOrder.user?.name?.charAt(0)?.toUpperCase() || 'U'}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="font-bold text-slate-900 text-sm">
                      {selectedOrder.user?.name || 'Unknown'}
                    </p>
                    <p className="text-xs text-slate-500 truncate">
                      {selectedOrder.user?.email}
                    </p>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3 text-xs">
                  <div>
                    <p className="text-slate-500 font-semibold uppercase text-[10px]">Phone</p>
                    <p className="text-slate-900 font-semibold mt-0.5 flex items-center gap-1">
                      <Phone className="h-3 w-3 text-slate-400" />
                      {selectedOrder.shippingAddress?.phone || 'N/A'}
                    </p>
                  </div>
                  <div>
                    <p className="text-slate-500 font-semibold uppercase text-[10px]">Order Total</p>
                    <p className="text-slate-900 font-extrabold mt-0.5 flex items-center gap-1">
                      <IndianRupee className="h-3 w-3 text-slate-400" />
                      {selectedOrder.totalPrice?.toLocaleString()}
                    </p>
                  </div>
                  <div className="col-span-2">
                    <p className="text-slate-500 font-semibold uppercase text-[10px]">Requested On</p>
                    <p className="text-slate-900 font-semibold mt-0.5 flex items-center gap-1">
                      <Calendar className="h-3 w-3 text-slate-400" />
                      {new Date(selectedOrder.returnRequest.requestedAt).toLocaleString('en-IN', {
                        day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit'
                      })}
                    </p>
                  </div>
                </div>
              </div>

              {/* Reason */}
              <div>
                <div className="flex items-center gap-2 mb-2">
                  <AlertCircle className="h-4 w-4 text-amber-600" />
                  <p className="text-sm font-bold text-slate-800">Customer's Reason</p>
                </div>
                <div className="bg-amber-50 rounded-xl p-4 border border-amber-200">
                  <p className="text-sm text-slate-800 font-medium">{selectedOrder.returnRequest.reason}</p>
                  {selectedOrder.returnRequest.note && (
                    <p className="text-sm text-slate-600 mt-2 italic border-t border-amber-200 pt-2">
                      "{selectedOrder.returnRequest.note}"
                    </p>
                  )}
                </div>
              </div>

              {/* Evidence Photos */}
              {selectedOrder.returnRequest.evidenceImages?.length > 0 && (
                <div>
                  <div className="flex items-center gap-2 mb-2">
                    <ImageIcon className="h-4 w-4 text-brand-600" />
                    <p className="text-sm font-bold text-slate-800">
                      Evidence Photos ({selectedOrder.returnRequest.evidenceImages.length})
                    </p>
                  </div>
                  <div className="grid grid-cols-3 sm:grid-cols-4 gap-2">
                    {selectedOrder.returnRequest.evidenceImages.map((img, i) => (
                      <a
                        key={i}
                        href={img}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="aspect-square rounded-xl border-2 border-slate-200 overflow-hidden hover:border-brand-400 hover:scale-105 transition-all group relative"
                      >
                        <img src={img} className="h-full w-full object-cover" alt={`Evidence ${i + 1}`} />
                        <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 flex items-center justify-center transition">
                          <Eye className="h-5 w-5 text-white" />
                        </div>
                      </a>
                    ))}
                  </div>
                </div>
              )}

              {/* Order Items Preview */}
              <div>
                <p className="text-sm font-bold text-slate-800 mb-2 flex items-center gap-2">
                  <Package className="h-4 w-4 text-brand-600" />
                  Order Items ({selectedOrder.orderItems?.length || 0})
                </p>
                <div className="bg-slate-50 rounded-xl p-3 border border-slate-200 space-y-2 max-h-40 overflow-y-auto">
                  {selectedOrder.orderItems?.map((item, i) => (
                    <div key={i} className="flex items-center gap-3 p-2 bg-white rounded-lg border border-slate-100">
                      <div className="h-10 w-10 rounded-lg bg-slate-100 p-1 flex-shrink-0 overflow-hidden">
                        <img src={item.image} alt={item.name} className="h-full w-full object-contain" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-xs font-semibold text-slate-900 truncate">{item.name}</p>
                        <p className="text-[10px] text-slate-500">
                          Qty: {item.quantity} × ₹{item.unitPrice?.toLocaleString()}
                        </p>
                      </div>
                      <p className="text-xs font-bold text-slate-900 flex-shrink-0">
                        ₹{item.totalPrice?.toLocaleString()}
                      </p>
                    </div>
                  ))}
                </div>
              </div>

              {/* Action Section */}
              {selectedOrder.returnRequest.status === 'pending' ? (
                <div className="border-t-2 border-slate-200 pt-4">
                  <div className="flex items-center gap-2 mb-2">
                    <MessageSquare className="h-4 w-4 text-brand-600" />
                    <p className="text-sm font-bold text-slate-800">Admin Note (optional)</p>
                  </div>
                  <textarea
                    value={adminNote}
                    onChange={e => setAdminNote(e.target.value)}
                    rows={3}
                    placeholder="Add a note for the customer (e.g., 'Approved after verification')"
                    className="input mb-3 resize-none"
                  />
                  <div className="grid grid-cols-2 gap-2">
                    <button
                      onClick={() => handleAction(selectedOrder._id, 'reject')}
                      disabled={actionLoading}
                      className="flex items-center justify-center gap-2 py-3 rounded-xl bg-red-50 text-red-700 border-2 border-red-200 hover:bg-red-100 font-bold text-sm transition disabled:opacity-50"
                    >
                      {actionLoading ? (
                        <Loader2 className="h-4 w-4 animate-spin" />
                      ) : (
                        <><XCircle className="h-4 w-4" /> Reject</>
                      )}
                    </button>
                    <button
                      onClick={() => handleAction(selectedOrder._id, 'approve')}
                      disabled={actionLoading}
                      className="flex items-center justify-center gap-2 py-3 rounded-xl bg-green-600 text-white hover:bg-green-700 font-bold text-sm transition shadow-sm disabled:opacity-50"
                    >
                      {actionLoading ? (
                        <Loader2 className="h-4 w-4 animate-spin" />
                      ) : (
                        <><CheckCircle2 className="h-4 w-4" /> Approve</>
                      )}
                    </button>
                  </div>
                </div>
              ) : (
                <div className={`rounded-xl p-4 border-2 ${
                  selectedOrder.returnRequest.status === 'approved'
                    ? 'bg-green-50 border-green-200'
                    : 'bg-red-50 border-red-200'
                }`}>
                  <div className="flex items-start gap-3">
                    {selectedOrder.returnRequest.status === 'approved' ? (
                      <CheckCircle2 className="h-6 w-6 text-green-600 flex-shrink-0" />
                    ) : (
                      <XCircle className="h-6 w-6 text-red-600 flex-shrink-0" />
                    )}
                    <div className="flex-1">
                      <p className={`font-bold capitalize ${
                        selectedOrder.returnRequest.status === 'approved' ? 'text-green-900' : 'text-red-900'
                      }`}>
                        Request {selectedOrder.returnRequest.status}
                      </p>
                      {selectedOrder.returnRequest.reviewedAt && (
                        <p className={`text-xs mt-0.5 ${
                          selectedOrder.returnRequest.status === 'approved' ? 'text-green-600' : 'text-red-600'
                        }`}>
                          Reviewed on {new Date(selectedOrder.returnRequest.reviewedAt).toLocaleString('en-IN', {
                            day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit'
                          })}
                        </p>
                      )}
                      {selectedOrder.returnRequest.adminNote && (
                        <p className={`text-sm mt-2 p-2 rounded-lg ${
                          selectedOrder.returnRequest.status === 'approved'
                            ? 'bg-green-100 text-green-800'
                            : 'bg-red-100 text-red-800'
                        }`}>
                          <strong>Admin Note:</strong> {selectedOrder.returnRequest.adminNote}
                        </p>
                      )}
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

// ============================================================
// Empty State Component
// ============================================================
const EmptyState = ({ activeTab }) => (
  <div className="text-center py-16 px-4">
    <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-slate-100 mb-4">
      <RotateCcw className="h-8 w-8 text-slate-300" />
    </div>
    <h3 className="font-bold text-slate-900 mb-1">
      {activeTab === 'all' ? 'No return requests yet' :
       activeTab === 'pending' ? 'No pending requests' :
       activeTab === 'approved' ? 'No approved requests' :
       'No rejected requests'}
    </h3>
    <p className="text-sm text-slate-500 max-w-sm mx-auto">
      {activeTab === 'all'
        ? 'Return and replacement requests from customers will appear here.'
        : 'Switch tabs to view other requests.'}
    </p>
  </div>
);

export default AdminReturns;