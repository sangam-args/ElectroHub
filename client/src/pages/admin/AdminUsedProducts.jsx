import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Plus, Edit, Trash2, Loader2, Search, Smartphone, Laptop,
  Package, CheckCircle2, XCircle, Download, Eye, Battery,
  Tag, AlertCircle, Image as ImageIcon, Hash
} from 'lucide-react';
import api from '../../api/axios.js';

const CONDITION_COLORS = {
  'Like New': 'bg-green-100 text-green-700 border-green-200',
  'Excellent': 'bg-blue-100 text-blue-700 border-blue-200',
  'Good': 'bg-amber-100 text-amber-700 border-amber-200',
  'Fair': 'bg-orange-100 text-orange-700 border-orange-200',
};

const AdminUsedProducts = () => {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [deletingId, setDeletingId] = useState(null);
  const [activeTab, setActiveTab] = useState('all');

  const fetchProducts = async () => {
    try {
      const { data } = await api.get('/used-products/admin/all');
      setProducts(data.data.products);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProducts();
  }, []);

  const handleDelete = async (id, title) => {
    if (!window.confirm(`Deactivate "${title}"? This will hide it from the store.`)) return;
    setDeletingId(id);
    try {
      await api.delete(`/used-products/${id}`);
      setProducts(products.map(p => p._id === id ? { ...p, isActive: false } : p));
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to deactivate device');
    } finally {
      setDeletingId(null);
    }
  };

  // Filtering
  const filteredProducts = products.filter(p => {
    // Search
    if (searchTerm) {
      const q = searchTerm.toLowerCase();
      const matches =
        p.title.toLowerCase().includes(q) ||
        p.model.toLowerCase().includes(q) ||
        p.brand?.name?.toLowerCase().includes(q);
      if (!matches) return false;
    }

    // Tab filters
    if (activeTab === 'all') return true;
    if (activeTab === 'mobile') return p.deviceType === 'Mobile';
    if (activeTab === 'laptop') return p.deviceType === 'Laptop';
    if (activeTab === 'active') return p.isActive && !p.isSold;
    if (activeTab === 'sold') return p.isSold;
    if (activeTab === 'inactive') return !p.isActive;
    return true;
  });

  // Stats
  const totalCount = products.length;
  const mobileCount = products.filter(p => p.deviceType === 'Mobile').length;
  const laptopCount = products.filter(p => p.deviceType === 'Laptop').length;
  const soldCount = products.filter(p => p.isSold).length;
  const activeCount = products.filter(p => p.isActive && !p.isSold).length;
  const inactiveCount = products.filter(p => !p.isActive).length;

  const getTabCount = (key) => {
    if (key === 'all') return totalCount;
    if (key === 'mobile') return mobileCount;
    if (key === 'laptop') return laptopCount;
    if (key === 'active') return activeCount;
    if (key === 'sold') return soldCount;
    if (key === 'inactive') return inactiveCount;
    return 0;
  };

  // Export CSV
  const handleExportCSV = () => {
    const headers = ['Title', 'Type', 'Brand', 'Model', 'Condition', 'Battery Health', 'Price (₹)', 'MRP (₹)', 'Status'];
    const rows = filteredProducts.map(p => [
      p.title,
      p.deviceType,
      p.brand?.name || '',
      p.model,
      p.condition,
      p.batteryHealth || 'N/A',
      p.price,
      p.mrp,
      p.isSold ? 'Sold' : p.isActive ? 'Active' : 'Inactive',
    ]);

    const csv = [
      headers.join(','),
      ...rows.map(r => r.map(v => `"${v}"`).join(','))
    ].join('\n');

    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.download = `used_products_${new Date().toISOString().split('T')[0]}.csv`;
    link.click();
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
            {[1, 2, 3, 4].map(i => (
              <div key={i} className="h-20 bg-slate-100 rounded-lg animate-pulse" />
            ))}
          </div>
        </div>
      </div>
    );
  }

  const tabs = [
    { key: 'all', label: 'All Devices' },
    { key: 'mobile', label: 'Mobiles' },
    { key: 'laptop', label: 'Laptops' },
    { key: 'active', label: 'Active' },
    { key: 'sold', label: 'Sold' },
    { key: 'inactive', label: 'Inactive' },
  ];

  return (
    <div className="space-y-6">

      {/* ============ STATS CARDS ============ */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        <div className="bg-white rounded-xl border border-slate-200 p-4 sm:p-5 hover:shadow-md transition-all">
          <div className="flex items-center gap-2.5 mb-3">
            <div className="p-2 rounded-xl bg-brand-50 text-brand-600 flex-shrink-0">
              <Package className="h-4 w-4 sm:h-5 sm:w-5" />
            </div>
            <p className="text-[10px] sm:text-xs font-semibold text-slate-500 uppercase tracking-wide">
              Total Devices
            </p>
          </div>
          <p className="text-xl sm:text-2xl font-extrabold text-slate-900">{totalCount}</p>
          <p className="text-[10px] sm:text-xs text-slate-500 mt-1">
            {activeCount} active · {inactiveCount} inactive
          </p>
        </div>

        <div className="bg-white rounded-xl border border-slate-200 p-4 sm:p-5 hover:shadow-md transition-all">
          <div className="flex items-center gap-2.5 mb-3">
            <div className="p-2 rounded-xl bg-blue-50 text-blue-600 flex-shrink-0">
              <Smartphone className="h-4 w-4 sm:h-5 sm:w-5" />
            </div>
            <p className="text-[10px] sm:text-xs font-semibold text-slate-500 uppercase tracking-wide">
              Mobiles
            </p>
          </div>
          <p className="text-xl sm:text-2xl font-extrabold text-blue-700">{mobileCount}</p>
          <p className="text-[10px] sm:text-xs text-slate-500 mt-1">Pre-owned phones</p>
        </div>

        <div className="bg-white rounded-xl border border-slate-200 p-4 sm:p-5 hover:shadow-md transition-all">
          <div className="flex items-center gap-2.5 mb-3">
            <div className="p-2 rounded-xl bg-purple-50 text-purple-600 flex-shrink-0">
              <Laptop className="h-4 w-4 sm:h-5 sm:w-5" />
            </div>
            <p className="text-[10px] sm:text-xs font-semibold text-slate-500 uppercase tracking-wide">
              Laptops
            </p>
          </div>
          <p className="text-xl sm:text-2xl font-extrabold text-purple-700">{laptopCount}</p>
          <p className="text-[10px] sm:text-xs text-slate-500 mt-1">Pre-owned laptops</p>
        </div>

        <div className="bg-white rounded-xl border border-slate-200 p-4 sm:p-5 hover:shadow-md transition-all">
          <div className="flex items-center gap-2.5 mb-3">
            <div className="p-2 rounded-xl bg-red-50 text-red-500 flex-shrink-0">
              <XCircle className="h-4 w-4 sm:h-5 sm:w-5" />
            </div>
            <p className="text-[10px] sm:text-xs font-semibold text-slate-500 uppercase tracking-wide">
              Sold
            </p>
          </div>
          <p className="text-xl sm:text-2xl font-extrabold text-red-700">{soldCount}</p>
          <p className="text-[10px] sm:text-xs text-slate-500 mt-1">Already sold</p>
        </div>
      </div>

      {/* ============ MAIN CARD ============ */}
      <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">

        {/* Header */}
        <div className="p-5 sm:p-6 border-b border-slate-200 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
          <div>
            <h2 className="text-xl font-bold text-slate-900 flex items-center gap-2">
              <Package className="h-5 w-5 text-brand-600" />
              Manage Second-Hand Devices
            </h2>
            <p className="text-sm text-slate-500 mt-1">
              List and manage pre-owned mobiles and laptops
            </p>
          </div>

          <div className="flex items-center gap-2 w-full sm:w-auto">
            <div className="relative flex-1 sm:w-64">
              <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                placeholder="Search title, model, or brand..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="input pl-9 py-2 text-sm"
              />
            </div>
            <button
              onClick={handleExportCSV}
              disabled={filteredProducts.length === 0}
              className="btn-outline whitespace-nowrap flex items-center gap-2 text-sm"
            >
              <Download className="h-4 w-4" />
              <span className="hidden sm:inline">Export</span>
            </button>
            <Link
              to="/admin/used-products/new"
              className="btn-primary whitespace-nowrap flex items-center gap-2 text-sm"
            >
              <Plus className="h-4 w-4" /> Add
            </Link>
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
          {filteredProducts.length === 0 ? (
            <EmptyState activeTab={activeTab} hasSearch={!!searchTerm} />
          ) : (
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-50 text-slate-500 text-xs uppercase tracking-wider">
                  <th className="px-6 py-3 font-semibold">Device</th>
                  <th className="px-6 py-3 font-semibold">Type & Condition</th>
                  <th className="px-6 py-3 font-semibold text-right">Price</th>
                  <th className="px-6 py-3 font-semibold text-center">Battery</th>
                  <th className="px-6 py-3 font-semibold text-center">Status</th>
                  <th className="px-6 py-3 font-semibold text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredProducts.map((product) => {
                  const conditionClass = CONDITION_COLORS[product.condition] || 'bg-slate-100 text-slate-600 border-slate-200';
                  const batteryNum = Number(product.batteryHealth) || 0;
                  const batteryColor = batteryNum >= 80 ? 'green' : batteryNum >= 60 ? 'amber' : 'red';

                  return (
                    <tr key={product._id} className="hover:bg-slate-50 transition-colors group">

                      {/* Device */}
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-3">
                          <div className="h-14 w-14 rounded-xl bg-slate-100 border border-slate-200 overflow-hidden flex-shrink-0">
                            {product.images?.[0] ? (
                              <img
                                src={product.images[0]}
                                alt={product.title}
                                className="h-full w-full object-cover"
                                loading="lazy"
                              />
                            ) : (
                              <div className="h-full w-full flex items-center justify-center text-slate-300">
                                <ImageIcon className="h-5 w-5" />
                              </div>
                            )}
                          </div>
                          <div className="min-w-0">
                            <p className="font-bold text-slate-900 text-sm line-clamp-1 max-w-[220px]">
                              {product.title}
                            </p>
                            <p className="text-[10px] text-slate-500 mt-0.5">
                              {product.brand?.name} · {product.model}
                            </p>
                          </div>
                        </div>
                      </td>

                      {/* Type & Condition */}
                      <td className="px-6 py-4">
                        <div className="flex flex-col gap-1">
                          <span className="inline-flex items-center gap-1 text-xs font-semibold text-slate-700">
                            {product.deviceType === 'Mobile' ? (
                              <Smartphone className="h-3 w-3" />
                            ) : (
                              <Laptop className="h-3 w-3" />
                            )}
                            {product.deviceType}
                          </span>
                          <span className={`inline-flex items-center px-2 py-0.5 rounded-md text-[10px] font-bold border w-fit ${conditionClass}`}>
                            {product.condition}
                          </span>
                        </div>
                      </td>

                      {/* Price */}
                      <td className="px-6 py-4 text-right">
                        <p className="font-extrabold text-slate-900 text-sm">
                          ₹{product.price?.toLocaleString()}
                        </p>
                        {product.mrp && (
                          <p className="text-[10px] text-slate-400 line-through mt-0.5">
                            ₹{product.mrp.toLocaleString()}
                          </p>
                        )}
                      </td>

                      {/* Battery */}
                      <td className="px-6 py-4 text-center">
                        {batteryNum > 0 ? (
                          <div className="inline-flex items-center gap-1">
                            <Battery className={`h-3.5 w-3.5 text-${batteryColor}-600`} />
                            <span className={`text-xs font-bold text-${batteryColor}-700`}>
                              {batteryNum}%
                            </span>
                          </div>
                        ) : (
                          <span className="text-[10px] text-slate-400">—</span>
                        )}
                      </td>

                      {/* Status */}
                      <td className="px-6 py-4 text-center">
                        {product.isSold ? (
                          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[10px] font-bold bg-red-100 text-red-700">
                            <XCircle className="h-2.5 w-2.5" /> SOLD
                          </span>
                        ) : product.isActive ? (
                          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[10px] font-bold bg-green-100 text-green-700">
                            <CheckCircle2 className="h-2.5 w-2.5" /> Active
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[10px] font-bold bg-slate-200 text-slate-600">
                            <XCircle className="h-2.5 w-2.5" /> Inactive
                          </span>
                        )}
                      </td>

                      {/* Actions */}
                      <td className="px-6 py-4 text-right">
                        <div className="flex justify-end gap-1 opacity-60 group-hover:opacity-100 transition-opacity">
                          <Link
                            to={`/used-products/${product._id}`}
                            className="p-2 text-slate-600 hover:bg-slate-100 rounded-lg transition"
                            title="View on store"
                          >
                            <Eye className="h-4 w-4" />
                          </Link>
                          <Link
                            to={`/admin/used-products/edit/${product._id}`}
                            className="p-2 text-brand-600 hover:bg-brand-50 rounded-lg transition"
                            title="Edit"
                          >
                            <Edit className="h-4 w-4" />
                          </Link>
                          {product.isActive && (
                            <button
                              onClick={() => handleDelete(product._id, product.title)}
                              disabled={deletingId === product._id}
                              className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition disabled:opacity-50"
                              title="Deactivate"
                            >
                              {deletingId === product._id ? (
                                <Loader2 className="h-4 w-4 animate-spin" />
                              ) : (
                                <Trash2 className="h-4 w-4" />
                              )}
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          )}
        </div>

        {/* Mobile Cards */}
        <div className="lg:hidden p-4 space-y-3">
          {filteredProducts.length === 0 ? (
            <EmptyState activeTab={activeTab} hasSearch={!!searchTerm} />
          ) : (
            filteredProducts.map(product => {
              const conditionClass = CONDITION_COLORS[product.condition] || 'bg-slate-100 text-slate-600 border-slate-200';
              const batteryNum = Number(product.batteryHealth) || 0;
              const batteryColor = batteryNum >= 80 ? 'green' : batteryNum >= 60 ? 'amber' : 'red';

              return (
                <div
                  key={product._id}
                  className="bg-white rounded-xl border border-slate-200 p-4 hover:shadow-md transition-all"
                >
                  {/* Header */}
                  <div className="flex items-start gap-3 mb-3">
                    <div className="h-16 w-16 rounded-xl bg-slate-100 border border-slate-200 overflow-hidden flex-shrink-0">
                      {product.images?.[0] ? (
                        <img
                          src={product.images[0]}
                          alt={product.title}
                          className="h-full w-full object-cover"
                          loading="lazy"
                        />
                      ) : (
                        <div className="h-full w-full flex items-center justify-center text-slate-300">
                          <ImageIcon className="h-6 w-6" />
                        </div>
                      )}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="font-bold text-slate-900 text-sm line-clamp-2">
                        {product.title}
                      </p>
                      <p className="text-[10px] text-slate-500 mt-0.5">
                        {product.brand?.name} · {product.model}
                      </p>
                      <div className="flex items-center gap-1 mt-1.5 flex-wrap">
                        <span className={`inline-flex items-center px-1.5 py-0.5 rounded text-[9px] font-bold border ${conditionClass}`}>
                          {product.condition}
                        </span>
                        {product.isSold ? (
                          <span className="inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded bg-red-100 text-red-700 text-[9px] font-bold">
                            SOLD
                          </span>
                        ) : product.isActive ? (
                          <span className="inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded bg-green-100 text-green-700 text-[9px] font-bold">
                            Active
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded bg-slate-200 text-slate-600 text-[9px] font-bold">
                            Inactive
                          </span>
                        )}
                      </div>
                    </div>
                  </div>

                  {/* Stats Grid */}
                  <div className="grid grid-cols-3 gap-2 mb-3">
                    <div className="text-center p-2 rounded-lg bg-slate-50">
                      <p className="text-[9px] font-semibold text-slate-500 uppercase">Type</p>
                      <p className="text-[10px] font-bold text-slate-700 mt-0.5">
                        {product.deviceType}
                      </p>
                    </div>
                    <div className="text-center p-2 rounded-lg bg-green-50">
                      <p className="text-[9px] font-semibold text-green-600 uppercase">Price</p>
                      <p className="text-[11px] font-extrabold text-green-700 mt-0.5">
                        ₹{product.price?.toLocaleString()}
                      </p>
                    </div>
                    <div className={`text-center p-2 rounded-lg bg-${batteryColor === 'red' ? 'red' : batteryColor === 'amber' ? 'amber' : 'green'}-50`}>
                      <p className={`text-[9px] font-semibold text-${batteryColor === 'red' ? 'red' : batteryColor === 'amber' ? 'amber' : 'green'}-600 uppercase`}>Battery</p>
                      <p className={`text-[10px] font-extrabold text-${batteryColor === 'red' ? 'red' : batteryColor === 'amber' ? 'amber' : 'green'}-700 mt-0.5`}>
                        {batteryNum > 0 ? `${batteryNum}%` : '—'}
                      </p>
                    </div>
                  </div>

                  {/* Actions */}
                  <div className="flex gap-2">
                    <Link
                      to={`/admin/used-products/edit/${product._id}`}
                      className="flex-1 flex items-center justify-center gap-1.5 py-2 rounded-lg bg-brand-50 text-brand-600 hover:bg-brand-100 text-xs font-bold transition"
                    >
                      <Edit className="h-3.5 w-3.5" /> Edit
                    </Link>
                    {product.isActive && (
                      <button
                        onClick={() => handleDelete(product._id, product.title)}
                        disabled={deletingId === product._id}
                        className="flex-1 flex items-center justify-center gap-1.5 py-2 rounded-lg bg-red-50 text-red-600 hover:bg-red-100 text-xs font-bold transition disabled:opacity-50"
                      >
                        {deletingId === product._id ? (
                          <><Loader2 className="h-3.5 w-3.5 animate-spin" /> Deactivating</>
                        ) : (
                          <><Trash2 className="h-3.5 w-3.5" /> Deactivate</>
                        )}
                      </button>
                    )}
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
const EmptyState = ({ activeTab, hasSearch }) => (
  <div className="text-center py-16 px-4">
    <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-slate-100 mb-4">
      <Package className="h-8 w-8 text-slate-300" />
    </div>
    <h3 className="font-bold text-slate-900 mb-1">
      {hasSearch
        ? 'No matching devices'
        : activeTab === 'all'
        ? 'No used products yet'
        : activeTab === 'mobile'
        ? 'No used mobiles'
        : activeTab === 'laptop'
        ? 'No used laptops'
        : activeTab === 'active'
        ? 'No active devices'
        : activeTab === 'sold'
        ? 'No sold devices'
        : 'No inactive devices'}
    </h3>
    <p className="text-sm text-slate-500 max-w-sm mx-auto mb-5">
      {hasSearch
        ? 'Try a different search term.'
        : activeTab === 'all'
        ? 'Add your first second-hand device to get started.'
        : 'Switch tabs to view other devices.'}
    </p>
    {activeTab === 'all' && !hasSearch && (
      <Link to="/admin/used-products/new" className="btn-primary inline-flex items-center gap-2 text-sm">
        <Plus className="h-4 w-4" /> Add Your First Device
      </Link>
    )}
  </div>
);

export default AdminUsedProducts;