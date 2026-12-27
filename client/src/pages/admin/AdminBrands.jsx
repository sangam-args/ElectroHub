import { useEffect, useState } from 'react';
import {
  Plus, Edit, Trash2, Loader2, Search, X, Award,
  CheckCircle2, XCircle, Eye, AlertCircle, Save
} from 'lucide-react';
import api from '../../api/axios.js';

// Generate consistent color from name
const getBrandColor = (name = '') => {
  const colors = [
    'bg-blue-100 text-blue-700',
    'bg-purple-100 text-purple-700',
    'bg-green-100 text-green-700',
    'bg-amber-100 text-amber-700',
    'bg-pink-100 text-pink-700',
    'bg-indigo-100 text-indigo-700',
    'bg-teal-100 text-teal-700',
    'bg-orange-100 text-orange-700',
  ];
  const hash = name.split('').reduce((acc, c) => acc + c.charCodeAt(0), 0);
  return colors[hash % colors.length];
};

const AdminBrands = () => {
  const [brands, setBrands] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [saving, setSaving] = useState(false);
  const [deletingId, setDeletingId] = useState(null);
  const [activeTab, setActiveTab] = useState('all');

  const [formData, setFormData] = useState({
    name: '',
    description: '',
    isActive: true,
  });

  const fetchBrands = async () => {
    try {
      const { data } = await api.get('/brands');
      setBrands(data.data.brands);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchBrands(); }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      if (editingId) {
        await api.put(`/brands/${editingId}`, formData);
      } else {
        await api.post('/brands', formData);
      }
      setShowModal(false);
      setEditingId(null);
      setFormData({ name: '', description: '', isActive: true });
      fetchBrands();
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to save brand');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this brand? This cannot be undone.')) return;
    setDeletingId(id);
    try {
      await api.delete(`/brands/${id}`);
      setBrands(brands.filter(b => b._id !== id));
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to delete brand');
    } finally {
      setDeletingId(null);
    }
  };

  const toggleActive = async (brand) => {
    try {
      await api.put(`/brands/${brand._id}`, { isActive: !brand.isActive });
      setBrands(brands.map(b => b._id === brand._id ? { ...b, isActive: !b.isActive } : b));
    } catch (err) {
      alert('Failed to update status');
    }
  };

  const openEdit = (brand) => {
    setEditingId(brand._id);
    setFormData({
      name: brand.name,
      description: brand.description || '',
      isActive: brand.isActive
    });
    setShowModal(true);
  };

  const openAdd = () => {
    setEditingId(null);
    setFormData({ name: '', description: '', isActive: true });
    setShowModal(true);
  };

  // Filtering
  const filteredBrands = brands.filter(b => {
    const matchesSearch = b.name.toLowerCase().includes(searchTerm.toLowerCase());
    if (activeTab === 'active') return matchesSearch && b.isActive;
    if (activeTab === 'inactive') return matchesSearch && !b.isActive;
    return matchesSearch;
  });

  // Stats
  const totalCount = brands.length;
  const activeCount = brands.filter(b => b.isActive).length;
  const inactiveCount = brands.filter(b => !b.isActive).length;

  // ================ LOADING SKELETON ================
  if (loading) {
    return (
      <div className="space-y-6">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          {[1, 2, 3].map(i => (
            <div key={i} className="bg-white rounded-xl border border-slate-200 p-5 h-24 animate-pulse" />
          ))}
        </div>
        <div className="bg-white rounded-xl border border-slate-200 overflow-hidden">
          <div className="p-6 border-b border-slate-200">
            <div className="h-6 bg-slate-200 rounded w-48 animate-pulse" />
          </div>
          <div className="p-4 space-y-3">
            {[1, 2, 3, 4, 5].map(i => (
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
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-white rounded-xl border border-slate-200 p-5 flex items-center gap-4 hover:shadow-md transition-all">
          <div className="p-3 rounded-xl bg-brand-50 text-brand-600">
            <Award className="h-6 w-6" />
          </div>
          <div>
            <p className="text-xs font-semibold text-slate-500 uppercase tracking-wide">Total Brands</p>
            <p className="text-2xl font-extrabold text-slate-900 mt-0.5">{totalCount}</p>
          </div>
        </div>
        <div className="bg-white rounded-xl border border-slate-200 p-5 flex items-center gap-4 hover:shadow-md transition-all">
          <div className="p-3 rounded-xl bg-green-50 text-green-600">
            <CheckCircle2 className="h-6 w-6" />
          </div>
          <div>
            <p className="text-xs font-semibold text-slate-500 uppercase tracking-wide">Active</p>
            <p className="text-2xl font-extrabold text-green-700 mt-0.5">{activeCount}</p>
          </div>
        </div>
        <div className="bg-white rounded-xl border border-slate-200 p-5 flex items-center gap-4 hover:shadow-md transition-all">
          <div className="p-3 rounded-xl bg-red-50 text-red-500">
            <XCircle className="h-6 w-6" />
          </div>
          <div>
            <p className="text-xs font-semibold text-slate-500 uppercase tracking-wide">Inactive</p>
            <p className="text-2xl font-extrabold text-red-700 mt-0.5">{inactiveCount}</p>
          </div>
        </div>
      </div>

      {/* ============ MAIN CARD ============ */}
      <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">

        {/* Header */}
        <div className="p-5 sm:p-6 border-b border-slate-200 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
          <div>
            <h2 className="text-xl font-bold text-slate-900 flex items-center gap-2">
              <Award className="h-5 w-5 text-brand-600" />
              Manage Brands
            </h2>
            <p className="text-sm text-slate-500 mt-1">Add, edit, or remove product brands</p>
          </div>

          <div className="flex items-center gap-2 w-full sm:w-auto">
            <div className="relative flex-1 sm:w-64">
              <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                placeholder="Search brands..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="input pl-9 py-2 text-sm"
              />
            </div>
            <button onClick={openAdd} className="btn-primary whitespace-nowrap flex items-center gap-2 text-sm">
              <Plus className="h-4 w-4" /> Add Brand
            </button>
          </div>
        </div>

        {/* Tabs */}
        <div className="px-5 sm:px-6 py-3 border-b border-slate-200 bg-slate-50/50 overflow-x-auto">
          <div className="flex gap-1">
            {[
              { key: 'all', label: 'All Brands', count: totalCount },
              { key: 'active', label: 'Active', count: activeCount },
              { key: 'inactive', label: 'Inactive', count: inactiveCount },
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
          {filteredBrands.length === 0 ? (
            <EmptyState onAdd={openAdd} activeTab={activeTab} />
          ) : (
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-50 text-slate-500 text-xs uppercase tracking-wider">
                  <th className="px-6 py-3 font-semibold">Brand</th>
                  <th className="px-6 py-3 font-semibold">Slug</th>
                  <th className="px-6 py-3 font-semibold">Description</th>
                  <th className="px-6 py-3 font-semibold text-center">Status</th>
                  <th className="px-6 py-3 font-semibold text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredBrands.map((brand) => (
                  <tr key={brand._id} className="hover:bg-slate-50 transition-colors group">
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-3">
                        <div className={`h-10 w-10 rounded-xl flex items-center justify-center font-extrabold text-sm ${getBrandColor(brand.name)}`}>
                          {brand.name.charAt(0).toUpperCase()}
                        </div>
                        <p className="font-bold text-slate-900">{brand.name}</p>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <code className="text-xs bg-slate-100 px-2 py-1 rounded text-slate-700 font-mono">
                        {brand.slug}
                      </code>
                    </td>
                    <td className="px-6 py-4 text-sm text-slate-600 max-w-xs truncate">
                      {brand.description || <span className="text-slate-400 italic">No description</span>}
                    </td>
                    <td className="px-6 py-4 text-center">
                      <button
                        onClick={() => toggleActive(brand)}
                        className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-bold transition-all hover:scale-105 ${
                          brand.isActive
                            ? 'bg-green-100 text-green-700 hover:bg-green-200'
                            : 'bg-slate-200 text-slate-600 hover:bg-slate-300'
                        }`}
                        title={brand.isActive ? 'Click to deactivate' : 'Click to activate'}
                      >
                        {brand.isActive ? (
                          <><CheckCircle2 className="h-3 w-3" /> Active</>
                        ) : (
                          <><XCircle className="h-3 w-3" /> Inactive</>
                        )}
                      </button>
                    </td>
                    <td className="px-6 py-4 text-right">
                      <div className="flex justify-end gap-1.5 opacity-60 group-hover:opacity-100 transition-opacity">
                        <button
                          onClick={() => openEdit(brand)}
                          className="p-2 text-brand-600 hover:bg-brand-50 rounded-lg transition"
                          title="Edit brand"
                        >
                          <Edit className="h-4 w-4" />
                        </button>
                        <button
                          onClick={() => handleDelete(brand._id)}
                          disabled={deletingId === brand._id}
                          className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition disabled:opacity-50"
                          title="Delete brand"
                        >
                          {deletingId === brand._id ? (
                            <Loader2 className="h-4 w-4 animate-spin" />
                          ) : (
                            <Trash2 className="h-4 w-4" />
                          )}
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>

        {/* Cards (Mobile) */}
        <div className="md:hidden p-4 space-y-3">
          {filteredBrands.length === 0 ? (
            <EmptyState onAdd={openAdd} activeTab={activeTab} />
          ) : (
            filteredBrands.map(brand => (
              <div key={brand._id} className="bg-white rounded-xl border border-slate-200 p-4">
                <div className="flex items-center gap-3 mb-3">
                  <div className={`h-11 w-11 rounded-xl flex items-center justify-center font-extrabold text-base flex-shrink-0 ${getBrandColor(brand.name)}`}>
                    {brand.name.charAt(0).toUpperCase()}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="font-bold text-slate-900 truncate">{brand.name}</p>
                    <code className="text-[10px] bg-slate-100 px-1.5 py-0.5 rounded text-slate-600 font-mono">
                      {brand.slug}
                    </code>
                  </div>
                  <button
                    onClick={() => toggleActive(brand)}
                    className={`p-1.5 rounded-lg transition ${
                      brand.isActive ? 'bg-green-100 text-green-700' : 'bg-slate-200 text-slate-600'
                    }`}
                  >
                    {brand.isActive ? <CheckCircle2 className="h-4 w-4" /> : <XCircle className="h-4 w-4" />}
                  </button>
                </div>
                {brand.description && (
                  <p className="text-xs text-slate-600 mb-3 line-clamp-2">{brand.description}</p>
                )}
                <div className="flex gap-2 pt-3 border-t border-slate-100">
                  <button
                    onClick={() => openEdit(brand)}
                    className="flex-1 flex items-center justify-center gap-1.5 py-2 rounded-lg bg-brand-50 text-brand-600 hover:bg-brand-100 text-xs font-bold transition"
                  >
                    <Edit className="h-3.5 w-3.5" /> Edit
                  </button>
                  <button
                    onClick={() => handleDelete(brand._id)}
                    disabled={deletingId === brand._id}
                    className="flex-1 flex items-center justify-center gap-1.5 py-2 rounded-lg bg-red-50 text-red-600 hover:bg-red-100 text-xs font-bold transition disabled:opacity-50"
                  >
                    {deletingId === brand._id ? (
                      <Loader2 className="h-3.5 w-3.5 animate-spin" />
                    ) : (
                      <Trash2 className="h-3.5 w-3.5" />
                    )}
                    Delete
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      </div>

      {/* ============ MODAL ============ */}
      {showModal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm"
          onClick={() => setShowModal(false)}
        >
          <div
            className="bg-white rounded-2xl shadow-2xl w-full max-w-md animate-fade-in-up"
            onClick={e => e.stopPropagation()}
          >
            {/* Header */}
            <div className="p-5 border-b border-slate-200 flex justify-between items-center">
              <div className="flex items-center gap-2.5">
                <div className="p-2 rounded-lg bg-brand-50 text-brand-600">
                  <Award className="h-4 w-4" />
                </div>
                <div>
                  <h3 className="text-base font-bold text-slate-900">
                    {editingId ? 'Edit Brand' : 'Add New Brand'}
                  </h3>
                  <p className="text-xs text-slate-500">
                    {editingId ? 'Update brand information' : 'Create a new product brand'}
                  </p>
                </div>
              </div>
              <button
                onClick={() => setShowModal(false)}
                className="p-1.5 hover:bg-slate-100 rounded-lg transition"
                aria-label="Close"
              >
                <X className="h-5 w-5 text-slate-500" />
              </button>
            </div>

            {/* Body */}
            <form onSubmit={handleSubmit} className="p-5 space-y-4">
              
              {/* Name */}
              <div>
                <label className="label">Brand Name <span className="text-red-500">*</span></label>
                <input
                  required
                  value={formData.name}
                  onChange={e => setFormData({ ...formData, name: e.target.value })}
                  className="input"
                  placeholder="e.g. Noise"
                  autoFocus
                />
                <p className="text-[10px] text-slate-500 mt-1">Slug will be auto-generated from the name</p>
              </div>

              {/* Description */}
              <div>
                <label className="label">
                  Description <span className="text-xs font-normal text-slate-400">(optional)</span>
                </label>
                <textarea
                  value={formData.description}
                  onChange={e => setFormData({ ...formData, description: e.target.value })}
                  rows={3}
                  className="input resize-none"
                  placeholder="Short description about the brand..."
                  maxLength={500}
                />
                <p className="text-[10px] text-slate-500 mt-1 text-right">
                  {formData.description.length}/500
                </p>
              </div>

              {/* Active Toggle */}
              <div className="flex items-center gap-3 p-3 rounded-xl bg-slate-50 border border-slate-200">
                <input
                  type="checkbox"
                  id="brand-active"
                  checked={formData.isActive}
                  onChange={e => setFormData({ ...formData, isActive: e.target.checked })}
                  className="h-4 w-4 rounded border-slate-300 text-brand-600 focus:ring-brand-500 cursor-pointer"
                />
                <label htmlFor="brand-active" className="flex-1 cursor-pointer">
                  <p className="text-sm font-semibold text-slate-900">Active on site</p>
                  <p className="text-xs text-slate-500">Inactive brands won't appear in filters</p>
                </label>
              </div>

              {/* Info Note */}
              {!editingId && (
                <div className="flex items-start gap-2 p-3 bg-blue-50 border border-blue-100 rounded-lg text-xs text-blue-800">
                  <AlertCircle className="h-4 w-4 flex-shrink-0 mt-0.5" />
                  <span>Make sure the brand name is unique. Duplicate names will be rejected.</span>
                </div>
              )}

              {/* Actions */}
              <div className="flex justify-end gap-2 pt-3 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setShowModal(false)}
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
                    <><Save className="h-4 w-4" /> {editingId ? 'Update Brand' : 'Create Brand'}</>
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
      <Award className="h-8 w-8 text-slate-300" />
    </div>
    <h3 className="font-bold text-slate-900 mb-1">
      {activeTab === 'all' ? 'No brands yet' :
       activeTab === 'active' ? 'No active brands' :
       'No inactive brands'}
    </h3>
    <p className="text-sm text-slate-500 mb-5 max-w-sm mx-auto">
      {activeTab === 'all'
        ? 'Add your first brand to organize your products and improve filtering.'
        : 'Switch tabs or add a new brand to get started.'}
    </p>
    {activeTab === 'all' && (
      <button onClick={onAdd} className="btn-primary text-sm inline-flex items-center gap-2">
        <Plus className="h-4 w-4" /> Add Your First Brand
      </button>
    )}
  </div>
);

export default AdminBrands;