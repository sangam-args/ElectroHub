import { useEffect, useState } from 'react';
import {
  Plus, Edit, Trash2, Loader2, Search, X, Layers, ChevronDown,
  ChevronRight, CheckCircle2, XCircle, Folder, FolderOpen,
  AlertCircle, Save, Hash
} from 'lucide-react';
import api from '../../api/axios.js';

const AdminCategories = () => {
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [saving, setSaving] = useState(false);
  const [deletingId, setDeletingId] = useState(null);
  const [activeTab, setActiveTab] = useState('all');
  const [expandedIds, setExpandedIds] = useState(new Set());

  const [formData, setFormData] = useState({
    name: '',
    parent: '',
    isActive: true,
  });

  const fetchCategories = async () => {
    try {
      const { data } = await api.get('/categories');
      setCategories(data.data.categories);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchCategories(); }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const payload = {
        name: formData.name,
        parent: formData.parent || null,
        isActive: formData.isActive
      };
      if (editingId) {
        await api.put(`/categories/${editingId}`, payload);
      } else {
        await api.post('/categories', payload);
      }
      setShowModal(false);
      setEditingId(null);
      setFormData({ name: '', parent: '', isActive: true });
      fetchCategories();
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to save category');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this category? This cannot be undone.')) return;
    setDeletingId(id);
    try {
      await api.delete(`/categories/${id}`);
      setCategories(categories.filter(c => c._id !== id));
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to delete category');
    } finally {
      setDeletingId(null);
    }
  };

  const openEdit = (cat) => {
    setEditingId(cat._id);
    setFormData({
      name: cat.name,
      parent: cat.parent?._id || '',
      isActive: cat.isActive
    });
    setShowModal(true);
  };

  const openAdd = () => {
    setEditingId(null);
    setFormData({ name: '', parent: '', isActive: true });
    setShowModal(true);
  };

  const toggleExpand = (id) => {
    const newExpanded = new Set(expandedIds);
    if (newExpanded.has(id)) {
      newExpanded.delete(id);
    } else {
      newExpanded.add(id);
    }
    setExpandedIds(newExpanded);
  };

  // Filter for display
  const mainCategories = categories.filter(c => !c.parent);
  const getSubcategories = (parentId) => categories.filter(c => c.parent?._id === parentId);

  // Filtering by search + tab
  const filteredMain = mainCategories.filter(c => {
    const matchesSearch = c.name.toLowerCase().includes(searchTerm.toLowerCase());
    if (activeTab === 'active') return matchesSearch && c.isActive;
    if (activeTab === 'inactive') return matchesSearch && !c.isActive;
    return matchesSearch;
  });

  // Stats
  const totalMain = mainCategories.length;
  const totalSubs = categories.filter(c => c.parent).length;
  const totalCount = categories.length;
  const activeCount = categories.filter(c => c.isActive).length;

  // ================ LOADING SKELETON ================
  if (loading) {
    return (
      <div className="space-y-6">
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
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
              <div key={i} className="h-16 bg-slate-100 rounded-lg animate-pulse" />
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
            <Layers className="h-5 w-5 sm:h-6 sm:w-6" />
          </div>
          <div className="min-w-0">
            <p className="text-[10px] sm:text-xs font-semibold text-slate-500 uppercase tracking-wide">Total</p>
            <p className="text-xl sm:text-2xl font-extrabold text-slate-900 mt-0.5">{totalCount}</p>
          </div>
        </div>
        <div className="bg-white rounded-xl border border-slate-200 p-4 sm:p-5 flex items-center gap-3 hover:shadow-md transition-all">
          <div className="p-2.5 rounded-xl bg-purple-50 text-purple-600 flex-shrink-0">
            <Folder className="h-5 w-5 sm:h-6 sm:w-6" />
          </div>
          <div className="min-w-0">
            <p className="text-[10px] sm:text-xs font-semibold text-slate-500 uppercase tracking-wide">Main</p>
            <p className="text-xl sm:text-2xl font-extrabold text-purple-700 mt-0.5">{totalMain}</p>
          </div>
        </div>
        <div className="bg-white rounded-xl border border-slate-200 p-4 sm:p-5 flex items-center gap-3 hover:shadow-md transition-all">
          <div className="p-2.5 rounded-xl bg-amber-50 text-amber-600 flex-shrink-0">
            <Hash className="h-5 w-5 sm:h-6 sm:w-6" />
          </div>
          <div className="min-w-0">
            <p className="text-[10px] sm:text-xs font-semibold text-slate-500 uppercase tracking-wide">Sub</p>
            <p className="text-xl sm:text-2xl font-extrabold text-amber-700 mt-0.5">{totalSubs}</p>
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
      </div>

      {/* ============ MAIN CARD ============ */}
      <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">

        {/* Header */}
        <div className="p-5 sm:p-6 border-b border-slate-200 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
          <div>
            <h2 className="text-xl font-bold text-slate-900 flex items-center gap-2">
              <Layers className="h-5 w-5 text-brand-600" />
              Manage Categories
            </h2>
            <p className="text-sm text-slate-500 mt-1">
              Organize your products with categories & subcategories
            </p>
          </div>

          <div className="flex items-center gap-2 w-full sm:w-auto">
            <div className="relative flex-1 sm:w-64">
              <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                placeholder="Search categories..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="input pl-9 py-2 text-sm"
              />
            </div>
            <button onClick={openAdd} className="btn-primary whitespace-nowrap flex items-center gap-2 text-sm">
              <Plus className="h-4 w-4" /> Add
            </button>
          </div>
        </div>

        {/* Tabs */}
        <div className="px-5 sm:px-6 py-3 border-b border-slate-200 bg-slate-50/50 overflow-x-auto">
          <div className="flex gap-1">
            {[
              { key: 'all', label: 'All', count: totalMain },
              { key: 'active', label: 'Active', count: mainCategories.filter(c => c.isActive).length },
              { key: 'inactive', label: 'Inactive', count: mainCategories.filter(c => !c.isActive).length },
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

        {/* Categories List */}
        <div className="p-4 sm:p-6">
          {filteredMain.length === 0 ? (
            <EmptyState onAdd={openAdd} activeTab={activeTab} />
          ) : (
            <div className="space-y-3">
              {filteredMain.map(main => {
                const subs = getSubcategories(main._id);
                const isExpanded = expandedIds.has(main._id);

                return (
                  <div
                    key={main._id}
                    className="border border-slate-200 rounded-xl overflow-hidden hover:border-slate-300 transition-colors bg-white"
                  >
                    {/* Main Category Row */}
                    <div className="flex items-center gap-3 p-3 sm:p-4 bg-gradient-to-r from-slate-50 to-white">
                      {/* Expand Button */}
                      <button
                        onClick={() => toggleExpand(main._id)}
                        className={`flex-shrink-0 p-1.5 rounded-lg transition ${
                          subs.length > 0
                            ? 'hover:bg-slate-200 text-slate-600'
                            : 'opacity-30 cursor-not-allowed text-slate-400'
                        }`}
                        disabled={subs.length === 0}
                        aria-label={isExpanded ? 'Collapse' : 'Expand'}
                      >
                        {isExpanded ? (
                          <ChevronDown className="h-4 w-4" />
                        ) : (
                          <ChevronRight className="h-4 w-4" />
                        )}
                      </button>

                      {/* Icon */}
                      <div className={`p-2 rounded-xl flex-shrink-0 ${
                        isExpanded ? 'bg-brand-100 text-brand-700' : 'bg-slate-100 text-slate-600'
                      }`}>
                        {isExpanded ? <FolderOpen className="h-4 w-4" /> : <Folder className="h-4 w-4" />}
                      </div>

                      {/* Name + count */}
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 flex-wrap">
                          <h3 className="font-bold text-slate-900 text-sm sm:text-base truncate">
                            {main.name}
                          </h3>
                          <span className="text-[10px] font-bold bg-brand-100 text-brand-700 px-2 py-0.5 rounded-full uppercase tracking-wide">
                            Main
                          </span>
                          {!main.isActive && (
                            <span className="text-[10px] font-bold bg-red-100 text-red-700 px-2 py-0.5 rounded-full">
                              Inactive
                            </span>
                          )}
                        </div>
                        <p className="text-xs text-slate-500 mt-0.5">
                          {subs.length} {subs.length === 1 ? 'subcategory' : 'subcategories'}
                        </p>
                      </div>

                      {/* Actions */}
                      <div className="flex items-center gap-1 flex-shrink-0">
                        <button
                          onClick={() => openEdit(main)}
                          className="p-2 text-brand-600 hover:bg-brand-50 rounded-lg transition"
                          title="Edit category"
                        >
                          <Edit className="h-4 w-4" />
                        </button>
                        <button
                          onClick={() => handleDelete(main._id)}
                          disabled={deletingId === main._id}
                          className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition disabled:opacity-50"
                          title="Delete category"
                        >
                          {deletingId === main._id ? (
                            <Loader2 className="h-4 w-4 animate-spin" />
                          ) : (
                            <Trash2 className="h-4 w-4" />
                          )}
                        </button>
                      </div>
                    </div>

                    {/* Subcategories (Expandable) */}
                    {isExpanded && subs.length > 0 && (
                      <div className="border-t border-slate-100 bg-slate-50/30 divide-y divide-slate-100">
                        {subs.map(sub => (
                          <div
                            key={sub._id}
                            className="flex items-center gap-3 p-3 pl-12 sm:pl-16 hover:bg-white transition-colors"
                          >
                            <div className="w-1.5 h-1.5 rounded-full bg-slate-400 flex-shrink-0"></div>
                            <div className="flex-1 min-w-0">
                              <div className="flex items-center gap-2 flex-wrap">
                                <p className="text-sm text-slate-800 font-medium truncate">{sub.name}</p>
                                {!sub.isActive && (
                                  <span className="text-[10px] font-bold bg-red-100 text-red-700 px-1.5 py-0.5 rounded">
                                    Inactive
                                  </span>
                                )}
                              </div>
                            </div>
                            <div className="flex items-center gap-1 flex-shrink-0">
                              <button
                                onClick={() => openEdit(sub)}
                                className="p-1.5 text-brand-600 hover:bg-brand-50 rounded-lg transition"
                                title="Edit"
                              >
                                <Edit className="h-3.5 w-3.5" />
                              </button>
                              <button
                                onClick={() => handleDelete(sub._id)}
                                disabled={deletingId === sub._id}
                                className="p-1.5 text-red-600 hover:bg-red-50 rounded-lg transition disabled:opacity-50"
                                title="Delete"
                              >
                                {deletingId === sub._id ? (
                                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                                ) : (
                                  <Trash2 className="h-3.5 w-3.5" />
                                )}
                              </button>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}

                    {/* Empty Subcategories */}
                    {isExpanded && subs.length === 0 && (
                      <div className="border-t border-slate-100 bg-slate-50/30 p-4 pl-12 sm:pl-16 text-xs text-slate-500 italic flex items-center gap-2">
                        <AlertCircle className="h-3.5 w-3.5 text-slate-400" />
                        No subcategories yet for this category
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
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
                  <Layers className="h-4 w-4" />
                </div>
                <div>
                  <h3 className="text-base font-bold text-slate-900">
                    {editingId ? 'Edit Category' : 'Add New Category'}
                  </h3>
                  <p className="text-xs text-slate-500">
                    {editingId ? 'Update category details' : 'Create a new category or subcategory'}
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
                <label className="label">
                  Category Name <span className="text-red-500">*</span>
                </label>
                <input
                  required
                  value={formData.name}
                  onChange={e => setFormData({ ...formData, name: e.target.value })}
                  className="input"
                  placeholder="e.g. Smartwatches"
                  autoFocus
                />
                <p className="text-[10px] text-slate-500 mt-1">
                  Slug will be auto-generated from the name
                </p>
              </div>

              {/* Parent */}
              <div>
                <label className="label">
                  Parent Category <span className="text-xs font-normal text-slate-400">(optional)</span>
                </label>
                <select
                  value={formData.parent}
                  onChange={e => setFormData({ ...formData, parent: e.target.value })}
                  className="input"
                >
                  <option value="">— None (This is a Main Category) —</option>
                  {mainCategories.filter(c => c._id !== editingId).map(c => (
                    <option key={c._id} value={c._id}>{c.name}</option>
                  ))}
                </select>
                <p className="text-[10px] text-slate-500 mt-1">
                  {formData.parent
                    ? 'This will be a subcategory'
                    : 'This will be a main category'}
                </p>
              </div>

              {/* Active Toggle */}
              <div className="flex items-center gap-3 p-3 rounded-xl bg-slate-50 border border-slate-200">
                <input
                  type="checkbox"
                  id="category-active"
                  checked={formData.isActive}
                  onChange={e => setFormData({ ...formData, isActive: e.target.checked })}
                  className="h-4 w-4 rounded border-slate-300 text-brand-600 focus:ring-brand-500 cursor-pointer"
                />
                <label htmlFor="category-active" className="flex-1 cursor-pointer">
                  <p className="text-sm font-semibold text-slate-900">Active on site</p>
                  <p className="text-xs text-slate-500">
                    Inactive categories won't appear in filters
                  </p>
                </label>
              </div>

              {/* Info Note */}
              {!editingId && formData.parent && (
                <div className="flex items-start gap-2 p-3 bg-blue-50 border border-blue-100 rounded-lg text-xs text-blue-800">
                  <AlertCircle className="h-4 w-4 flex-shrink-0 mt-0.5" />
                  <span>
                    This subcategory will be grouped under the selected parent category.
                  </span>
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
                    <><Save className="h-4 w-4" /> {editingId ? 'Update Category' : 'Create Category'}</>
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
      <Layers className="h-8 w-8 text-slate-300" />
    </div>
    <h3 className="font-bold text-slate-900 mb-1">
      {activeTab === 'all' ? 'No categories yet' :
       activeTab === 'active' ? 'No active categories' :
       'No inactive categories'}
    </h3>
    <p className="text-sm text-slate-500 mb-5 max-w-sm mx-auto">
      {activeTab === 'all'
        ? 'Add your first category to organize your products.'
        : 'Switch tabs or add a new category to get started.'}
    </p>
    {activeTab === 'all' && (
      <button onClick={onAdd} className="btn-primary text-sm inline-flex items-center gap-2">
        <Plus className="h-4 w-4" /> Add Your First Category
      </button>
    )}
  </div>
);

export default AdminCategories;