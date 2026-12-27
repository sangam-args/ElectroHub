import { useEffect, useState, useRef } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import {
  Plus, Trash2, Loader2, ArrowLeft, Image as ImageIcon, X,
  AlertCircle, Package, Smartphone, Laptop, Tag, DollarSign,
  Battery, Wrench, Save, CheckCircle2, XCircle, Info, Upload,
  ShoppingBag, Zap, Hash, FileText
} from 'lucide-react';
import api from '../../api/axios.js';

const CONDITION_CONFIG = {
  'Like New': { color: 'bg-green-100 text-green-700 border-green-200', desc: 'Perfect condition, minimal use' },
  'Excellent': { color: 'bg-blue-100 text-blue-700 border-blue-200', desc: 'Minor signs of use' },
  'Good': { color: 'bg-amber-100 text-amber-700 border-amber-200', desc: 'Visible wear, fully functional' },
  'Fair': { color: 'bg-orange-100 text-orange-700 border-orange-200', desc: 'Noticeable wear, works well' },
};

const AdminUsedProductForm = () => {
  const { id } = useParams();
  const isEdit = Boolean(id);
  const navigate = useNavigate();
  const fileInputRef = useRef(null);

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [brands, setBrands] = useState([]);
  const [imageFiles, setImageFiles] = useState([]);
  const [existingImages, setExistingImages] = useState([]);

  const [formData, setFormData] = useState({
    title: '', description: '', deviceType: 'Mobile', brand: '', model: '',
    price: 0, mrp: 0, condition: 'Good', physicalCondition: '', batteryHealth: '',
    accessories: '', isSold: false, isActive: true,
    specifications: [{ key: '', value: '' }],
  });

  useEffect(() => {
    const fetchData = async () => {
      try {
        const brandRes = await api.get('/brands');
        setBrands(brandRes.data.data.brands);

        if (isEdit) {
          const { data } = await api.get(`/used-products/${id}`);
          const p = data.data.product;

          setFormData({
            title: p.title, description: p.description, deviceType: p.deviceType,
            brand: p.brand?._id || '', model: p.model, price: p.price, mrp: p.mrp,
            condition: p.condition, physicalCondition: p.physicalCondition || '',
            batteryHealth: p.batteryHealth || '', accessories: p.accessories || '',
            isSold: p.isSold, isActive: p.isActive,
            specifications: p.specifications?.length ? p.specifications : [{ key: '', value: '' }],
          });
          setExistingImages(p.images || []);
        }
      } catch (err) {
        setError('Failed to load data. Product might not exist.');
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, [id, isEdit]);

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData({ ...formData, [name]: type === 'checkbox' ? checked : value });
  };

  const processFiles = (files) => {
    const validFiles = [];
    for (let file of files) {
      if (!file.type.startsWith('image/')) return setError('Only image files are allowed.');
      if (file.size > 5 * 1024 * 1024) return setError(`"${file.name}" is too large. Max 5MB.`);
      validFiles.push(file);
    }
    setError('');
    setImageFiles((prev) => [...prev, ...validFiles]);
  };

  const handleDrop = (e) => {
    e.preventDefault();
    if (e.dataTransfer.files) processFiles(Array.from(e.dataTransfer.files));
  };

  const removeNewImage = (index) => setImageFiles((prev) => prev.filter((_, i) => i !== index));
  const removeExistingImage = (index) => setExistingImages((prev) => prev.filter((_, i) => i !== index));

  const handleSpecChange = (index, field, value) => {
    const newSpecs = [...formData.specifications];
    newSpecs[index][field] = value;
    setFormData({ ...formData, specifications: newSpecs });
  };
  const addSpec = () => setFormData({ ...formData, specifications: [...formData.specifications, { key: '', value: '' }] });
  const removeSpec = (index) => setFormData({ ...formData, specifications: formData.specifications.filter((_, i) => i !== index) });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (imageFiles.length === 0 && existingImages.length === 0) return setError('Please upload at least one device image.');
    if (Number(formData.price) <= 0 || Number(formData.mrp) <= 0) return setError('Selling price and MRP must be greater than 0.');
    if (Number(formData.price) > Number(formData.mrp)) return setError('Selling price cannot be higher than MRP.');

    setSaving(true);
    try {
      const data = new FormData();
      data.append('title', formData.title);
      data.append('description', formData.description);
      data.append('deviceType', formData.deviceType);
      data.append('brand', formData.brand);
      data.append('model', formData.model);
      data.append('price', formData.price);
      data.append('mrp', formData.mrp);
      data.append('condition', formData.condition);
      data.append('physicalCondition', formData.physicalCondition);
      data.append('batteryHealth', formData.batteryHealth);
      data.append('accessories', formData.accessories);
      data.append('isSold', formData.isSold);
      data.append('isActive', formData.isActive);
      data.append('existingImages', JSON.stringify(existingImages));
      data.append('specifications', JSON.stringify(formData.specifications.filter(s => s.key && s.value)));

      imageFiles.forEach((file) => data.append('images', file));

      if (isEdit) {
        await api.put(`/used-products/${id}`, data, { headers: { 'Content-Type': 'multipart/form-data' } });
      } else {
        await api.post('/used-products', data, { headers: { 'Content-Type': 'multipart/form-data' } });
      }
      navigate('/admin/used-products');
    } catch (err) {
      const backendErrors = err.response?.data?.errors;
      setError(backendErrors ? backendErrors.map(e => `${e.path}: ${e.message}`).join(', ') : err.response?.data?.message || 'Failed to save device');
    } finally {
      setSaving(false);
    }
  };

  const totalImages = existingImages.length + imageFiles.length;
  const priceNum = Number(formData.price) || 0;
  const mrpNum = Number(formData.mrp) || 0;
  const discountPercent = mrpNum > 0 && priceNum > 0 && mrpNum > priceNum
    ? Math.round(((mrpNum - priceNum) / mrpNum) * 100)
    : 0;

  const batteryNum = Number(formData.batteryHealth) || 0;
  const batteryColor = batteryNum >= 80 ? 'green' : batteryNum >= 60 ? 'amber' : batteryNum > 0 ? 'red' : 'slate';

  // ================ LOADING SKELETON ================
  if (loading) {
    return (
      <div className="max-w-5xl mx-auto pb-12 space-y-6">
        <div className="h-6 bg-slate-200 rounded w-32 animate-pulse" />
        <div className="bg-white rounded-2xl border border-slate-200 p-8 space-y-6">
          <div className="h-8 bg-slate-200 rounded w-48 animate-pulse" />
          <div className="grid grid-cols-2 gap-4">
            {[1, 2, 3, 4, 5, 6].map(i => (
              <div key={i} className="h-16 bg-slate-100 rounded-lg animate-pulse" />
            ))}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-5xl mx-auto pb-24 lg:pb-8">

      {/* ============ BREADCRUMB + HEADER ============ */}
      <div className="mb-6">
        <button
          onClick={() => navigate('/admin/used-products')}
          className="inline-flex items-center gap-1.5 text-sm font-semibold text-slate-500 hover:text-brand-600 mb-3 transition"
        >
          <ArrowLeft className="h-4 w-4" /> Back to Used Products
        </button>

        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight flex items-center gap-2">
              {formData.deviceType === 'Mobile' ? (
                <Smartphone className="h-7 w-7 text-brand-600" />
              ) : (
                <Laptop className="h-7 w-7 text-brand-600" />
              )}
              {isEdit ? 'Edit Device' : 'Add Second-Hand Device'}
            </h1>
            <p className="text-sm text-slate-500 mt-1">
              {isEdit ? 'Update device details and pricing' : 'List a new pre-owned device for sale'}
            </p>
          </div>

          <div className="flex items-center gap-2">
            {formData.isSold && (
              <span className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full bg-red-100 text-red-700 text-xs font-bold border border-red-200">
                <XCircle className="h-3 w-3" /> SOLD
              </span>
            )}
            <div className={`inline-flex items-center gap-2 px-3 py-2 rounded-xl text-xs font-bold ${
              formData.isActive
                ? 'bg-green-50 text-green-700 border border-green-200'
                : 'bg-slate-100 text-slate-600 border border-slate-200'
            }`}>
              {formData.isActive ? <CheckCircle2 className="h-3.5 w-3.5" /> : <XCircle className="h-3.5 w-3.5" />}
              {formData.isActive ? 'Active' : 'Inactive'}
            </div>
          </div>
        </div>
      </div>

      {/* ============ ERROR ============ */}
      {error && (
        <div className="bg-red-50 text-red-700 p-4 rounded-xl mb-6 flex items-start gap-3 border border-red-200 animate-fade-in-up">
          <AlertCircle className="h-5 w-5 shrink-0 mt-0.5" />
          <p className="text-sm font-medium">{error}</p>
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-6">

        {/* ============ SECTION 1: BASIC INFO ============ */}
        <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
          <div className="p-4 sm:p-5 border-b border-slate-100 bg-gradient-to-r from-slate-50 to-white flex items-center gap-3">
            <div className="p-2.5 rounded-xl bg-brand-100 text-brand-700">
              <Package className="h-5 w-5" />
            </div>
            <div>
              <h2 className="font-bold text-slate-900 text-sm sm:text-base">Basic Information</h2>
              <p className="text-xs text-slate-500">Device title, model, and description</p>
            </div>
          </div>

          <div className="p-4 sm:p-6 space-y-5">
            <div>
              <label className="label">Device Title <span className="text-red-500">*</span></label>
              <input
                required
                name="title"
                value={formData.title}
                onChange={handleChange}
                className="input"
                placeholder="e.g. iPhone 13 128GB (Used) — Excellent Condition"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <label className="label">Device Type <span className="text-red-500">*</span></label>
                <select name="deviceType" value={formData.deviceType} onChange={handleChange} className="input">
                  <option value="Mobile">Mobile</option>
                  <option value="Laptop">Laptop</option>
                </select>
              </div>
              <div>
                <label className="label">Brand <span className="text-red-500">*</span></label>
                <select required name="brand" value={formData.brand} onChange={handleChange} className="input">
                  <option value="">Select brand...</option>
                  {brands.map(b => <option key={b._id} value={b._id}>{b.name}</option>)}
                </select>
              </div>
              <div>
                <label className="label">Model <span className="text-red-500">*</span></label>
                <input
                  required
                  name="model"
                  value={formData.model}
                  onChange={handleChange}
                  className="input"
                  placeholder="e.g. iPhone 13"
                />
              </div>
            </div>

            <div>
              <label className="label">Description <span className="text-red-500">*</span></label>
              <textarea
                required
                name="description"
                value={formData.description}
                onChange={handleChange}
                rows={3}
                className="input resize-none"
                placeholder="Describe the device, its usage, and any special notes..."
              />
              <p className="text-[10px] text-slate-500 mt-1 text-right">
                {formData.description.length} characters
              </p>
            </div>

            <div>
              <label className="label">Accessories (In the Box)</label>
              <input
                name="accessories"
                value={formData.accessories}
                onChange={handleChange}
                className="input"
                placeholder="e.g. Original charger, box, earphones"
              />
            </div>
          </div>
        </div>

        {/* ============ SECTION 2: PRICING & CONDITION ============ */}
        <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
          <div className="p-4 sm:p-5 border-b border-slate-100 bg-gradient-to-r from-slate-50 to-white flex items-center gap-3">
            <div className="p-2.5 rounded-xl bg-green-100 text-green-700">
              <DollarSign className="h-5 w-5" />
            </div>
            <div>
              <h2 className="font-bold text-slate-900 text-sm sm:text-base">Pricing & Condition</h2>
              <p className="text-xs text-slate-500">Set your selling price and device condition</p>
            </div>
          </div>

          <div className="p-4 sm:p-6 space-y-5">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="label">Selling Price (₹) <span className="text-red-500">*</span></label>
                <div className="relative">
                  <Tag className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-green-600 pointer-events-none" />
                  <input
                    required
                    type="number"
                    min="0"
                    name="price"
                    value={formData.price}
                    onChange={handleChange}
                    className="input pl-10 font-bold text-lg"
                    placeholder="0"
                  />
                </div>
              </div>
              <div>
                <label className="label">Original MRP (₹) <span className="text-red-500">*</span></label>
                <div className="relative">
                  <Tag className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400 pointer-events-none" />
                  <input
                    required
                    type="number"
                    min="0"
                    name="mrp"
                    value={formData.mrp}
                    onChange={handleChange}
                    className="input pl-10 font-bold text-lg"
                    placeholder="0"
                  />
                </div>
              </div>
            </div>

            {/* Discount Preview */}
            {discountPercent > 0 && (
              <div className="bg-gradient-to-r from-green-50 to-white rounded-xl p-3 border border-green-200 flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Zap className="h-4 w-4 text-green-600" />
                  <span className="text-xs font-bold text-green-700">Customer saves</span>
                </div>
                <div className="text-right">
                  <p className="text-lg font-extrabold text-green-700">{discountPercent}% OFF</p>
                  <p className="text-[10px] text-green-600">₹{(mrpNum - priceNum).toLocaleString()} discount</p>
                </div>
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="label">Overall Condition <span className="text-red-500">*</span></label>
                <div className="grid grid-cols-2 gap-2">
                  {Object.keys(CONDITION_CONFIG).map(cond => (
                    <button
                      type="button"
                      key={cond}
                      onClick={() => setFormData({ ...formData, condition: cond })}
                      className={`p-2.5 rounded-lg border-2 text-xs font-bold transition-all ${
                        formData.condition === cond
                          ? `${CONDITION_CONFIG[cond].color} border-current shadow-sm`
                          : 'border-slate-200 text-slate-600 hover:border-slate-300 bg-white'
                      }`}
                    >
                      {cond}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="label">Battery Health (%)</label>
                <div className="relative">
                  <Battery className={`absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 pointer-events-none text-${batteryColor}-500`} />
                  <input
                    type="number"
                    min="0"
                    max="100"
                    name="batteryHealth"
                    value={formData.batteryHealth}
                    onChange={handleChange}
                    className="input pl-10 font-bold"
                    placeholder="e.g. 85"
                  />
                </div>
                {batteryNum > 0 && (
                  <div className="mt-2">
                    <div className="h-1.5 bg-slate-100 rounded-full overflow-hidden">
                      <div
                        className={`h-full bg-${batteryColor}-500 rounded-full transition-all`}
                        style={{ width: `${Math.min(100, batteryNum)}%` }}
                      />
                    </div>
                    <p className={`text-[10px] font-semibold mt-1 text-${batteryColor}-600`}>
                      {batteryNum >= 80 ? '✓ Excellent health' : batteryNum >= 60 ? 'Good health' : 'Needs attention'}
                    </p>
                  </div>
                )}
              </div>
            </div>

            <div>
              <label className="label">Physical Condition Details</label>
              <div className="relative">
                <Wrench className="absolute left-3.5 top-3.5 h-4 w-4 text-slate-400 pointer-events-none" />
                <textarea
                  name="physicalCondition"
                  value={formData.physicalCondition}
                  onChange={handleChange}
                  rows={2}
                  className="input pl-10 resize-none"
                  placeholder="e.g. Minor scratch on back, screen is flawless, no dents"
                />
              </div>
            </div>
          </div>
        </div>

        {/* ============ SECTION 3: MEDIA ============ */}
        <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
          <div className="p-4 sm:p-5 border-b border-slate-100 bg-gradient-to-r from-slate-50 to-white flex items-center gap-3">
            <div className="p-2.5 rounded-xl bg-purple-100 text-purple-700">
              <ImageIcon className="h-5 w-5" />
            </div>
            <div className="flex-1">
              <h2 className="font-bold text-slate-900 text-sm sm:text-base">Device Images</h2>
              <p className="text-xs text-slate-500">Show all angles of the device</p>
            </div>
            <span className="text-xs font-bold bg-purple-50 text-purple-700 px-2 py-1 rounded-full">
              {totalImages} image{totalImages !== 1 ? 's' : ''}
            </span>
          </div>

          <div className="p-4 sm:p-6 space-y-4">
            <div
              onDragOver={(e) => e.preventDefault()}
              onDrop={handleDrop}
              onClick={() => fileInputRef.current.click()}
              className="border-2 border-dashed border-slate-300 rounded-xl p-6 sm:p-8 text-center hover:bg-slate-50 hover:border-brand-400 transition-all cursor-pointer"
            >
              <input
                type="file"
                multiple
                accept="image/*"
                onChange={(e) => processFiles(Array.from(e.target.files))}
                className="hidden"
                ref={fileInputRef}
              />
              <div className="flex flex-col items-center gap-3">
                <div className="h-14 w-14 rounded-2xl bg-brand-100 flex items-center justify-center">
                  <Upload className="h-6 w-6 text-brand-600" />
                </div>
                <div>
                  <p className="text-sm font-bold text-slate-800">Click or drag images here</p>
                  <p className="text-xs text-slate-500 mt-1">JPG, PNG, WEBP up to 5MB each</p>
                </div>
              </div>
            </div>

            {totalImages > 0 && (
              <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-6 gap-3">
                {existingImages.map((img, i) => (
                  <div key={`old-${i}`} className="relative aspect-square rounded-xl border-2 border-slate-200 overflow-hidden group bg-slate-900">
                    <img src={img} className="h-full w-full object-cover" alt={`Device ${i + 1}`} />
                    <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition flex items-center justify-center">
                      <button
                        type="button"
                        onClick={() => removeExistingImage(i)}
                        className="bg-red-500 hover:bg-red-600 text-white rounded-full p-1.5 transition"
                        title="Remove"
                      >
                        <X className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>
                ))}
                {imageFiles.map((file, i) => (
                  <div key={`new-${i}`} className="relative aspect-square rounded-xl border-2 border-brand-300 overflow-hidden group bg-slate-900">
                    <img src={URL.createObjectURL(file)} className="h-full w-full object-cover" alt="New upload" />
                    <div className="absolute top-1 left-1 bg-brand-600 text-white text-[9px] font-bold px-1.5 py-0.5 rounded">
                      NEW
                    </div>
                    <button
                      type="button"
                      onClick={() => removeNewImage(i)}
                      className="absolute top-1 right-1 bg-red-500 hover:bg-red-600 text-white rounded-full p-1 transition"
                      title="Remove"
                    >
                      <X className="h-3 w-3" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* ============ SECTION 4: SPECIFICATIONS ============ */}
        <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
          <div className="p-4 sm:p-5 border-b border-slate-100 bg-gradient-to-r from-slate-50 to-white flex items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <div className="p-2.5 rounded-xl bg-indigo-100 text-indigo-700">
                <FileText className="h-5 w-5" />
              </div>
              <div>
                <h2 className="font-bold text-slate-900 text-sm sm:text-base">Specifications</h2>
                <p className="text-xs text-slate-500">RAM, storage, processor, etc.</p>
              </div>
            </div>
            <button
              type="button"
              onClick={addSpec}
              className="flex items-center gap-1.5 rounded-lg bg-brand-600 px-3 py-2 text-xs font-bold text-white hover:bg-brand-700 transition"
            >
              <Plus className="h-3.5 w-3.5" /> Add Row
            </button>
          </div>

          <div className="p-4 sm:p-6 space-y-2">
            {formData.specifications.length === 0 ? (
              <div className="text-center py-8 text-slate-400">
                <FileText className="h-10 w-10 mx-auto mb-2 opacity-30" />
                <p className="text-sm">No specifications added</p>
              </div>
            ) : (
              formData.specifications.map((spec, i) => (
                <div key={i} className="flex items-center gap-2">
                  <input
                    placeholder="Key (e.g. RAM)"
                    value={spec.key}
                    onChange={(e) => handleSpecChange(i, 'key', e.target.value)}
                    className="input py-2 flex-1 text-sm"
                  />
                  <input
                    placeholder="Value (e.g. 8GB)"
                    value={spec.value}
                    onChange={(e) => handleSpecChange(i, 'value', e.target.value)}
                    className="input py-2 flex-1 text-sm"
                  />
                  <button
                    type="button"
                    onClick={() => removeSpec(i)}
                    className="p-2 text-red-500 hover:bg-red-50 rounded-lg transition flex-shrink-0"
                    title="Remove"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              ))
            )}
          </div>
        </div>

        {/* ============ SECTION 5: STATUS ============ */}
        <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
          <div className="p-4 sm:p-5 border-b border-slate-100 bg-gradient-to-r from-slate-50 to-white flex items-center gap-3">
            <div className="p-2.5 rounded-xl bg-amber-100 text-amber-700">
              <CheckCircle2 className="h-5 w-5" />
            </div>
            <div>
              <h2 className="font-bold text-slate-900 text-sm sm:text-base">Device Status</h2>
              <p className="text-xs text-slate-500">Control visibility and availability</p>
            </div>
          </div>

          <div className="p-4 sm:p-6 grid grid-cols-1 sm:grid-cols-2 gap-4">
            {/* Active Toggle */}
            <label
              className={`relative flex items-start gap-3 p-4 rounded-xl border-2 cursor-pointer transition-all ${
                formData.isActive
                  ? 'bg-green-50 border-green-300 shadow-sm'
                  : 'bg-slate-50 border-slate-200 hover:border-slate-300'
              }`}
            >
              <input
                type="checkbox"
                name="isActive"
                checked={formData.isActive}
                onChange={handleChange}
                className="sr-only"
              />
              <div className={`relative flex-shrink-0 w-12 h-6 rounded-full transition-colors ${
                formData.isActive ? 'bg-green-500' : 'bg-slate-300'
              }`}>
                <div className={`absolute top-0.5 h-5 w-5 rounded-full bg-white shadow-md transition-transform ${
                  formData.isActive ? 'translate-x-6' : 'translate-x-0.5'
                }`}></div>
              </div>
              <div className="flex-1">
                <p className="font-bold text-slate-900 text-sm">
                  {formData.isActive ? 'Active' : 'Inactive'}
                </p>
                <p className="text-xs text-slate-500 mt-0.5">
                  {formData.isActive ? 'Visible on website' : 'Hidden from customers'}
                </p>
              </div>
            </label>

            {/* Sold Toggle */}
            <label
              className={`relative flex items-start gap-3 p-4 rounded-xl border-2 cursor-pointer transition-all ${
                formData.isSold
                  ? 'bg-red-50 border-red-300 shadow-sm'
                  : 'bg-slate-50 border-slate-200 hover:border-slate-300'
              }`}
            >
              <input
                type="checkbox"
                name="isSold"
                checked={formData.isSold}
                onChange={handleChange}
                className="sr-only"
              />
              <div className={`relative flex-shrink-0 w-12 h-6 rounded-full transition-colors ${
                formData.isSold ? 'bg-red-500' : 'bg-slate-300'
              }`}>
                <div className={`absolute top-0.5 h-5 w-5 rounded-full bg-white shadow-md transition-transform ${
                  formData.isSold ? 'translate-x-6' : 'translate-x-0.5'
                }`}></div>
              </div>
              <div className="flex-1">
                <p className="font-bold text-slate-900 text-sm">
                  {formData.isSold ? 'Sold' : 'Available'}
                </p>
                <p className="text-xs text-slate-500 mt-0.5">
                  {formData.isSold ? 'Marked as sold out' : 'Available for purchase'}
                </p>
              </div>
            </label>
          </div>
        </div>

        {/* ============ MOBILE STICKY SAVE ============ */}
        <div className="lg:hidden fixed bottom-0 left-0 right-0 bg-white border-t border-slate-200 p-4 shadow-xl z-40">
          <div className="flex gap-3">
            <button
              type="button"
              onClick={() => navigate('/admin/used-products')}
              className="btn-outline flex-1 py-3"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving}
              className="btn-primary flex-1 py-3 flex items-center justify-center gap-2"
            >
              {saving ? (
                <><Loader2 className="h-4 w-4 animate-spin" /> Saving...</>
              ) : (
                <><Save className="h-4 w-4" /> {isEdit ? 'Save' : 'Add Device'}</>
              )}
            </button>
          </div>
        </div>

        {/* ============ DESKTOP ACTIONS ============ */}
        <div className="hidden lg:flex items-center justify-end gap-3 pt-4 border-t border-slate-200">
          <button
            type="button"
            onClick={() => navigate('/admin/used-products')}
            className="btn-outline py-3 px-8"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={saving}
            className="btn-primary py-3 px-10 text-base shadow-md flex items-center gap-2"
          >
            {saving ? (
              <><Loader2 className="h-5 w-5 animate-spin" /> Saving...</>
            ) : (
              <><Save className="h-5 w-5" /> {isEdit ? 'Save Changes' : 'Add Device'}</>
            )}
          </button>
        </div>
      </form>
    </div>
  );
};

export default AdminUsedProductForm;