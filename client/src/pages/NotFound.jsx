import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Home, Package, Search, ArrowLeft, ArrowRight, Headphones,
  Fan, Lightbulb, UtensilsCrossed, Smartphone, RefreshCw
} from 'lucide-react';

const NotFound = () => {
  const navigate = useNavigate();
  const [search, setSearch] = useState('');

  const handleSearch = (e) => {
    e.preventDefault();
    if (search.trim()) {
      navigate(`/products?q=${encodeURIComponent(search.trim())}`);
    }
  };

  const quickLinks = [
    { name: 'Fans & Cooling', slug: 'fans-cooling', icon: Fan },
    { name: 'Lighting', slug: 'lighting', icon: Lightbulb },
    { name: 'Kitchen', slug: 'kitchen-appliances', icon: UtensilsCrossed },
    { name: 'Electronics', slug: 'electronics-accessories', icon: Smartphone },
  ];

  return (
    <div className="min-h-[calc(100vh-70px)] bg-slate-50 relative overflow-hidden flex items-center justify-center px-4 py-12">
      
      {/* ============ DECORATIVE BACKGROUND ============ */}
      <div className="absolute top-20 left-10 w-72 h-72 bg-brand-200/40 rounded-full blur-3xl"></div>
      <div className="absolute bottom-20 right-10 w-96 h-96 bg-amber-200/40 rounded-full blur-3xl"></div>
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-purple-200/20 rounded-full blur-3xl"></div>

      {/* Floating decorative icons */}
      <div className="absolute top-24 left-[15%] animate-float-slow hidden lg:block">
        <div className="bg-white rounded-2xl p-3 shadow-lg border border-slate-200">
          <Package className="h-6 w-6 text-brand-500" />
        </div>
      </div>
      <div className="absolute top-40 right-[12%] animate-float-slow animation-delay-2000 hidden lg:block">
        <div className="bg-white rounded-2xl p-3 shadow-lg border border-slate-200">
          <Search className="h-6 w-6 text-amber-500" />
        </div>
      </div>
      <div className="absolute bottom-32 left-[20%] animate-float-slow animation-delay-4000 hidden lg:block">
        <div className="bg-white rounded-2xl p-3 shadow-lg border border-slate-200">
          <Home className="h-6 w-6 text-purple-500" />
        </div>
      </div>

      {/* ============ MAIN CONTENT ============ */}
      <div className="relative z-10 w-full max-w-2xl text-center">
        
        {/* Big 404 */}
        <div className="relative mb-2">
          <h1 
            className="text-[120px] sm:text-[180px] lg:text-[220px] font-black leading-none bg-gradient-to-br from-brand-600 via-brand-700 to-brand-900 bg-clip-text text-transparent tracking-tighter select-none"
            aria-label="Error 404"
          >
            404
          </h1>
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-full h-full bg-gradient-to-br from-brand-500/10 to-transparent blur-3xl -z-10 rounded-full"></div>
        </div>

        {/* Icon Badge */}
        <div className="inline-flex items-center justify-center h-16 w-16 rounded-2xl bg-gradient-to-br from-brand-500 to-brand-700 text-white shadow-2xl shadow-brand-500/30 mb-6 -mt-4 relative z-10">
          <Search className="h-8 w-8" />
        </div>

        {/* Message */}
        <h2 className="text-2xl sm:text-3xl lg:text-4xl font-extrabold text-slate-900 mb-3 tracking-tight">
          Oops! Page not found
        </h2>
        <p className="text-slate-600 text-sm sm:text-base max-w-md mx-auto mb-8 leading-relaxed">
          The page you're looking for doesn't exist, has been moved, or is temporarily unavailable. 
          Let's get you back on track!
        </p>

        {/* ============ SEARCH BAR ============ */}
        <form onSubmit={handleSearch} className="max-w-md mx-auto mb-6">
          <div className="relative">
            <Search className="absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search for products..."
              className="w-full rounded-2xl border border-slate-200 bg-white py-4 pl-12 pr-32 text-sm outline-none transition focus:border-brand-400 focus:ring-4 focus:ring-brand-100 shadow-sm"
            />
            <button
              type="submit"
              className="absolute right-1.5 top-1/2 -translate-y-1/2 rounded-xl bg-brand-600 px-4 py-2.5 text-xs font-bold text-white hover:bg-brand-700 transition flex items-center gap-1"
            >
              Search <ArrowRight className="h-3 w-3" />
            </button>
          </div>
        </form>

        {/* ============ PRIMARY ACTIONS ============ */}
        <div className="flex flex-wrap items-center justify-center gap-3 mb-10">
          <button
            onClick={() => navigate(-1)}
            className="btn-outline py-3 px-5 flex items-center gap-2"
          >
            <ArrowLeft className="h-4 w-4" /> Go Back
          </button>
          <Link to="/" className="btn-primary py-3 px-6 flex items-center gap-2">
            <Home className="h-4 w-4" /> Back to Home
          </Link>
          <Link to="/products" className="btn-outline py-3 px-5 flex items-center gap-2">
            <Package className="h-4 w-4" /> Browse Products
          </Link>
        </div>

        {/* ============ QUICK LINKS ============ */}
        <div className="mt-8">
          <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-4">
            Popular Categories
          </p>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 max-w-lg mx-auto">
            {quickLinks.map((cat) => {
              const Icon = cat.icon;
              return (
                <Link
                  key={cat.slug}
                  to={`/products?category=${cat.slug}`}
                  className="group bg-white rounded-xl border border-slate-200 p-3 hover:border-brand-300 hover:shadow-md transition-all"
                >
                  <div className="inline-flex items-center justify-center h-9 w-9 rounded-lg bg-brand-50 text-brand-600 mb-2 group-hover:bg-brand-100 transition">
                    <Icon className="h-4 w-4" />
                  </div>
                  <p className="text-xs font-semibold text-slate-700 group-hover:text-brand-600 transition leading-tight">
                    {cat.name}
                  </p>
                </Link>
              );
            })}
          </div>
        </div>

        {/* ============ SUPPORT CTA ============ */}
        <div className="mt-10 pt-6 border-t border-slate-200">
          <p className="text-sm text-slate-500 mb-3">Still need help?</p>
          <Link
            to="/contact"
            className="inline-flex items-center gap-2 text-sm font-bold text-brand-600 hover:text-brand-700 hover:underline transition"
          >
            <Headphones className="h-4 w-4" /> Contact our support team
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        {/* ============ SECOND-HAND CTA ============ */}
        <div className="mt-6">
          <Link
            to="/used-products"
            className="inline-flex items-center gap-2 text-xs font-semibold text-amber-600 bg-amber-50 hover:bg-amber-100 px-4 py-2 rounded-full transition"
          >
            <RefreshCw className="h-3.5 w-3.5" />
            Looking for pre-owned devices? Explore Second-Hand →
          </Link>
        </div>
      </div>
    </div>
  );
};

export default NotFound;