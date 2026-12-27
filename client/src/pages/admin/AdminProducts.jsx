import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Plus, Edit, Trash2, Loader2, Search, Star, Package, AlertTriangle,
  CheckCircle2, XCircle, Download, Eye, TrendingUp, IndianRupee,
  Image as ImageIcon, Sparkles
} from 'lucide-react';
import api from '../../api/axios.js';

const AdminProducts = () => {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [deletingId, setDeletingId] = useState(null);
  const [togglingId, setTogglingId] = useState(null);
  const [activeTab, setActiveTab] = useState('all');

  const fetchProducts = async () => {
    try {
      const { data } = await api.get('/admin/products');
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

  const handleDelete = async (id, name) => {
    if (!window.confirm(`Deactivate "${name}"? This is a soft delete — order history is preserved.`)) return;

    setDeletingId(id);
    try {
      await api.delete(`/products/${id}`);
      setProducts(products.map(p => p._id === id ? { ...p, isActive: false } : p));
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to delete product');
    } finally {
      setDeletingId(null);
    }
  };

  const handleToggleFeatured = async (product) => {
    setTogglingId(product._id);
    try {
      await api.put(`/products/${product._id}`, { isFeatured: !product.isFeatured });
      setProducts(products.map(p => p._id === product._id ? { ...p, isFeatured: !p.isFeatured } : p));
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to update featured status');
    } finally {
      setTogglingId(null);
    }
  };

  // Filter
  const filteredProducts = products.filter(p => {
    const matchesSearch =
      p.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      p.sku.toLowerCase().includes(searchTerm.toLowerCase());

    if (activeTab === 'active') return matchesSearch && p.isActive;
    if (activeTab === 'inactive') return matchesSearch && !p.isActive;
    if (activeTab === 'low-stock') return matchesSearch && p.stock < 10 && p.isActive;
    if (activeTab === 'featured') return matchesSearch && p.isFeatured;
    return matchesSearch;
  });

  // Stats
  const totalCount = products.length;
  const activeCount = products.filter(p => p.isActive).length;
  const lowStockCount = products.filter(p => p.stock < 10 && p.isActive).length;
  const featuredCount = products.filter(p => p.isFeatured).length;

  // Total inventory value
  const inventoryValue = products
    .filter(p => p.isActive)
    .reduce((sum, p) => sum + ((p.pricingSlabs[0]?.pricePerUnit || 0) * p.stock), 0);

  // Export CSV
  const handleExportCSV = () => {
    const headers = ['Name', 'SKU', 'Category', 'Brand', 'Stock', 'Price (₹)', 'Status', 'Featured'];
    const rows = filteredProducts.map(p => [
      p.name,
      p.sku,
      p.category?.name || '',
      p.brand?.name || '',
      p.stock,
      p.pricingSlabs[0]?.pricePerUnit || 0,
      p.isActive ? 'Active' : 'Inactive',
      p.isFeatured ? 'Yes' : 'No',
    ]);

    const csv = [
      headers.join(','),
      ...rows.map(r => r.map(v => `"${v}"`).join(','))
    ].join('\n');

    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.download = `products_${new Date().toISOString().split('T')[0]}.csv`;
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
            {[1, 2, 3, 4, 5].map(i => (
              <div key={i} className="h-16 bg-slate-100 rounded-lg animate-pulse" />
            ))}
          </div>
        </div>
      </div>
    );
  }

  const tabs = [
    { key: 'all', label: 'All', count: totalCount },
    { key: 'active', label: 'Active', count: activeCount },
    { key: 'inactive', label: 'Inactive', count: totalCount - activeCount },
    { key: 'low-stock', label: 'Low Stock', count: lowStockCount },
    { key: 'featured', label: 'Featured', count: featuredCount },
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
              Total Products
            </p>
          </div>
          <p className="text-xl sm:text-2xl font-extrabold text-slate-900">{totalCount}</p>
          <p className="text-[10px] sm:text-xs text-slate-500 mt-1">
            {activeCount} active · {totalCount - activeCount} inactive
          </p>
        </div>

        <div className="bg-white rounded-xl border border-slate-200 p-4 sm:p-5 hover:shadow-md transition-all">
          <div className="flex items-center gap-2.5 mb-3">
            <div className="p-2 rounded-xl bg-green-50 text-green-600 flex-shrink-0">
              <IndianRupee className="h-4 w-4 sm:h-5 sm:w-5" />
            </div>
            <p className="text-[10px] sm:text-xs font-semibold text-slate-500 uppercase tracking-wide">
              Inventory Value
            </p>
          </div>
          <p className="text-xl sm:text-2xl font-extrabold text-green-700">
            ₹{inventoryValue.toLocaleString()}
          </p>
          <p className="text-[10px] sm:text-xs text-slate-500 mt-1">
            Active products only
          </p>
        </div>

        <div className="bg-white rounded-xl border border-slate-200 p-4 sm:p-5 hover:shadow-md transition-all">
          <div className="flex items-center gap-2.5 mb-3">
            <div className="p-2 rounded-xl bg-amber-50 text-amber-600 flex-shrink-0">
              <AlertTriangle className="h-4 w-4 sm:h-5 sm:w-5" />
            </div>
            <p className="text-[10px] sm:text-xs font-semibold text-slate-500 uppercase tracking-wide">
              Low Stock
            </p>
          </div>
          <p className="text-xl sm:text-2xl font-extrabold text-amber-700">{lowStockCount}</p>
          <p className="text-[10px] sm:text-xs text-amber-600 font-semibold mt-1">
            Needs reorder soon
          </p>
        </div>

        <div className="bg-white rounded-xl border border-slate-200 p-4 sm:p-5 hover:shadow-md transition-all">
          <div className="flex items-center gap-2.5 mb-3">
            <div className="p-2 rounded-xl bg-purple-50 text-purple-600 flex-shrink-0">
              <Sparkles className="h-4 w-4 sm:h-5 sm:w-5" />
            </div>
            <p className="text-[10px] sm:text-xs font-semibold text-slate-500 uppercase tracking-wide">
              Featured
            </p>
          </div>
          <p className="text-xl sm:text-2xl font-extrabold text-purple-700">{featuredCount}</p>
          <p className="text-[10px] sm:text-xs text-slate-500 mt-1">
            Shown on homepage
          </p>
        </div>
      </div>

      {/* ============ MAIN CARD ============ */}
      <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">

        {/* Header */}
        <div className="p-5 sm:p-6 border-b border-slate-200 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
          <div>
            <h2 className="text-xl font-bold text-slate-900 flex items-center gap-2">
              <Package className="h-5 w-5 text-brand-600" />
              Manage Products
            </h2>
            <p className="text-sm text-slate-500 mt-1">
              Add, edit, or remove products from your store
            </p>
          </div>

          <div className="flex items-center gap-2 w-full sm:w-auto">
            <div className="relative flex-1 sm:w-64">
              <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                placeholder="Search by name or SKU..."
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
              to="/admin/products/new"
              className="btn-primary whitespace-nowrap flex items-center gap-2 text-sm"
            >
              <Plus className="h-4 w-4" /> Add
            </Link>
          </div>
        </div>

        {/* Tabs */}
        <div className="px-5 sm:px-6 py-3 border-b border-slate-200 bg-slate-50/50 overflow-x-auto scrollbar-hide">
          <div className="flex gap-1">
            {tabs.map(tab => (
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
                {tab.count > 0 && (
                  <span className={`text-[10px] font-bold px-1.5 py-0.5 rounded-full ${
                    activeTab === tab.key ? 'bg-white/20 text-white' : 'bg-slate-200 text-slate-600'
                  }`}>
                    {tab.count}
                  </span>
                )}
              </button>
            ))}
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
                  <th className="px-6 py-3 font-semibold">Product</th>
                  <th className="px-6 py-3 font-semibold">Category / Brand</th>
                  <th className="px-6 py-3 font-semibold text-right">Retail Price</th>
                  <th className="px-6 py-3 font-semibold text-center">Stock</th>
                  <th className="px-6 py-3 font-semibold text-center">Status</th>
                  <th className="px-6 py-3 font-semibold text-center">Featured</th>
                  <th className="px-6 py-3 font-semibold text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredProducts.map((product) => {
                  const isLowStock = product.stock < 10 && product.stock > 0;
                  const isOutOfStock = product.stock === 0;

                  return (
                    <tr key={product._id} className="hover:bg-slate-50 transition-colors group">
                      {/* Product */}
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-3">
                          <div className="h-14 w-14 rounded-xl bg-slate-100 border border-slate-200 overflow-hidden flex-shrink-0">
                            {product.images?.[0] ? (
                              <img
                                src={product.images[0]}
                                alt={product.name}
                                className="h-full w-full object-contain p-1"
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
                              {product.name}
                            </p>
                            <p className="text-[10px] text-slate-500 font-mono mt-0.5">
                              SKU: {product.sku}
                            </p>
                          </div>
                        </div>
                      </td>

                      {/* Category / Brand */}
                      <td className="px-6 py-4">
                        <p className="text-xs font-semibold text-slate-700 truncate max-w-[150px]">
                          {product.category?.name || 'N/A'}
                        </p>
                        <p className="text-[10px] text-slate-500 truncate max-w-[150px]">
                          {product.brand?.name || 'N/A'}
                        </p>
                      </td>

                      {/* Price */}
                      <td className="px-6 py-4 text-right">
                        <p className="font-extrabold text-slate-900 text-sm">
                          ₹{(product.pricingSlabs[0]?.pricePerUnit || 0).toLocaleString()}
                        </p>
                        {product.pricingSlabs.length > 1 && (
                          <p className="text-[9px] text-slate-500">
                            Wholesale: ₹{product.pricingSlabs[1]?.pricePerUnit.toLocaleString()}
                          </p>
                        )}
                      </td>

                      {/* Stock */}
                      <td className="px-6 py-4 text-center">
                        <span className={`inline-flex items-center justify-center min-w-[44px] px-2 py-1 rounded-full text-xs font-bold ${
                          isOutOfStock
                            ? 'bg-red-100 text-red-700'
                            : isLowStock
                            ? 'bg-amber-100 text-amber-700'
                            : 'bg-green-100 text-green-700'
                        }`}>
                          {product.stock}
                        </span>
                        {isLowStock && (
                          <p className="text-[9px] text-amber-600 font-semibold mt-0.5">Low</p>
                        )}
                        {isOutOfStock && (
                          <p className="text-[9px] text-red-600 font-semibold mt-0.5">Out</p>
                        )}
                      </td>

                      {/* Status */}
                      <td className="px-6 py-4 text-center">
                        <span className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[10px] font-bold ${
                          product.isActive
                            ? 'bg-green-100 text-green-700'
                            : 'bg-slate-200 text-slate-600'
                        }`}>
                          {product.isActive ? (
                            <><CheckCircle2 className="h-2.5 w-2.5" /> Active</>
                          ) : (
                            <><XCircle className="h-2.5 w-2.5" /> Inactive</>
                          )}
                        </span>
                      </td>

                      {/* Featured Toggle */}
                      <td className="px-6 py-4 text-center">
                        {togglingId === product._id ? (
                          <Loader2 className="h-5 w-5 animate-spin text-brand-600 mx-auto" />
                        ) : (
                          <button
                            onClick={() => handleToggleFeatured(product)}
                            className={`p-2 rounded-lg transition-all hover:scale-110 ${
                              product.isFeatured
                                ? 'text-amber-500 bg-amber-50 hover:bg-amber-100'
                                : 'text-slate-300 hover:text-amber-400 hover:bg-slate-100'
                            }`}
                            title={product.isFeatured ? 'Remove from Featured' : 'Mark as Featured'}
                          >
                            <Star className={`h-5 w-5 ${product.isFeatured ? 'fill-amber-500' : ''}`} />
                          </button>
                        )}
                      </td>

                      {/* Actions */}
                      <td className="px-6 py-4 text-right">
                        <div className="flex justify-end gap-1 opacity-60 group-hover:opacity-100 transition-opacity">
                          <Link
                            to={`/admin/products/edit/${product._id}`}
                            className="p-2 text-brand-600 hover:bg-brand-50 rounded-lg transition"
                            title="Edit Product"
                          >
                            <Edit className="h-4 w-4" />
                          </Link>
                          {product.isActive && (
                            <button
                              onClick={() => handleDelete(product._id, product.name)}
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
              const isLowStock = product.stock < 10 && product.stock > 0;
              const isOutOfStock = product.stock === 0;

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
                          alt={product.name}
                          className="h-full w-full object-contain p-1"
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
                        {product.name}
                      </p>
                      <p className="text-[10px] text-slate-500 font-mono mt-0.5">
                        SKU: {product.sku}
                      </p>
                      <div className="flex items-center gap-1.5 mt-1.5">
                        <span className={`inline-flex items-center gap-1 px-1.5 py-0.5 rounded text-[9px] font-bold ${
                          product.isActive
                            ? 'bg-green-100 text-green-700'
                            : 'bg-slate-200 text-slate-600'
                        }`}>
                          {product.isActive ? 'Active' : 'Inactive'}
                        </span>
                        {product.isFeatured && (
                          <span className="inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded bg-amber-100 text-amber-700 text-[9px] font-bold">
                            <Star className="h-2.5 w-2.5 fill-amber-500" /> Featured
                          </span>
                        )}
                      </div>
                    </div>
                    <button
                      onClick={() => handleToggleFeatured(product)}
                      disabled={togglingId === product._id}
                      className={`p-2 rounded-lg transition flex-shrink-0 ${
                        product.isFeatured ? 'text-amber-500 bg-amber-50' : 'text-slate-300 hover:bg-slate-100'
                      }`}
                    >
                      {togglingId === product._id ? (
                        <Loader2 className="h-4 w-4 animate-spin" />
                      ) : (
                        <Star className={`h-4 w-4 ${product.isFeatured ? 'fill-amber-500' : ''}`} />
                      )}
                    </button>
                  </div>

                  {/* Stats Grid */}
                  <div className="grid grid-cols-3 gap-2 mb-3">
                    <div className="text-center p-2 rounded-lg bg-slate-50">
                      <p className="text-[9px] font-semibold text-slate-500 uppercase">Category</p>
                      <p className="text-[10px] font-bold text-slate-700 truncate mt-0.5">
                        {product.category?.name || 'N/A'}
                      </p>
                    </div>
                    <div className="text-center p-2 rounded-lg bg-slate-50">
                      <p className="text-[9px] font-semibold text-slate-500 uppercase">Price</p>
                      <p className="text-[11px] font-extrabold text-slate-900 mt-0.5">
                        ₹{(product.pricingSlabs[0]?.pricePerUnit || 0).toLocaleString()}
                      </p>
                    </div>
                    <div className={`text-center p-2 rounded-lg ${
                      isOutOfStock ? 'bg-red-50' : isLowStock ? 'bg-amber-50' : 'bg-green-50'
                    }`}>
                      <p className={`text-[9px] font-semibold uppercase ${
                        isOutOfStock ? 'text-red-600' : isLowStock ? 'text-amber-600' : 'text-green-600'
                      }`}>Stock</p>
                      <p className={`text-[11px] font-extrabold mt-0.5 ${
                        isOutOfStock ? 'text-red-700' : isLowStock ? 'text-amber-700' : 'text-green-700'
                      }`}>
                        {product.stock}
                      </p>
                    </div>
                  </div>

                  {/* Actions */}
                  <div className="flex gap-2">
                    <Link
                      to={`/admin/products/edit/${product._id}`}
                      className="flex-1 flex items-center justify-center gap-1.5 py-2 rounded-lg bg-brand-50 text-brand-600 hover:bg-brand-100 text-xs font-bold transition"
                    >
                      <Edit className="h-3.5 w-3.5" /> Edit
                    </Link>
                    {product.isActive && (
                      <button
                        onClick={() => handleDelete(product._id, product.name)}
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
        ? 'No products found'
        : activeTab === 'all'
        ? 'No products yet'
        : activeTab === 'active'
        ? 'No active products'
        : activeTab === 'inactive'
        ? 'No inactive products'
        : activeTab === 'low-stock'
        ? 'No low stock products'
        : 'No featured products'}
    </h3>
    <p className="text-sm text-slate-500 max-w-sm mx-auto mb-5">
      {hasSearch
        ? 'Try a different search term or clear the search.'
        : activeTab === 'all'
        ? 'Start adding products to build your store.'
        : 'Switch tabs to view other products.'}
    </p>
    {activeTab === 'all' && !hasSearch && (
      <Link to="/admin/products/new" className="btn-primary inline-flex items-center gap-2 text-sm">
        <Plus className="h-4 w-4" /> Add Your First Product
      </Link>
    )}
  </div>
);

export default AdminProducts;