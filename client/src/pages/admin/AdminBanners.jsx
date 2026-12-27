import { useEffect, useState, useRef } from 'react';
import {
  Plus, Edit, Trash2, Loader2, Image as ImageIcon, X, Eye,
  Layout, CheckCircle2, XCircle, ExternalLink, ArrowRight, AlertCircle
} from 'lucide-react';
import api from '../../api/axios.js';

const AdminBanners = () => {
  const [banners, setBanners] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [saving, setSaving] = useState(false);
  const [deletingId, setDeletingId] = useState(null);
  const [activeTab, setActiveTab] = useState('all');
  const fileRef = useRef(null);
  const [previewUrl, setPreviewUrl] = useState('');

  const [formData, setFormData] = useState({
    title: '',
    subtitle: '',
    link: '/products',
    linkText: 'Shop Now',
    sortOrder: 0,
    isActive: true,
  });

  const fetchBanners = async () => {
    try {
      const { data } = await api.get('/banners/admin/all');
      setBanners(data.data.banners);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchBanners(); }, []);

  const openAdd = () => {
    setEditingId(null);
    setFormData({ title: '', subtitle: '', link: '/products', linkText: 'Shop Now', sortOrder: 0, isActive: true });
    setPreviewUrl('');
    if (fileRef.current) fileRef.current.value = '';
    setShowModal(true);
  };

  const openEdit = (banner) => {
    setEditingId(banner._id);
    setFormData({
      title: banner.title,
      subtitle: banner.subtitle || '',
      link: banner.link,
      linkText: banner.linkText,
      sortOrder: banner.sortOrder,
      isActive: banner.isActive,
    });
    setPreviewUrl(banner.image);
    if (fileRef.current) fileRef.current.value = '';
    setShowModal(true);
  };

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (file) setPreviewUrl(URL.createObjectURL(file));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);

    try {
      const data = new FormData();
      data.append('title', formData.title);
      data.append('subtitle', formData.subtitle);
      data.append('link', formData.link);
      data.append('linkText', formData.linkText);
      data.append('sortOrder', formData.sortOrder);
      data.append('isActive', formData.isActive);

      if (fileRef.current?.files[0]) {
        data.append('image', fileRef.current.files[0]);
      } else if (!editingId) {
        alert('Please select an image');
        setSaving(false);
        return;
      }

      if (editingId) {
        await api.put(`/banners/${editingId}`, data, { headers: { 'Content-Type': 'multipart/form-data' } });
      } else {
        await api.post('/banners', data, { headers: { 'Content-Type': 'multipart/form-data' } });
      }
      setShowModal(false);
      fetchBanners();
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to save banner');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this banner? This cannot be undone.')) return;
    setDeletingId(id);
    try {
      await api.delete(`/banners/${id}`);
      setBanners(banners.filter(b => b._id !== id));
    } catch (err) {
      alert('Failed to delete banner');
    } finally {
      setDeletingId(null);
    }
  };

  const toggleActive = async (banner) => {
    try {
      await api.put(`/banners/${banner._id}`, { isActive: !banner.isActive });
      setBanners(banners.map(b => b._id === banner._id ? { ...b, isActive: !b.isActive } : b));
    } catch (err) {
      alert('Failed to update status');
    }
  };

  // Filtered banners
  const filteredBanners = banners.filter(b => {
    if (activeTab === 'all') return true;
    if (activeTab === 'active') return b.isActive;
    return !b.isActive;
  });

  // Stats
  const totalCount = banners.length;
  const activeCount = banners.filter(b => b.isActive).length;
  const inactiveCount = banners.filter(b => !b.isActive).length;

  // ================ LOADING SKELETON ================
  if (loading) {
    return (
      <div className="space-y-6">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          {[1, 2, 3].map(i => (
            <div key={i} className="bg-white rounded-xl border border-slate-200 p-5 h-24 animate-pulse" />
          ))}
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {[1, 2, 3, 4, 5, 6].map(i => (
            <div key={i} className="bg-white rounded-xl border border-slate-200 overflow-hidden">
              <div className="aspect-[21/9] bg-slate-200 animate-pulse" />
              <div className="p-3 space-y-2">
                <div className="h-4 bg-slate-200 rounded w-3/4 animate-pulse" />
                <div className="h-3 bg-slate-200 rounded w-1/2 animate-pulse" />
              </div>
            </div>
          ))}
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
            <Layout className="h-6 w-6" />
          </div>
          <div>
            <p className="text-xs font-semibold text-slate-500 uppercase tracking-wide">Total Banners</p>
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
              <Layout className="h-5 w-5 text-brand-600" />
              Homepage Banners
            </h2>
            <p className="text-sm text-slate-500 mt-1">Manage the sliding banners on your homepage</p>
          </div>
          <button
            onClick={openAdd}
            className="btn-primary flex items-center gap-2 text-sm"
          >
            <Plus className="h-4 w-4" /> Add Banner
          </button>
        </div>

        {/* Tabs */}
        <div className="px-5 sm:px-6 py-3 border-b border-slate-200 bg-slate-50/50 overflow-x-auto">
          <div className="flex gap-1">
            {[
              { key: 'all', label: 'All', count: totalCount },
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

        {/* Banner Grid */}
        <div className="p-5 sm:p-6">
          {filteredBanners.length === 0 ? (
            <div className="text-center py-16 bg-slate-50 rounded-xl border-2 border-dashed border-slate-200">
              <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-white mb-4 shadow-sm">
                <ImageIcon className="h-8 w-8 text-slate-300" />
              </div>
              <h3 className="font-bold text-slate-900 mb-1">
                {activeTab === 'all' ? 'No banners yet' :
                 activeTab === 'active' ? 'No active banners' :
                 'No inactive banners'}
              </h3>
              <p className="text-sm text-slate-500 mb-4 max-w-sm mx-auto">
                {activeTab === 'all'
                  ? 'Create your first banner to showcase special offers on your homepage.'
                  : 'Switch tabs or create a new banner to get started.'}
              </p>
              <button onClick={openAdd} className="btn-primary text-sm">
                <Plus className="h-4 w-4 mr-1" /> Add Banner
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {filteredBanners.map(banner => (
                <div
                  key={banner._id}
                  className="group bg-white rounded-xl border border-slate-200 overflow-hidden hover:shadow-lg hover:border-slate-300 transition-all"
                >
                  {/* Image Preview */}
                  <div className="relative aspect-[21/9] bg-gradient-to-br from-slate-100 to-slate-200 overflow-hidden">
                    <img
                      src={banner.image}
                      alt={banner.title}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                      loading="lazy"
                    />

                    {/* Status Badge */}
                    <div className={`absolute top-2 right-2 px-2 py-1 rounded-md text-[10px] font-bold shadow-sm flex items-center gap-1 ${
                      banner.isActive
                        ? 'bg-green-500 text-white'
                        : 'bg-red-500 text-white'
                    }`}>
                      {banner.isActive ? <CheckCircle2 className="h-3 w-3" /> : <XCircle className="h-3 w-3" />}
                      {banner.isActive ? 'ACTIVE' : 'INACTIVE'}
                    </div>

                    {/* Order Badge */}
                    <div className="absolute top-2 left-2 bg-white/90 backdrop-blur-sm px-2 py-1 rounded-md text-[10px] font-bold text-slate-700 shadow-sm">
                      Order: {banner.sortOrder}
                    </div>

                    {/* Hover Actions Overlay */}
                    <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition flex items-center justify-center gap-2">
                      <button
                        onClick={() => openEdit(banner)}
                        className="p-2.5 bg-white rounded-lg hover:bg-brand-50 hover:scale-110 transition-all shadow-lg"
                        title="Edit banner"
                      >
                        <Edit className="h-4 w-4 text-brand-600" />
                      </button>
                      <button
                        onClick={() => toggleActive(banner)}
                        className="p-2.5 bg-white rounded-lg hover:bg-amber-50 hover:scale-110 transition-all shadow-lg"
                        title={banner.isActive ? 'Deactivate' : 'Activate'}
                      >
                        <Eye className={`h-4 w-4 ${banner.isActive ? 'text-amber-600' : 'text-slate-500'}`} />
                      </button>
                      <button
                        onClick={() => handleDelete(banner._id)}
                        disabled={deletingId === banner._id}
                        className="p-2.5 bg-white rounded-lg hover:bg-red-50 hover:scale-110 transition-all shadow-lg disabled:opacity-60"
                        title="Delete banner"
                      >
                        {deletingId === banner._id
                          ? <Loader2 className="h-4 w-4 animate-spin text-red-600" />
                          : <Trash2 className="h-4 w-4 text-red-600" />
                        }
                      </button>
                    </div>
                  </div>

                  {/* Info */}
                  <div className="p-3.5">
                    <h3 className="font-bold text-slate-900 text-sm line-clamp-1">{banner.title}</h3>
                    <p className="text-xs text-slate-500 mt-0.5 line-clamp-1">
                      {banner.subtitle || 'No subtitle'}
                    </p>
                    
                    <div className="mt-3 pt-3 border-t border-slate-100 flex items-center justify-between gap-2">
                      <div className="flex items-center gap-1 text-[11px] font-semibold text-slate-500 min-w-0">
                        <ArrowRight className="h-3 w-3 flex-shrink-0" />
                        <span className="truncate">{banner.link}</span>
                      </div>
                      <span className="text-[10px] font-bold text-brand-600 bg-brand-50 px-2 py-0.5 rounded flex-shrink-0">
                        {banner.linkText}
                      </span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* ============ MODAL ============ */}
      {showModal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm overflow-y-auto"
          onClick={() => setShowModal(false)}
        >
          <div
            className="bg-white rounded-2xl shadow-2xl w-full max-w-lg my-8 animate-fade-in-up"
            onClick={e => e.stopPropagation()}
          >
            {/* Header */}
            <div className="p-5 border-b border-slate-200 flex justify-between items-center sticky top-0 bg-white rounded-t-2xl z-10">
              <div className="flex items-center gap-2.5">
                <div className="p-2 rounded-lg bg-brand-50 text-brand-600">
                  <ImageIcon className="h-4 w-4" />
                </div>
                <div>
                  <h3 className="text-base font-bold text-slate-900">
                    {editingId ? 'Edit Banner' : 'Add New Banner'}
                  </h3>
                  <p className="text-xs text-slate-500">
                    {editingId ? 'Update banner details' : 'Create a new homepage banner'}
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

            <form onSubmit={handleSubmit} className="p-5 space-y-4 max-h-[calc(100vh-200px)] overflow-y-auto">
              
              {/* Image Upload */}
              <div>
                <label className="label flex items-center justify-between">
                  <span>Banner Image <span className="text-red-500">*</span></span>
                  <span className="text-xs font-normal text-slate-500">1920×600px</span>
                </label>
                <input
                  type="file"
                  accept="image/*"
                  ref={fileRef}
                  onChange={handleFileChange}
                  className="hidden"
                  id="banner-file"
                />
                <label
                  htmlFor="banner-file"
                  className="block border-2 border-dashed border-slate-300 rounded-xl overflow-hidden cursor-pointer hover:bg-slate-50 hover:border-brand-400 transition-all"
                >
                  {previewUrl ? (
                    <div className="relative group">
                      <img src={previewUrl} alt="Preview" className="w-full aspect-[21/9] object-cover" />
                      <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition flex items-center justify-center">
                        <span className="text-white text-xs font-bold bg-black/60 px-3 py-1.5 rounded-lg">
                          Change Image
                        </span>
                      </div>
                    </div>
                  ) : (
                    <div className="p-8 text-center">
                      <div className="inline-flex items-center justify-center w-12 h-12 rounded-full bg-brand-50 mb-3">
                        <ImageIcon className="h-6 w-6 text-brand-500" />
                      </div>
                      <p className="text-sm font-semibold text-slate-700 mb-1">Click to upload banner</p>
                      <p className="text-xs text-slate-500">JPG, PNG, WEBP up to 5MB</p>
                    </div>
                  )}
                </label>
              </div>

              {/* Title */}
              <div>
                <label className="label">Title <span className="text-red-500">*</span></label>
                <input
                  required
                  value={formData.title}
                  onChange={e => setFormData({ ...formData, title: e.target.value })}
                  className="input"
                  placeholder="e.g. Summer Sale 2026"
                />
              </div>

              {/* Subtitle */}
              <div>
                <label className="label">Subtitle</label>
                <input
                  value={formData.subtitle}
                  onChange={e => setFormData({ ...formData, subtitle: e.target.value })}
                  className="input"
                  placeholder="e.g. Up to 50% OFF on all fans"
                />
              </div>

              {/* Link + Link Text */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="label">Link URL</label>
                  <input
                    value={formData.link}
                    onChange={e => setFormData({ ...formData, link: e.target.value })}
                    className="input"
                    placeholder="/products"
                  />
                </div>
                <div>
                  <label className="label">Button Text</label>
                  <input
                    value={formData.linkText}
                    onChange={e => setFormData({ ...formData, linkText: e.target.value })}
                    className="input"
                    placeholder="Shop Now"
                  />
                </div>
              </div>

              {/* Sort + Active */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="label">Sort Order</label>
                  <input
                    type="number"
                    value={formData.sortOrder}
                    onChange={e => setFormData({ ...formData, sortOrder: e.target.value })}
                    className="input"
                  />
                  <p className="text-[10px] text-slate-500 mt-1">Lower number = appears first</p>
                </div>
                <div className="flex items-start sm:pt-7">
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={formData.isActive}
                      onChange={e => setFormData({ ...formData, isActive: e.target.checked })}
                      className="h-4 w-4 rounded border-slate-300 text-brand-600 focus:ring-brand-500"
                    />
                    <span className="text-sm font-medium text-slate-700">Active on site</span>
                  </label>
                </div>
              </div>

              {/* Info Note */}
              <div className="flex items-start gap-2 p-3 bg-blue-50 border border-blue-100 rounded-lg text-xs text-blue-800">
                <AlertCircle className="h-4 w-4 flex-shrink-0 mt-0.5" />
                <span>Banners with lower order values appear first on the homepage carousel.</span>
              </div>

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
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" /> Saving...
                    </>
                  ) : (
                    <>{editingId ? 'Update Banner' : 'Create Banner'}</>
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

export default AdminBanners;