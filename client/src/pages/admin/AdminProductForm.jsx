import { useEffect, useState, useRef } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import {
  Plus, Trash2, Loader2, ArrowLeft, Image as ImageIcon, X,
  AlertCircle, PlaySquare, Package, Tag, DollarSign, FileText,
  Save, XCircle, CheckCircle2, Zap, Info, Upload, Search
} from 'lucide-react';
import api from '../../api/axios.js';

const AdminProductForm = () => {
  const { id } = useParams();
  const isEdit = Boolean(id);
  const navigate = useNavigate();
  const fileInputRef = useRef(null);

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [categories, setCategories] = useState([]);
  const [brands, setBrands] = useState([]);

  const [imageFiles, setImageFiles] = useState([]);
  const [existingImages, setExistingImages] = useState([]);

  const [retailMax, setRetailMax] = useState(49);
  const [retailPrice, setRetailPrice] = useState(0);
  const [wholesalePrice, setWholesalePrice] = useState(0);

  // NEW: Search Keywords State
  const [keywordsInput, setKeywordsInput] = useState('');

  const [formData, setFormData] = useState({
    name: '', sku: '', description: '', category: '', brand: '',
    stock: 0, warranty: '', isActive: true,
    unitType: 'Piece', piecesPerBox: 1,
    specifications: [{ key: '', value: '' }],
  });

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [catRes, brandRes] = await Promise.all([
          api.get('/categories'),
          api.get('/brands'),
        ]);
        setCategories(catRes.data.data.categories);
        setBrands(brandRes.data.data.brands);

        if (isEdit) {
          const { data } = await api.get(`/admin/products/${id}`);
          const p = data.data.product;

          setFormData({
            name: p.name, sku: p.sku, description: p.description,
            category: p.category?._id || '', brand: p.brand?._id || '',
            stock: p.stock, warranty: p.warranty || '',
            isActive: p.isActive, unitType: p.unitType || 'Piece', piecesPerBox: p.piecesPerBox || 1,
            specifications: p.specifications?.length ? p.specifications : [{ key: '', value: '' }],
          });

          setExistingImages(p.images || []);

          // Load existing search keywords
          setKeywordsInput(p.searchKeywords?.join(', ') || '');

          if (p.pricingSlabs && p.pricingSlabs.length > 0) {
            const retail = p.pricingSlabs.find(s => s.minQty === 1) || p.pricingSlabs[0];
            const whole = p.pricingSlabs.find(s => s.minQty > 1);
            setRetailMax(retail.maxQty || 49);
            setRetailPrice(retail.pricePerUnit);
            if (whole) setWholesalePrice(whole.pricePerUnit);
          }
        }
      } catch (err) {
        console.error(err);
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
    const maxSize = 10 * 1024 * 1024;

    for (let file of files) {
      if (!file.type.startsWith('image/') && !file.type.startsWith('video/')) {
        setError('Only image or video files are allowed.');
        return;
      }
      if (file.size > maxSize) {
        setError(`File "${file.name}" is too large. Max size is 10MB.`);
        return;
      }
      validFiles.push(file);
    }

    setError('');
    setImageFiles((prev) => [...prev, ...validFiles]);
  };

  const handleImageChange = (e) => {
    if (e.target.files) processFiles(Array.from(e.target.files));
    e.target.value = null;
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
    if (imageFiles.length === 0 && existingImages.length === 0) return setError('Please upload at least one image/video.');
    if (retailPrice <= 0) return setError('Retail price must be greater than 0.');

    setSaving(true);
    try {
      const slabs = [{ minQty: 1, maxQty: Number(retailMax), pricePerUnit: Number(retailPrice) }];
      if (wholesalePrice > 0) {
        slabs.push({ minQty: Number(retailMax) + 1, maxQty: null, pricePerUnit: Number(wholesalePrice) });
      } else {
        slabs[0].maxQty = null;
      }

      const data = new FormData();
      data.append('name', formData.name);
      data.append('sku', formData.sku);
      data.append('description', formData.description);
      data.append('category', formData.category);
      data.append('brand', formData.brand);
      data.append('stock', formData.stock);
      data.append('warranty', formData.warranty);
      data.append('isActive', formData.isActive);
      data.append('unitType', formData.unitType);
      data.append('piecesPerBox', formData.piecesPerBox);
      data.append('pricingSlabs', JSON.stringify(slabs));
      data.append('specifications', JSON.stringify(formData.specifications.filter(s => s.key && s.value)));
      data.append('existingImages', JSON.stringify(existingImages));
      
      // NEW: Append Search Keywords
      data.append('searchKeywords', keywordsInput);

      imageFiles.forEach((file) => data.append('images', file));

      if (isEdit) {
        await api.put(`/products/${id}`, data, { headers: { 'Content-Type': 'multipart/form-data' } });
      } else {
        await api.post('/products', data, { headers: { 'Content-Type': 'multipart/form-data' } });
      }
      navigate('/admin/products');
    } catch (err) {
      const backendErrors = err.response?.data?.errors;
      setError(backendErrors ? backendErrors.map(e => `${e.path}: ${e.message}`).join(', ') : err.response?.data?.message || 'Failed to save product');
    } finally {
      setSaving(false);
    }
  };

  const isVideo = (url) => url.endsWith('.mp4') || url.endsWith('.webm');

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

  const totalImages = existingImages.length + imageFiles.length;

  return (
    <div className="max-w-5xl mx-auto pb-24 lg:pb-12">

      {/* ============ BREADCRUMB + HEADER ============ */}
      <div className="mb-6">
        <button
          onClick={() => navigate('/admin/products')}
          className="inline-flex items-center gap-1.5 text-sm font-semibold text-slate-500 hover:text-brand-600 mb-3 transition"
        >
          <ArrowLeft className="h-4 w-4" /> Back to Products
        </button>

        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
              {isEdit ? 'Edit Product' : 'Add New Product'}
            </h1>
            <p className="text-sm text-slate-500 mt-1">
              {isEdit ? 'Update product details, pricing, and media' : 'Fill in the details to create a new product'}
            </p>
          </div>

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
              <p className="text-xs text-slate-500">Product name, SKU, category, and stock</p>
            </div>
          </div>

          <div className="p-4 sm:p-6 space-y-5">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="label">Product Name <span className="text-red-500">*</span></label>
                <input
                  required
                  name="name"
                  value={formData.name}
                  onChange={handleChange}
                  className="input"
                  placeholder="e.g. Havells Stealth Air Fan"
                />
                <p className="text-[10px] text-slate-500 mt-1">URL slug will be auto-generated</p>
              </div>
              <div>
                <label className="label">SKU (Unique) <span className="text-red-500">*</span></label>
                <input
                  required
                  name="sku"
                  value={formData.sku}
                  onChange={handleChange}
                  className="input uppercase font-mono"
                  placeholder="e.g. HAV-FAN-001"
                />
              </div>
              <div>
                <label className="label">Category <span className="text-red-500">*</span></label>
                <select required name="category" value={formData.category} onChange={handleChange} className="input">
                  <option value="">Select category...</option>
                  {categories.filter(c => c.parent).map(c => (
                    <option key={c._id} value={c._id}>{c.name}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="label">Brand <span className="text-red-500">*</span></label>
                <select required name="brand" value={formData.brand} onChange={handleChange} className="input">
                  <option value="">Select brand...</option>
                  {brands.map(b => (
                    <option key={b._id} value={b._id}>{b.name}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="label">Stock Quantity <span className="text-red-500">*</span></label>
                <input
                  required
                  type="number"
                  min="0"
                  name="stock"
                  value={formData.stock}
                  onChange={handleChange}
                  className="input"
                />
              </div>
              <div>
                <label className="label">Warranty Info</label>
                <input
                  name="warranty"
                  value={formData.warranty}
                  onChange={handleChange}
                  className="input"
                  placeholder="e.g. 2 Years"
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
                rows="4"
                className="input resize-none"
                placeholder="Detailed product description..."
              />
              <p className="text-[10px] text-slate-500 mt-1 text-right">
                {formData.description.length} characters
              </p>
            </div>

            {/* ============ SEARCH KEYWORDS (NEW) ============ */}
            <div className="bg-gradient-to-br from-indigo-50 to-white rounded-xl p-4 border-2 border-indigo-200 shadow-sm">
              <div className="flex items-center gap-2 mb-2">
                <div className="p-1.5 rounded-lg bg-indigo-100 text-indigo-700">
                  <Search className="h-3.5 w-3.5" />
                </div>
                <label className="label !mb-0 text-indigo-800 font-bold">
                  Search Keywords <span className="text-xs font-normal text-slate-500">(optional)</span>
                </label>
              </div>
              <input
                value={keywordsInput}
                onChange={(e) => setKeywordsInput(e.target.value)}
                className="input bg-white"
                placeholder="e.g. mobile, phone, smartphone, android"
              />
              <p className="text-[10px] text-indigo-600 font-medium mt-1.5 flex items-center gap-1">
                <Info className="h-3 w-3" />
                Comma-separated keywords help customers find this product using common words.
              </p>
              
              {/* Live keyword preview */}
              {keywordsInput && (
                <div className="flex flex-wrap gap-1.5 mt-2.5">
                  {keywordsInput.split(',').map(k => k.trim()).filter(Boolean).map((kw, i) => (
                    <span key={i} className="text-[10px] font-bold bg-indigo-100 text-indigo-700 px-2 py-0.5 rounded-full">
                      {kw}
                    </span>
                  ))}
                </div>
              )}
            </div>

            <div className="flex items-center gap-3 p-3 rounded-xl bg-slate-50 border border-slate-200">
              <input
                type="checkbox"
                id="isActive"
                name="isActive"
                checked={formData.isActive}
                onChange={handleChange}
                className="h-4 w-4 rounded border-slate-300 text-brand-600 focus:ring-brand-500 cursor-pointer"
              />
              <label htmlFor="isActive" className="flex-1 cursor-pointer">
                <p className="text-sm font-semibold text-slate-900">Product is Active</p>
                <p className="text-xs text-slate-500">Inactive products won't show on the store</p>
              </label>
            </div>
          </div>
        </div>

        {/* ============ SECTION 2: MEDIA ============ */}
        <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
          <div className="p-4 sm:p-5 border-b border-slate-100 bg-gradient-to-r from-slate-50 to-white flex items-center gap-3">
            <div className="p-2.5 rounded-xl bg-purple-100 text-purple-700">
              <ImageIcon className="h-5 w-5" />
            </div>
            <div className="flex-1">
              <h2 className="font-bold text-slate-900 text-sm sm:text-base">Product Media</h2>
              <p className="text-xs text-slate-500">Images and videos for the gallery</p>
            </div>
            <span className="text-xs font-bold bg-purple-50 text-purple-700 px-2 py-1 rounded-full">
              {totalImages} files
            </span>
          </div>

          <div className="p-4 sm:p-6 space-y-4">
            {/* Drop Zone */}
            <div
              onDragOver={(e) => e.preventDefault()}
              onDrop={handleDrop}
              onClick={() => fileInputRef.current.click()}
              className="border-2 border-dashed border-slate-300 rounded-xl p-6 sm:p-8 text-center hover:bg-slate-50 hover:border-brand-400 transition-all cursor-pointer"
            >
              <input
                type="file"
                multiple
                accept="image/*,video/mp4,video/webm"
                onChange={handleImageChange}
                className="hidden"
                ref={fileInputRef}
              />
              <div className="flex flex-col items-center gap-3">
                <div className="h-14 w-14 rounded-2xl bg-brand-100 flex items-center justify-center">
                  <Upload className="h-6 w-6 text-brand-600" />
                </div>
                <div>
                  <p className="text-sm font-bold text-slate-800">Click or drag files here</p>
                  <p className="text-xs text-slate-500 mt-1">
                    Images (JPEG, PNG, WEBP) & Videos (MP4, WEBM) up to 10MB
                  </p>
                </div>
              </div>
            </div>

            {/* Previews */}
            {totalImages > 0 && (
              <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-6 gap-3">
                {existingImages.map((img, i) => (
                  <div key={`old-${i}`} className="relative aspect-square rounded-xl border-2 border-slate-200 overflow-hidden group bg-slate-900">
                    {isVideo(img) ? (
                      <>
                        <video src={img} className="h-full w-full object-cover" />
                        <div className="absolute inset-0 flex items-center justify-center pointer-events-none bg-black/20">
                          <PlaySquare className="h-6 w-6 text-white" />
                        </div>
                      </>
                    ) : (
                      <img src={img} className="h-full w-full object-cover" alt={`Product ${i + 1}`} />
                    )}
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
                    {file.type.startsWith('video/') ? (
                      <>
                        <video src={URL.createObjectURL(file)} className="h-full w-full object-cover" />
                        <div className="absolute inset-0 flex items-center justify-center pointer-events-none bg-black/20">
                          <PlaySquare className="h-6 w-6 text-white" />
                        </div>
                      </>
                    ) : (
                      <img src={URL.createObjectURL(file)} className="h-full w-full object-cover" alt="New upload" />
                    )}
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

        {/* ============ SECTION 3: PACKAGING ============ */}
        <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
          <div className="p-4 sm:p-5 border-b border-slate-100 bg-gradient-to-r from-slate-50 to-white flex items-center gap-3">
            <div className="p-2.5 rounded-xl bg-amber-100 text-amber-700">
              <Tag className="h-5 w-5" />
            </div>
            <div>
              <h2 className="font-bold text-slate-900 text-sm sm:text-base">Packaging Details</h2>
              <p className="text-xs text-slate-500">How the product is sold and packed</p>
            </div>
          </div>

          <div className="p-4 sm:p-6 grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="label">Unit Type</label>
              <select name="unitType" value={formData.unitType} onChange={handleChange} className="input">
                <option value="Piece">Piece / Pic</option>
                <option value="Box">Box</option>
                <option value="Carton">Carton</option>
                <option value="Cello">Cello</option>
              </select>
            </div>
            <div>
              <label className="label">Pieces Per Box</label>
              <input
                type="number"
                min="1"
                name="piecesPerBox"
                value={formData.piecesPerBox}
                onChange={handleChange}
                className="input"
              />
              <p className="text-[10px] text-slate-500 mt-1">For internal reference (e.g., 1 box = 10 pcs)</p>
            </div>
          </div>
        </div>

        {/* ============ SECTION 4: PRICING ============ */}
        <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
          <div className="p-4 sm:p-5 border-b border-slate-100 bg-gradient-to-r from-slate-50 to-white flex items-center gap-3">
            <div className="p-2.5 rounded-xl bg-green-100 text-green-700">
              <DollarSign className="h-5 w-5" />
            </div>
            <div>
              <h2 className="font-bold text-slate-900 text-sm sm:text-base">Pricing Engine</h2>
              <p className="text-xs text-slate-500">Retail and wholesale rates based on quantity</p>
            </div>
          </div>

          <div className="p-4 sm:p-6">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {/* Retail Range */}
              <div className="bg-gradient-to-br from-brand-50 to-white p-4 rounded-xl border-2 border-brand-200 shadow-sm">
                <div className="flex items-center gap-1.5 mb-3">
                  <span className="text-[10px] font-bold bg-brand-600 text-white px-2 py-0.5 rounded-full">
                    RETAIL
                  </span>
                </div>
                <label className="label text-brand-700 font-bold text-xs">Quantity Range</label>
                <div className="flex items-center gap-2 mt-1.5">
                  <input
                    type="number"
                    value="1"
                    disabled
                    className="input bg-slate-100 text-center w-16 font-bold text-slate-600"
                  />
                  <span className="text-slate-400 font-bold text-sm">to</span>
                  <input
                    type="number"
                    min="1"
                    value={retailMax}
                    onChange={(e) => setRetailMax(e.target.value)}
                    className="input text-center w-full font-bold"
                  />
                </div>
                <p className="text-[10px] text-brand-600 font-semibold mt-2">
                  For orders 1 - {retailMax} units
                </p>
              </div>

              {/* Retail Price */}
              <div className="bg-gradient-to-br from-brand-50 to-white p-4 rounded-xl border-2 border-brand-200 shadow-sm">
                <div className="flex items-center gap-1.5 mb-3">
                  <span className="text-[10px] font-bold bg-brand-600 text-white px-2 py-0.5 rounded-full">
                    PRICE
                  </span>
                </div>
                <label className="label text-brand-700 font-bold text-xs">Retail Price (₹ / Unit)</label>
                <input
                  type="number"
                  min="0"
                  value={retailPrice}
                  onChange={(e) => setRetailPrice(e.target.value)}
                  className="input font-extrabold text-xl mt-1.5 text-center"
                  placeholder="0"
                />
                <p className="text-[10px] text-brand-600 font-semibold mt-2">
                  ₹{Number(retailPrice || 0).toLocaleString()} per unit
                </p>
              </div>

              {/* Wholesale */}
              <div className="bg-gradient-to-br from-green-50 to-white p-4 rounded-xl border-2 border-green-200 shadow-sm">
                <div className="flex items-center gap-1.5 mb-3">
                  <span className="text-[10px] font-bold bg-green-600 text-white px-2 py-0.5 rounded-full flex items-center gap-1">
                    <Zap className="h-2.5 w-2.5" /> WHOLESALE
                  </span>
                </div>
                <label className="label text-green-700 font-bold text-xs">Wholesale Price (₹ / Unit)</label>
                <div className="flex items-center gap-2 mt-1.5">
                  <span className="text-green-700 font-bold whitespace-nowrap bg-green-100 px-2.5 py-2 rounded-lg text-sm">
                    {Number(retailMax) + 1}+
                  </span>
                  <input
                    type="number"
                    min="0"
                    value={wholesalePrice}
                    onChange={(e) => setWholesalePrice(e.target.value)}
                    className="input font-extrabold text-xl text-center"
                    placeholder="0"
                  />
                </div>
                <p className="text-[10px] text-green-600 font-semibold mt-2">
                  {wholesalePrice > 0
                    ? `₹${Number(wholesalePrice).toLocaleString()} per unit`
                    : 'Leave 0 for no wholesale rate'}
                </p>
              </div>
            </div>

            {/* Info Note */}
            <div className="flex items-start gap-2 p-3 bg-blue-50 border border-blue-200 rounded-xl text-xs text-blue-800 mt-4">
              <Info className="h-4 w-4 flex-shrink-0 mt-0.5" />
              <span>
                <strong>Example:</strong> Customer buys 60 units → Wholesale price applies (₹{wholesalePrice || 'X'}/unit).
                Customer buys 10 units → Retail price applies (₹{retailPrice || 'Y'}/unit).
              </span>
            </div>
          </div>
        </div>

        {/* ============ SECTION 5: SPECIFICATIONS ============ */}
        <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
          <div className="p-4 sm:p-5 border-b border-slate-100 bg-gradient-to-r from-slate-50 to-white flex items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <div className="p-2.5 rounded-xl bg-indigo-100 text-indigo-700">
                <FileText className="h-5 w-5" />
              </div>
              <div>
                <h2 className="font-bold text-slate-900 text-sm sm:text-base">Specifications</h2>
                <p className="text-xs text-slate-500">Technical details and features</p>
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
                    placeholder="Key (e.g. Color)"
                    value={spec.key}
                    onChange={(e) => handleSpecChange(i, 'key', e.target.value)}
                    className="input py-2 flex-1 text-sm"
                  />
                  <input
                    placeholder="Value (e.g. Black)"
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

        {/* ============ STICKY SAVE BAR (Mobile) ============ */}
        <div className="lg:hidden fixed bottom-0 left-0 right-0 bg-white border-t border-slate-200 p-4 shadow-xl z-40">
          <div className="flex gap-3">
            <button
              type="button"
              onClick={() => navigate('/admin/products')}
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
                <><Save className="h-4 w-4" /> {isEdit ? 'Save' : 'Create'}</>
              )}
            </button>
          </div>
        </div>

        {/* ============ DESKTOP ACTIONS ============ */}
        <div className="hidden lg:flex items-center justify-end gap-3 pt-4 border-t border-slate-200">
          <button
            type="button"
            onClick={() => navigate('/admin/products')}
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
              <><Save className="h-5 w-5" /> {isEdit ? 'Save Changes' : 'Create Product'}</>
            )}
          </button>
        </div>
      </form>
    </div>
  );
};

export default AdminProductForm;