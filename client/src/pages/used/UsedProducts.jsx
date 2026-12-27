import { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { Search, Filter, ChevronLeft, ChevronRight, Loader2, Smartphone, Laptop, IndianRupee } from 'lucide-react';
import api from '../../api/axios.js';

const UsedProducts = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const [products, setProducts] = useState([]);
  const [brands, setBrands] = useState([]);
  const [loading, setLoading] = useState(true);
  const [pagination, setPagination] = useState({ page: 1, pages: 1 });

  const deviceType = searchParams.get('deviceType') || '';
  const brand = searchParams.get('brand') || '';
  const condition = searchParams.get('condition') || '';
  const q = searchParams.get('q') || '';
  const sort = searchParams.get('sort') || 'newest';
  const page = parseInt(searchParams.get('page')) || 1;
  
  // Budget states
  const minPrice = searchParams.get('minPrice') || '';
  const maxPrice = searchParams.get('maxPrice') || '';

  useEffect(() => {
    api.get('/brands').then(res => setBrands(res.data.data.brands)).catch(console.error);
  }, []);

  useEffect(() => {
    const fetchProducts = async () => {
      setLoading(true);
      try {
        const params = { page, limit: 12, sort };
        if (deviceType) params.deviceType = deviceType;
        if (brand) params.brand = brand;
        if (condition) params.condition = condition;
        if (q) params.q = q;
        if (minPrice) params.minPrice = minPrice;
        if (maxPrice) params.maxPrice = maxPrice;

        const { data } = await api.get('/used-products', { params });
        setProducts(data.data.products);
        setPagination(data.data.pagination);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchProducts();
  }, [deviceType, brand, condition, q, sort, page, minPrice, maxPrice]);

  const updateFilter = (key, value) => {
    const newParams = new URLSearchParams(searchParams);
    if (value) newParams.set(key, value); else newParams.delete(key);
    if (key !== 'page') newParams.set('page', '1');
    setSearchParams(newParams);
  };

  // Budget select handler
  const handleBudgetSelect = (min, max) => {
    const newParams = new URLSearchParams(searchParams);
    if (min) newParams.set('minPrice', min); else newParams.delete('minPrice');
    if (max) newParams.set('maxPrice', max); else newParams.delete('maxPrice');
    newParams.set('page', '1');
    setSearchParams(newParams);
  };

  // Helper to highlight selected budget
  const isBudgetActive = (min, max) => {
    const currentMin = minPrice || '';
    const currentMax = maxPrice || '';
    return currentMin === (min ? String(min) : '') && currentMax === (max ? String(max) : '');
  };

  const budgetRanges = [
    { label: 'Under ₹20,000', min: 0, max: 20000 },
    { label: '₹20,000 - ₹40,000', min: 20000, max: 40000 },
    { label: '₹40,000 - ₹60,000', min: 40000, max: 60000 },
    { label: 'Above ₹60,000', min: 60000, max: null },
  ];

  return (
    <div className="mx-auto max-w-7xl px-4 py-8">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-slate-900">Second-Hand Devices</h1>
        <p className="text-sm text-slate-500 mt-1">Quality-checked used mobiles & laptops at the best prices.</p>
      </div>

      {/* Quick Filters */}
      <div className="flex gap-3 mb-6 flex-wrap">
        <button onClick={() => updateFilter('deviceType', '')} className={`px-4 py-2 rounded-lg text-sm font-semibold border transition ${!deviceType ? 'bg-brand-600 text-white border-brand-600' : 'bg-white border-slate-300 text-slate-700 hover:bg-slate-50'}`}>All</button>
        <button onClick={() => updateFilter('deviceType', 'Mobile')} className={`px-4 py-2 rounded-lg text-sm font-semibold border transition flex items-center gap-2 ${deviceType === 'Mobile' ? 'bg-brand-600 text-white border-brand-600' : 'bg-white border-slate-300 text-slate-700 hover:bg-slate-50'}`}><Smartphone className="h-4 w-4"/> Mobiles</button>
        <button onClick={() => updateFilter('deviceType', 'Laptop')} className={`px-4 py-2 rounded-lg text-sm font-semibold border transition flex items-center gap-2 ${deviceType === 'Laptop' ? 'bg-brand-600 text-white border-brand-600' : 'bg-white border-slate-300 text-slate-700 hover:bg-slate-50'}`}><Laptop className="h-4 w-4"/> Laptops</button>
      </div>

      <div className="flex flex-col md:flex-row gap-8">
        {/* Sidebar Filters */}
        <aside className="w-full md:w-64 flex-shrink-0 space-y-6">
          
          <div className="card p-5">
            <h3 className="font-semibold text-slate-800 mb-3 flex items-center gap-2"><Search className="h-4 w-4" /> Search</h3>
            <input 
              type="text" placeholder="Search devices..." defaultValue={q}
              onKeyDown={(e) => { if (e.key === 'Enter') updateFilter('q', e.target.value); }}
              className="input"
            />
          </div>

          {/* NEW: BUDGET FILTER */}
          <div className="card p-5">
            <h3 className="font-semibold text-slate-800 mb-3 flex items-center gap-2"><IndianRupee className="h-4 w-4" /> Budget</h3>
            <ul className="space-y-2 text-sm">
              <li>
                <button onClick={() => handleBudgetSelect(null, null)} className={`${!minPrice && !maxPrice ? 'text-brand-700 font-bold' : 'text-slate-600 hover:text-brand-600'}`}>Any Budget</button>
              </li>
              {budgetRanges.map((range, idx) => (
                <li key={idx}>
                  <button 
                    onClick={() => handleBudgetSelect(range.min, range.max)} 
                    className={`${isBudgetActive(range.min, range.max) ? 'text-brand-700 font-bold' : 'text-slate-600 hover:text-brand-600'}`}
                  >
                    {range.label}
                  </button>
                </li>
              ))}
            </ul>
          </div>

          <div className="card p-5">
            <h3 className="font-semibold text-slate-800 mb-3 flex items-center gap-2"><Filter className="h-4 w-4" /> Condition</h3>
            <ul className="space-y-2 text-sm">
              <li><button onClick={() => updateFilter('condition', '')} className={`${!condition ? 'text-brand-700 font-bold' : 'text-slate-600 hover:text-brand-600'}`}>All Conditions</button></li>
              {['Like New', 'Excellent', 'Good', 'Fair'].map(c => (
                <li key={c}><button onClick={() => updateFilter('condition', c)} className={`${condition === c ? 'text-brand-700 font-bold' : 'text-slate-600 hover:text-brand-600'}`}>{c}</button></li>
              ))}
            </ul>
          </div>

          <div className="card p-5">
            <h3 className="font-semibold text-slate-800 mb-3 flex items-center gap-2"><Filter className="h-4 w-4" /> Brand</h3>
            <ul className="space-y-2 text-sm max-h-60 overflow-y-auto">
              <li><button onClick={() => updateFilter('brand', '')} className={`${!brand ? 'text-brand-700 font-bold' : 'text-slate-600 hover:text-brand-600'}`}>All Brands</button></li>
              {brands.map(b => (
                <li key={b._id}><button onClick={() => updateFilter('brand', b._id)} className={`${brand === b._id ? 'text-brand-700 font-bold' : 'text-slate-600 hover:text-brand-600'}`}>{b.name}</button></li>
              ))}
            </ul>
          </div>
        </aside>

        {/* Products Grid */}
        <div className="flex-1">
          <div className="mb-4 flex justify-between items-center">
            <span className="text-sm text-slate-500 font-medium">{pagination.total} devices found</span>
            <select value={sort} onChange={(e) => updateFilter('sort', e.target.value)} className="input max-w-[200px] py-1.5 text-sm">
              <option value="newest">Newest First</option>
              <option value="price_asc">Price: Low to High</option>
              <option value="price_desc">Price: High to Low</option>
            </select>
          </div>

          {loading ? (
            <div className="flex justify-center py-20"><Loader2 className="h-8 w-8 animate-spin text-brand-600" /></div>
          ) : products.length === 0 ? (
            <div className="text-center py-20 text-slate-500 card p-8">
              <p className="text-lg">No devices found in this criteria.</p>
              <button onClick={() => setSearchParams({})} className="text-brand-600 hover:underline mt-2">Clear all filters</button>
            </div>
          ) : (
            <>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                {products.map((product) => (
                  <Link to={`/used-products/${product._id}`} key={product._id} className="card group overflow-hidden flex flex-col hover:shadow-md transition relative">
                    {product.isSold && (
                      <div className="absolute top-3 right-3 z-10 bg-red-600 text-white text-xs font-bold px-2 py-1 rounded">SOLD</div>
                    )}
                    <div className="aspect-square bg-slate-100 p-4 flex items-center justify-center relative">
                      <img src={product.images[0]} alt={product.title} className="h-full w-full object-contain mix-blend-multiply group-hover:scale-105 transition" />
                    </div>
                    <div className="p-4 flex flex-col flex-1 border-t border-slate-100">
                      <div className="flex items-center gap-2 mb-2">
                        <span className="text-xs bg-slate-100 text-slate-600 px-2 py-0.5 rounded">{product.brand?.name}</span>
                        <span className="text-xs bg-green-100 text-green-700 font-semibold px-2 py-0.5 rounded">{product.condition}</span>
                      </div>
                      <h3 className="font-semibold text-slate-900 line-clamp-2 flex-1">{product.title}</h3>
                      <div className="mt-3 flex items-end justify-between">
                        <div>
                          <p className="text-lg font-bold text-slate-900">₹{product.price.toLocaleString()}</p>
                          <p className="text-xs text-slate-400 line-through">₹{product.mrp.toLocaleString()}</p>
                        </div>
                        {product.batteryHealth && (
                          <span className="text-xs font-semibold text-slate-600 bg-slate-100 px-1.5 py-0.5 rounded">🔋 {product.batteryHealth}%</span>
                        )}
                      </div>
                    </div>
                  </Link>
                ))}
              </div>

              {/* Pagination */}
              {pagination.pages > 1 && (
                <div className="mt-10 flex items-center justify-center gap-2">
                  <button disabled={page === 1} onClick={() => updateFilter('page', page - 1)} className="btn-outline p-2"><ChevronLeft className="h-5 w-5" /></button>
                  <span className="text-sm text-slate-600">Page {page} of {pagination.pages}</span>
                  <button disabled={page === pagination.pages} onClick={() => updateFilter('page', page + 1)} className="btn-outline p-2"><ChevronRight className="h-5 w-5" /></button>
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
};

export default UsedProducts;