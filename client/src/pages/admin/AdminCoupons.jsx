import { useEffect, useState } from 'react';
import {
  Plus, Trash2, Loader2, Tag, Copy, Check, X, Calendar,
  Percent, IndianRupee, AlertCircle, Save, CheckCircle2, XCircle,
  Clock, TrendingUp
} from 'lucide-react';
import api from '../../api/axios.js';

const AdminCoupons = () => {
  const [coupons, setCoupons] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isAdding, setIsAdding] = useState(false);
  const [saving, setSaving] = useState(false);
  const [deletingId, setDeletingId] = useState(null);
  const [copiedId, setCopiedId] = useState(null);
  const [activeTab, setActiveTab] = useState('all');

  const [formData, setFormData] = useState({
    code: '',
    discountType: 'percentage',
    discountValue: '',
    minOrderValue: 0,
    maxDiscount: '',
    expiryDate: '',
  });

  const fetchCoupons = async () => {
    try {
      const { data } = await api.get('/coupons');
      setCoupons(data.data.coupons);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchCoupons(); }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      await api.post('/coupons', formData);
      setIsAdding(false);
      setFormData({
        code: '', discountType: 'percentage', discountValue: '',
        minOrderValue: 0, maxDiscount: '', expiryDate: ''
      });
      fetchCoupons();
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to create coupon');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this coupon? This cannot be undone.')) return;
    setDeletingId(id);
    try {
      await api.delete(`/coupons/${id}`);
      setCoupons(coupons.filter(c => c._id !== id));
    } catch (err) {
      alert('Failed to delete coupon');
    } finally {
      setDeletingId(null);
    }
  };

  const handleCopy = (code, id) => {
    navigator.clipboard.writeText(code);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  // Helpers
  const isExpired = (date) => new Date(date) < new Date();
  const isExpiringSoon = (date) => {
    const diff = new Date(date) - new Date();
    const days = diff / (1000 * 60 * 60 * 24);
    return days > 0 && days <= 7;
  };

  // Filtering
  const filteredCoupons = coupons.filter(c => {
    const expired = isExpired(c.expiryDate);
    if (activeTab === 'active') return !expired;
    if (activeTab === 'expired') return expired;
    return true;
  });

  // Stats
  const totalCount = coupons.length;
  const activeCount = coupons.filter(c => !isExpired(c.expiryDate)).length;
  const expiredCount = coupons.filter(c => isExpired(c.expiryDate)).length;
  const expiringSoonCount = coupons.filter(c =>
    isExpiringSoon(c.expiryDate) && !isExpired(c.expiryDate)
  ).length;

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
            {[1, 2, 3, 4].map(i => (
              <div key={i} className="h-14 bg-slate-100 rounded-lg animate-pulse" />
            ))}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">

      {/* ============ STATS CARDS ============ */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 sm:gap-4">
        <div className="bg-white rounded-xl border border-slate-200 p-4 sm:p-5 flex items-center gap-3 hover:shadow-md transition-all">
          <div className="p-2.5 rounded-xl bg-brand-50 text-brand-600 flex-shrink-0">
            <Tag className="h-5 w-5 sm:h-6 sm:w-6" />
          </div>
          <div className="min-w-0">
            <p className="text-[10px] sm:text-xs font-semibold text-slate-500 uppercase tracking-wide">Total</p>
            <p className="text-xl sm:text-2xl font-extrabold text-slate-900 mt-0.5">{totalCount}</p>
          </div>
        </div>
        <div className="bg-white rounded-xl border border-slate-200 p-4 sm:p-5 flex items-center gap-3 hover:shadow-md transition-all">
          <div className="p-2.5 rounded-xl bg-green-50 text-green-600 flex-shrink-0">
            <CheckCircle2 className="h-5 w-5 sm:h-6 sm:w-6" />
          </div>
          <div className="min-w-0">
            <p className="text-[10px] sm:text-xs font-semibold text-slate-500 uppercase tracking-wide">Active</p>
            <p className="text-xl sm:text-2xl font-extrabold text-green-700 mt-0.5">{activeCount}</p>
          </div>
        </div>
        <div className="bg-white rounded-xl border border-slate-200 p-4 sm:p-5 flex items-center gap-3 hover:shadow-md transition-all">
          <div className="p-2.5 rounded-xl bg-amber-50 text-amber-600 flex-shrink-0">
            <Clock className="h-5 w-5 sm:h-6 sm:w-6" />
          </div>
          <div className="min-w-0">
            <p className="text-[10px] sm:text-xs font-semibold text-slate-500 uppercase tracking-wide">Expiring</p>
            <p className="text-xl sm:text-2xl font-extrabold text-amber-700 mt-0.5">{expiringSoonCount}</p>
          </div>
        </div>
        <div className="bg-white rounded-xl border border-slate-200 p-4 sm:p-5 flex items-center gap-3 hover:shadow-md transition-all">
          <div className="p-2.5 rounded-xl bg-red-50 text-red-500 flex-shrink-0">
            <XCircle className="h-5 w-5 sm:h-6 sm:w-6" />
          </div>
          <div className="min-w-0">
            <p className="text-[10px] sm:text-xs font-semibold text-slate-500 uppercase tracking-wide">Expired</p>
            <p className="text-xl sm:text-2xl font-extrabold text-red-700 mt-0.5">{expiredCount}</p>
          </div>
        </div>
      </div>

      {/* ============ MAIN CARD ============ */}
      <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">

        {/* Header */}
        <div className="p-5 sm:p-6 border-b border-slate-200 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
          <div>
            <h2 className="text-xl font-bold text-slate-900 flex items-center gap-2">
              <Tag className="h-5 w-5 text-brand-600" />
              Manage Coupons
            </h2>
            <p className="text-sm text-slate-500 mt-1">Create and manage discount coupons</p>
          </div>
          <button
            onClick={() => setIsAdding(true)}
            className="btn-primary flex items-center gap-2 text-sm"
          >
            <Plus className="h-4 w-4" /> Create Coupon
          </button>
        </div>

        {/* Tabs */}
        <div className="px-5 sm:px-6 py-3 border-b border-slate-200 bg-slate-50/50 overflow-x-auto">
          <div className="flex gap-1">
            {[
              { key: 'all', label: 'All Coupons', count: totalCount },
              { key: 'active', label: 'Active', count: activeCount },
              { key: 'expired', label: 'Expired', count: expiredCount },
            ].map(tab => (
              <button
                key={tab.key}
                onClick={() => setActiveTab(tab.key)}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all whitespace-nowrap ${
                  activeTab === tab.key
                    ? 'bg-brand-600 text-white shadow-sm'
                    : 'text-slate-600 hover:bg-white'
                }`}
              >
                {tab.label}
                <span className={`text-[10px] font-bold px-1.5 py-0.5 rounded-full ${
                  activeTab === tab.key
                    ? 'bg-white/20 text-white'
                    : 'bg-slate-200 text-slate-600'
                }`}>
                  {tab.count}
                </span>
              </button>
            ))}
          </div>
        </div>

        {/* Table (Desktop) */}
        <div className="hidden md:block overflow-x-auto">
          {filteredCoupons.length === 0 ? (
            <EmptyState onAdd={() => setIsAdding(true)} activeTab={activeTab} />
          ) : (
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-50 text-slate-500 text-xs uppercase tracking-wider">
                  <th className="px-6 py-3 font-semibold">Coupon Code</th>
                  <th className="px-6 py-3 font-semibold">Discount</th>
                  <th className="px-6 py-3 font-semibold">Min Order</th>
                  <th className="px-6 py-3 font-semibold">Expiry</th>
                  <th className="px-6 py-3 font-semibold text-center">Status</th>
                  <th className="px-6 py-3 font-semibold text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredCoupons.map((c) => {
                  const expired = isExpired(c.expiryDate);
                  const expiringSoon = isExpiringSoon(c.expiryDate);

                  return (
                    <tr key={c._id} className="hover:bg-slate-50 transition-colors group">
                      {/* Code with copy */}
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-2">
                          <code className="font-mono font-bold text-sm text-slate-900 bg-slate-100 px-2.5 py-1 rounded-lg">
                            {c.code}
                          </code>
                          <button
                            onClick={() => handleCopy(c.code, c._id)}
                            className="p-1.5 text-slate-400 hover:text-brand-600 hover:bg-brand-50 rounded-lg transition"
                            title="Copy code"
                          >
                            {copiedId === c._id ? (
                              <Check className="h-3.5 w-3.5 text-green-600" />
                            ) : (
                              <Copy className="h-3.5 w-3.5" />
                            )}
                          </button>
                        </div>
                      </td>

                      {/* Discount */}
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-2">
                          <div className={`p-1.5 rounded-lg ${
                            c.discountType === 'percentage'
                              ? 'bg-purple-100 text-purple-600'
                              : 'bg-amber-100 text-amber-600'
                          }`}>
                            {c.discountType === 'percentage'
                              ? <Percent className="h-3 w-3" />
                              : <IndianRupee className="h-3 w-3" />
                            }
                          </div>
                          <div>
                            <p className="font-bold text-slate-900 text-sm">
                              {c.discountType === 'percentage'
                                ? `${c.discountValue}% OFF`
                                : `₹${c.discountValue} OFF`
                              }
                            </p>
                            {c.maxDiscount && (
                              <p className="text-[10px] text-slate-500">
                                Max ₹{c.maxDiscount}
                              </p>
                            )}
                          </div>
                        </div>
                      </td>

                      {/* Min Order */}
                      <td className="px-6 py-4 text-sm text-slate-600">
                        ₹{c.minOrderValue.toLocaleString()}
                      </td>

                      {/* Expiry */}
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-1.5 text-sm">
                          <Calendar className="h-3.5 w-3.5 text-slate-400" />
                          <span className={expired ? 'text-red-600 font-semibold' : expiringSoon ? 'text-amber-600 font-semibold' : 'text-slate-600'}>
                            {new Date(c.expiryDate).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}
                          </span>
                        </div>
                        {expiringSoon && !expired && (
                          <p className="text-[10px] text-amber-600 font-semibold mt-0.5">⏳ Expiring soon</p>
                        )}
                      </td>

                      {/* Status */}
                      <td className="px-6 py-4 text-center">
                        <span className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-bold ${
                          expired
                            ? 'bg-red-100 text-red-700'
                            : 'bg-green-100 text-green-700'
                        }`}>
                          {expired ? (
                            <><XCircle className="h-3 w-3" /> Expired</>
                          ) : (
                            <><CheckCircle2 className="h-3 w-3" /> Active</>
                          )}
                        </span>
                      </td>

                      {/* Action */}
                      <td className="px-6 py-4 text-right">
                        <button
                          onClick={() => handleDelete(c._id)}
                          disabled={deletingId === c._id}
                          className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition opacity-60 group-hover:opacity-100 disabled:opacity-50"
                          title="Delete coupon"
                        >
                          {deletingId === c._id ? (
                            <Loader2 className="h-4 w-4 animate-spin" />
                          ) : (
                            <Trash2 className="h-4 w-4" />
                          )}
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          )}
        </div>

        {/* Cards (Mobile) */}
        <div className="md:hidden p-4 space-y-3">
          {filteredCoupons.length === 0 ? (
            <EmptyState onAdd={() => setIsAdding(true)} activeTab={activeTab} />
          ) : (
            filteredCoupons.map(c => {
              const expired = isExpired(c.expiryDate);
              const expiringSoon = isExpiringSoon(c.expiryDate);

              return (
                <div key={c._id} className={`bg-white rounded-xl border-2 p-4 ${
                  expired ? 'border-slate-200 bg-slate-50/50' : 'border-slate-200'
                }`}>
                  {/* Header */}
                  <div className="flex items-start justify-between gap-2 mb-3">
                    <div className="flex items-center gap-2">
                      <code className="font-mono font-bold text-sm text-slate-900 bg-slate-100 px-2.5 py-1 rounded-lg">
                        {c.code}
                      </code>
                      <button
                        onClick={() => handleCopy(c.code, c._id)}
                        className="p-1.5 text-slate-400 hover:text-brand-600 rounded-lg transition"
                      >
                        {copiedId === c._id ? (
                          <Check className="h-3.5 w-3.5 text-green-600" />
                        ) : (
                          <Copy className="h-3.5 w-3.5" />
                        )}
                      </button>
                    </div>
                    <span className={`inline-flex items-center gap-1 px-2 py-1 rounded-full text-[10px] font-bold ${
                      expired ? 'bg-red-100 text-red-700' : 'bg-green-100 text-green-700'
                    }`}>
                      {expired ? 'Expired' : 'Active'}
                    </span>
                  </div>

                  {/* Discount */}
                  <div className={`rounded-xl p-3 mb-3 ${
                    expired ? 'bg-slate-100' : 'bg-gradient-to-r from-brand-50 to-purple-50'
                  }`}>
                    <p className={`text-lg font-extrabold ${expired ? 'text-slate-500' : 'text-brand-700'}`}>
                      {c.discountType === 'percentage'
                        ? `${c.discountValue}% OFF`
                        : `₹${c.discountValue} OFF`
                      }
                    </p>
                    {c.maxDiscount && (
                      <p className="text-[10px] text-slate-500 font-semibold">
                        Max ₹{c.maxDiscount}
                      </p>
                    )}
                  </div>

                  {/* Details */}
                  <div className="grid grid-cols-2 gap-2 text-xs mb-3">
                    <div>
                      <p className="text-slate-500 text-[10px] uppercase font-semibold">Min Order</p>
                      <p className="font-bold text-slate-900">₹{c.minOrderValue.toLocaleString()}</p>
                    </div>
                    <div>
                      <p className="text-slate-500 text-[10px] uppercase font-semibold">Expiry</p>
                      <p className={`font-bold ${
                        expired ? 'text-red-600' : expiringSoon ? 'text-amber-600' : 'text-slate-900'
                      }`}>
                        {new Date(c.expiryDate).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })}
                      </p>
                    </div>
                  </div>

                  {/* Delete */}
                  <button
                    onClick={() => handleDelete(c._id)}
                    disabled={deletingId === c._id}
                    className="w-full flex items-center justify-center gap-1.5 py-2 rounded-lg bg-red-50 text-red-600 hover:bg-red-100 text-xs font-bold transition disabled:opacity-50"
                  >
                    {deletingId === c._id ? (
                      <><Loader2 className="h-3.5 w-3.5 animate-spin" /> Deleting...</>
                    ) : (
                      <><Trash2 className="h-3.5 w-3.5" /> Delete Coupon</>
                    )}
                  </button>
                </div>
              );
            })
          )}
        </div>
      </div>

      {/* ============ MODAL ============ */}
      {isAdding && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm overflow-y-auto"
          onClick={() => setIsAdding(false)}
        >
          <div
            className="bg-white rounded-2xl shadow-2xl w-full max-w-lg my-8 animate-fade-in-up"
            onClick={e => e.stopPropagation()}
          >
            {/* Header */}
            <div className="p-5 border-b border-slate-200 flex justify-between items-center sticky top-0 bg-white rounded-t-2xl z-10">
              <div className="flex items-center gap-2.5">
                <div className="p-2 rounded-lg bg-brand-50 text-brand-600">
                  <Tag className="h-4 w-4" />
                </div>
                <div>
                  <h3 className="text-base font-bold text-slate-900">Create New Coupon</h3>
                  <p className="text-xs text-slate-500">Add a discount coupon for customers</p>
                </div>
              </div>
              <button
                onClick={() => setIsAdding(false)}
                className="p-1.5 hover:bg-slate-100 rounded-lg transition"
                aria-label="Close"
              >
                <X className="h-5 w-5 text-slate-500" />
              </button>
            </div>

            {/* Form */}
            <form onSubmit={handleSubmit} className="p-5 space-y-4 max-h-[calc(100vh-200px)] overflow-y-auto">

              {/* Code */}
              <div>
                <label className="label">Coupon Code <span className="text-red-500">*</span></label>
                <input
                  required
                  value={formData.code}
                  onChange={e => setFormData({ ...formData, code: e.target.value.toUpperCase() })}
                  className="input font-mono uppercase"
                  placeholder="e.g. WELCOME10"
                  autoFocus
                />
                <p className="text-[10px] text-slate-500 mt-1">Letters & numbers only, no spaces</p>
              </div>

              {/* Discount Type + Value */}
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="label">Type <span className="text-red-500">*</span></label>
                  <select
                    value={formData.discountType}
                    onChange={e => setFormData({ ...formData, discountType: e.target.value })}
                    className="input"
                  >
                    <option value="percentage">Percentage (%)</option>
                    <option value="flat">Flat (₹)</option>
                  </select>
                </div>
                <div>
                  <label className="label">Value <span className="text-red-500">*</span></label>
                  <input
                    required
                    type="number"
                    min="1"
                    value={formData.discountValue}
                    onChange={e => setFormData({ ...formData, discountValue: e.target.value })}
                    className="input"
                    placeholder={formData.discountType === 'percentage' ? '10' : '500'}
                  />
                </div>
              </div>

              {/* Min Order + Max Discount */}
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="label">Min Order (₹) <span className="text-red-500">*</span></label>
                  <input
                    required
                    type="number"
                    min="0"
                    value={formData.minOrderValue}
                    onChange={e => setFormData({ ...formData, minOrderValue: e.target.value })}
                    className="input"
                    placeholder="0"
                  />
                </div>
                <div>
                  <label className="label">
                    Max Discount <span className="text-xs font-normal text-slate-400">(optional)</span>
                  </label>
                  <input
                    type="number"
                    min="0"
                    value={formData.maxDiscount}
                    onChange={e => setFormData({ ...formData, maxDiscount: e.target.value })}
                    className="input"
                    placeholder={formData.discountType === 'percentage' ? '500' : ''}
                    disabled={formData.discountType === 'flat'}
                  />
                </div>
              </div>

              {/* Expiry */}
              <div>
                <label className="label">Expiry Date <span className="text-red-500">*</span></label>
                <input
                  required
                  type="date"
                  value={formData.expiryDate}
                  onChange={e => setFormData({ ...formData, expiryDate: e.target.value })}
                  className="input"
                  min={new Date().toISOString().split('T')[0]}
                />
              </div>

              {/* Info Note */}
              <div className="flex items-start gap-2 p-3 bg-blue-50 border border-blue-100 rounded-lg text-xs text-blue-800">
                <AlertCircle className="h-4 w-4 flex-shrink-0 mt-0.5" />
                <span>
                  {formData.discountType === 'percentage'
                    ? 'Percentage coupons can have a max discount cap to limit savings.'
                    : 'Flat coupons give fixed ₹ discount regardless of order value.'}
                </span>
              </div>

              {/* Actions */}
              <div className="flex justify-end gap-2 pt-3 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setIsAdding(false)}
                  className="btn-outline text-sm"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="btn-primary text-sm flex items-center gap-2"
                >
                  {saving ? (
                    <><Loader2 className="h-4 w-4 animate-spin" /> Saving...</>
                  ) : (
                    <><Save className="h-4 w-4" /> Create Coupon</>
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

// ============================================================
// Empty State Component
// ============================================================
const EmptyState = ({ onAdd, activeTab }) => (
  <div className="text-center py-16 px-4">
    <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-slate-100 mb-4">
      <Tag className="h-8 w-8 text-slate-300" />
    </div>
    <h3 className="font-bold text-slate-900 mb-1">
      {activeTab === 'all' ? 'No coupons yet' :
       activeTab === 'active' ? 'No active coupons' :
       'No expired coupons'}
    </h3>
    <p className="text-sm text-slate-500 mb-5 max-w-sm mx-auto">
      {activeTab === 'all'
        ? 'Create your first coupon to offer discounts and attract more customers.'
        : 'Switch tabs or create a new coupon to get started.'}
    </p>
    {activeTab === 'all' && (
      <button onClick={onAdd} className="btn-primary text-sm inline-flex items-center gap-2">
        <Plus className="h-4 w-4" /> Create Your First Coupon
      </button>
    )}
  </div>
);

export default AdminCoupons;