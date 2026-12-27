import { useEffect, useState } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { ShoppingCart, ShieldCheck, Loader2, ChevronLeft, ChevronRight, AlertCircle, Battery, Package } from 'lucide-react';
import api from '../../api/axios.js';
import { useAuth } from '../../context/AuthContext.jsx';

const UsedProductDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { isAuthenticated } = useAuth();
  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [activeIndex, setActiveIndex] = useState(0);
  const [buying, setBuying] = useState(false);

  useEffect(() => {
    api.get(`/used-products/${id}`)
      .then(res => setProduct(res.data.data.product))
      .catch(() => setError('Product not found'))
      .finally(() => setLoading(false));
  }, [id]);

  const handleBuyNow = async () => {
    if (!isAuthenticated) return navigate('/login');
    
    setBuying(true);
    try {
      // Add to cart as a "used product" (backend will need to handle this separately)
      // For now, we'll do direct order flow
      const { data } = await api.post('/used-products/checkout', { productId: product._id });
      navigate(`/order-success/${data.data.order._id}`);
    } catch (err) {
      // If direct checkout endpoint missing, alert
      alert(err.response?.data?.message || 'Purchase flow coming soon. Contact admin.');
    } finally {
      setBuying(false);
    }
  };

  if (loading) return <div className="flex justify-center py-32"><Loader2 className="h-10 w-10 animate-spin text-brand-600" /></div>;
  if (error) return <div className="text-center py-32 text-red-600">{error}</div>;

  const conditionColor = {
    'Like New': 'bg-green-100 text-green-700',
    'Excellent': 'bg-blue-100 text-blue-700',
    'Good': 'bg-yellow-100 text-yellow-700',
    'Fair': 'bg-orange-100 text-orange-700',
  }[product.condition] || 'bg-slate-100';

  return (
    <div className="bg-white min-h-screen">
      <div className="mx-auto max-w-7xl px-4 py-6">
        <nav className="mb-6 text-sm text-slate-500 flex items-center gap-2">
          <Link to="/used-products" className="hover:text-brand-600">Used Products</Link>
          <span>/</span>
          <span className="text-slate-800 font-medium truncate">{product.title}</span>
        </nav>

        <div className="flex flex-col lg:flex-row gap-10">
          {/* Media */}
          <div className="lg:w-[45%] flex flex-col gap-4 sticky top-24 h-fit">
            <div className="relative aspect-square w-full rounded-2xl border border-slate-200 bg-slate-50 overflow-hidden group">
              <img src={product.images[activeIndex]} alt={product.title} className="w-full h-full object-contain" />
              {product.images.length > 1 && (
                <>
                  <button onClick={() => setActiveIndex((activeIndex - 1 + product.images.length) % product.images.length)} className="absolute left-4 top-1/2 -translate-y-1/2 bg-white/80 p-2 rounded-full shadow"><ChevronLeft /></button>
                  <button onClick={() => setActiveIndex((activeIndex + 1) % product.images.length)} className="absolute right-4 top-1/2 -translate-y-1/2 bg-white/80 p-2 rounded-full shadow"><ChevronRight /></button>
                </>
              )}
            </div>
            {product.images.length > 1 && (
              <div className="flex gap-3 overflow-x-auto">
                {product.images.map((img, idx) => (
                  <button key={idx} onClick={() => setActiveIndex(idx)} className={`h-20 w-20 flex-shrink-0 rounded-lg border-2 overflow-hidden ${activeIndex === idx ? 'border-brand-600' : 'border-transparent'}`}>
                    <img src={img} className="h-full w-full object-cover" />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Info */}
          <div className="lg:w-[55%]">
            <div className="flex items-center gap-2 mb-2">
              <p className="text-brand-600 font-bold text-sm uppercase">{product.brand?.name}</p>
              <span className={`px-2 py-0.5 rounded text-xs font-bold ${conditionColor}`}>{product.condition}</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-bold text-slate-900">{product.title}</h1>
            <p className="text-sm text-slate-500 mt-1">{product.deviceType} • {product.model}</p>

            {product.isSold ? (
              <div className="mt-6 bg-red-50 border border-red-200 text-red-700 p-4 rounded-xl font-bold flex items-center gap-2">
                <AlertCircle className="h-5 w-5" /> This item has been sold
              </div>
            ) : (
              <div className="mt-6 bg-slate-50 rounded-xl p-6 border border-slate-200">
                <div className="flex items-end justify-between mb-4">
                  <div>
                    <p className="text-3xl font-extrabold text-slate-900">₹{product.price.toLocaleString()}</p>
                    <p className="text-sm text-slate-400 line-through mt-1">MRP: ₹{product.mrp.toLocaleString()}</p>
                  </div>
                  <p className="text-green-600 font-bold bg-green-50 px-3 py-1 rounded">
                    {Math.round(((product.mrp - product.price) / product.mrp) * 100)}% OFF
                  </p>
                </div>

                <button 
                  onClick={handleBuyNow} 
                  disabled={buying} 
                  className="btn-primary w-full py-3 text-base flex items-center justify-center gap-2"
                >
                  {buying ? <Loader2 className="h-5 w-5 animate-spin" /> : <ShoppingCart className="h-5 w-5" />}
                  {buying ? 'Processing...' : 'Buy Now'}
                </button>
              </div>
            )}

            {/* Condition Report */}
            <div className="mt-8">
              <h3 className="text-lg font-bold text-slate-900 mb-3">Condition Report</h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="bg-white border rounded-lg p-3 flex items-center gap-3">
                  <Battery className="h-5 w-5 text-green-600" />
                  <div>
                    <p className="text-xs text-slate-500">Battery Health</p>
                    <p className="font-bold text-slate-800">{product.batteryHealth ? `${product.batteryHealth}%` : 'N/A'}</p>
                  </div>
                </div>
                <div className="bg-white border rounded-lg p-3 flex items-center gap-3">
                  <ShieldCheck className="h-5 w-5 text-blue-600" />
                  <div>
                    <p className="text-xs text-slate-500">Physical Condition</p>
                    <p className="font-bold text-slate-800">{product.physicalCondition}</p>
                  </div>
                </div>
                <div className="bg-white border rounded-lg p-3 flex items-center gap-3 sm:col-span-2">
                  <Package className="h-5 w-5 text-brand-600" />
                  <div>
                    <p className="text-xs text-slate-500">In The Box</p>
                    <p className="font-bold text-slate-800">{product.accessories}</p>
                  </div>
                </div>
              </div>
            </div>

            {/* Specs */}
            <div className="mt-8">
              <h3 className="text-lg font-bold text-slate-900 mb-3">Specifications</h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-y-3 gap-x-8">
                {product.specifications.map((spec, idx) => (
                  <div key={idx} className="flex justify-between py-2 border-b border-slate-100 text-sm">
                    <span className="text-slate-500">{spec.key}</span>
                    <span className="font-semibold text-slate-800">{spec.value}</span>
                  </div>
                ))}
              </div>
            </div>

            <div className="mt-8">
              <h3 className="text-lg font-bold text-slate-900 mb-2">Description</h3>
              <p className="text-sm text-slate-600 leading-relaxed">{product.description}</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default UsedProductDetails;