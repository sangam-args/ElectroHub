import { useState, useEffect } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { 
  ShoppingCart, User as UserIcon, LogOut, Search, Package, 
  LayoutDashboard, RefreshCw, Menu, X, Heart, Phone, MapPin, ChevronDown
} from 'lucide-react'; 
import { useAuth } from '../context/AuthContext.jsx';
import { useCart } from '../context/CartContext.jsx';
import { useWishlist } from '../context/WishlistContext.jsx';

const Navbar = () => {
  const { user, isAuthenticated, logout } = useAuth();
  const { getCartTotals } = useCart();
  const { wishlistCount } = useWishlist();
  const navigate = useNavigate();
  const [isMobileOpen, setIsMobileOpen] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);
  const [searchValue, setSearchValue] = useState('');
  
  const { itemCount } = getCartTotals();

  useEffect(() => {
    const handleScroll = () => setIsScrolled(window.scrollY > 10);
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const handleLogout = async () => {
    await logout();
    setIsMobileOpen(false);
    navigate('/');
  };

  const handleSearch = (e) => {
    if ((e.key === 'Enter' || e.type === 'click') && searchValue.trim()) {
      navigate(`/products?q=${searchValue.trim()}`);
      setIsMobileOpen(false);
      setSearchValue('');
    }
  };

  return (
    <>
      

      {/* MAIN NAVBAR */}
      <header className={`sticky top-0 z-50 border-b bg-white/95 backdrop-blur-md transition-all duration-300 ${
        isScrolled ? 'border-slate-200 shadow-md' : 'border-transparent shadow-sm'
      }`}>
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex h-[70px] items-center gap-3 sm:gap-5">
            
            {/* Mobile Menu Button */}
            <button 
              onClick={() => setIsMobileOpen(!isMobileOpen)} 
              className="lg:hidden p-2 -ml-2 text-slate-700 hover:bg-slate-100 rounded-lg transition"
            >
              {isMobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>

            {/* LOGO */}
            <Link to="/" className="flex flex-shrink-0 items-center gap-2.5 group">
              <div className="relative">
                <div className="grid h-10 w-10 place-items-center rounded-xl bg-gradient-to-br from-brand-500 to-brand-700 text-white font-extrabold text-lg shadow-lg shadow-brand-500/30 group-hover:shadow-xl transition-all">
                  E
                </div>
              </div>
              <div className="hidden sm:flex flex-col">
                <span className="text-xl font-extrabold text-slate-900 tracking-tight leading-none">ElectroHub</span>
                <span className="text-[10px] font-semibold text-brand-600 tracking-wider uppercase mt-0.5">Premium Store</span>
              </div>
            </Link>

            {/* SEARCH */}
            <div className="hidden lg:flex flex-1 items-center max-w-xl mx-4">
              <div className="relative w-full group">
                <Search className="absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400 group-focus-within:text-brand-600 transition" />
                <input 
                  type="text"
                  placeholder="Search fans, lights, mobiles, laptops..." 
                  value={searchValue}
                  onChange={(e) => setSearchValue(e.target.value)}
                  onKeyDown={handleSearch}
                  className="w-full rounded-full border border-slate-200 bg-slate-100/80 py-2.5 pl-11 pr-12 text-sm font-medium outline-none transition-all focus:border-brand-400 focus:bg-white focus:ring-4 focus:ring-brand-100" 
                />
                <button
                  onClick={handleSearch}
                  className="absolute right-1.5 top-1/2 -translate-y-1/2 rounded-full bg-brand-600 p-1.5 text-white hover:bg-brand-700 transition"
                >
                  <Search className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>

            {/* RIGHT NAV */}
            <nav className="ml-auto flex items-center gap-1 sm:gap-2">
              
              <Link 
                to="/used-products" 
                className="hidden xl:flex items-center gap-1.5 rounded-full bg-gradient-to-r from-amber-400 to-orange-500 px-3.5 py-2 text-xs font-extrabold text-white shadow-md hover:shadow-lg hover:-translate-y-0.5 transition-all"
              >
                <RefreshCw className="h-3.5 w-3.5" /> Second-Hand
              </Link>

              {/* WISHLIST */}
              <NavLink to="/wishlist" className="relative p-2.5 text-slate-700 hover:bg-red-50 hover:text-red-500 rounded-full transition-colors">
                <Heart className="h-5 w-5" />
                {wishlistCount > 0 && (
                  <span className="absolute top-0.5 right-0.5 flex h-[18px] min-w-[18px] px-1 items-center justify-center rounded-full bg-red-500 text-[10px] font-bold text-white ring-2 ring-white">
                    {wishlistCount > 99 ? '99+' : wishlistCount}
                  </span>
                )}
              </NavLink>

              {/* CART */}
              <NavLink to="/cart" className="relative p-2.5 text-slate-700 hover:bg-brand-50 hover:text-brand-600 rounded-full transition-colors">
                <ShoppingCart className="h-5 w-5" />
                {itemCount > 0 && (
                  <span className="absolute top-0.5 right-0.5 flex h-[18px] min-w-[18px] px-1 items-center justify-center rounded-full bg-brand-600 text-[10px] font-bold text-white ring-2 ring-white">
                    {itemCount > 99 ? '99+' : itemCount}
                  </span>
                )}
              </NavLink>

              {/* AUTH / USER */}
              <div className="hidden lg:flex items-center gap-2 ml-2 pl-3 border-l border-slate-200">
                {isAuthenticated ? (
                  <>
                    {(user?.role === 'admin' || user?.role === 'superadmin') && (
                      <Link to="/admin" className="flex items-center gap-1.5 rounded-lg bg-slate-900 px-3 py-2 text-xs font-bold text-white hover:bg-slate-800 transition">
                        <LayoutDashboard className="h-3.5 w-3.5" /> Admin
                      </Link>
                    )}
                    
                    <div className="relative group">
                      <button className="flex items-center gap-2 rounded-lg px-2.5 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-100 transition">
                        <div className="grid h-7 w-7 place-items-center rounded-full bg-brand-100 text-brand-700 text-xs font-bold">
                          {user?.name?.charAt(0)?.toUpperCase() || 'U'}
                        </div>
                        <ChevronDown className="h-3.5 w-3.5 text-slate-400" />
                      </button>
                      
                      <div className="absolute right-0 mt-1 w-56 rounded-xl bg-white shadow-xl border border-slate-100 opacity-0 invisible group-hover:opacity-100 group-hover:visible translate-y-1 group-hover:translate-y-0 transition-all duration-200 z-50 overflow-hidden">
                        <div className="px-4 py-3 bg-slate-50 border-b border-slate-100">
                          <p className="text-sm font-bold text-slate-900 truncate">{user?.name}</p>
                          <p className="text-xs text-slate-500 truncate">{user?.email}</p>
                        </div>
                        <Link to="/profile" className="block px-4 py-2.5 text-sm text-slate-700 hover:bg-slate-50 hover:text-brand-600 transition">My Profile</Link>
                        <Link to="/my-orders" className="block px-4 py-2.5 text-sm text-slate-700 hover:bg-slate-50 hover:text-brand-600 transition flex items-center gap-2">
                          <Package className="h-4 w-4" /> My Orders
                        </Link>
                        <button onClick={handleLogout} className="w-full text-left px-4 py-2.5 text-sm text-red-600 hover:bg-red-50 border-t border-slate-100 flex items-center gap-2 transition">
                          <LogOut className="h-4 w-4" /> Logout
                        </button>
                      </div>
                    </div>
                  </>
                ) : (
                  <>
                    <Link to="/login" className="text-sm font-semibold text-slate-700 hover:text-brand-600 px-3 py-2 rounded-lg hover:bg-slate-50 transition">
                      Login
                    </Link>
                    <Link to="/register" className="rounded-lg bg-brand-600 px-4 py-2 text-sm font-bold text-white shadow-sm hover:bg-brand-700 transition">
                      Register
                    </Link>
                  </>
                )}
              </div>
            </nav>
          </div>
        </div>

        {/* MOBILE MENU */}
        {isMobileOpen && (
          <div className="lg:hidden border-t border-slate-200 bg-white shadow-xl absolute w-full max-h-[calc(100vh-70px)] overflow-y-auto">
            <div className="p-4 space-y-3">
              <div className="relative w-full">
                <Search className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <input 
                  type="text"
                  placeholder="Search products..." 
                  value={searchValue}
                  onChange={(e) => setSearchValue(e.target.value)}
                  onKeyDown={handleSearch}
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2.5 pl-10 pr-4 text-sm outline-none focus:border-brand-400 focus:bg-white" 
                />
              </div>

              {isAuthenticated && (
                <div className="flex items-center gap-3 p-3 bg-slate-50 rounded-xl">
                  <div className="grid h-10 w-10 place-items-center rounded-full bg-brand-600 text-white text-sm font-bold">
                    {user?.name?.charAt(0)?.toUpperCase() || 'U'}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-bold text-slate-900 truncate">{user?.name}</p>
                    <p className="text-xs text-slate-500 truncate">{user?.email}</p>
                  </div>
                </div>
              )}

              <div className="flex flex-col space-y-1">
                <Link to="/used-products" onClick={() => setIsMobileOpen(false)} className="flex items-center justify-center gap-2 px-3 py-2.5 text-sm font-bold text-white bg-gradient-to-r from-amber-500 to-orange-500 rounded-xl">
                  <RefreshCw className="h-4 w-4" /> SecondHand Devices
                </Link>
                
                {isAuthenticated ? (
                  <>
                    <Link to="/my-orders" onClick={() => setIsMobileOpen(false)} className="flex items-center gap-2.5 px-3 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-100 rounded-lg">
                      <Package className="h-4 w-4 text-slate-400" /> My Orders
                    </Link>
                    <Link to="/wishlist" onClick={() => setIsMobileOpen(false)} className="flex items-center gap-2.5 px-3 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-100 rounded-lg">
                      <Heart className="h-4 w-4 text-slate-400" /> My Wishlist
                    </Link>
                    <Link to="/profile" onClick={() => setIsMobileOpen(false)} className="flex items-center gap-2.5 px-3 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-100 rounded-lg">
                      <UserIcon className="h-4 w-4 text-slate-400" /> Profile
                    </Link>
                    {(user?.role === 'admin' || user?.role === 'superadmin') && (
                      <Link to="/admin" onClick={() => setIsMobileOpen(false)} className="flex items-center gap-2.5 px-3 py-2.5 text-sm font-bold text-slate-900 bg-slate-100 hover:bg-slate-200 rounded-lg">
                        <LayoutDashboard className="h-4 w-4" /> Admin Panel
                      </Link>
                    )}
                    <button onClick={handleLogout} className="flex items-center gap-2.5 px-3 py-2.5 text-sm font-medium text-red-600 hover:bg-red-50 rounded-lg text-left">
                      <LogOut className="h-4 w-4" /> Logout
                    </button>
                  </>
                ) : (
                  <div className="grid grid-cols-2 gap-2 pt-2 border-t border-slate-100">
                    <Link to="/login" onClick={() => setIsMobileOpen(false)} className="btn-outline w-full text-center">Login</Link>
                    <Link to="/register" onClick={() => setIsMobileOpen(false)} className="btn-primary w-full text-center">Register</Link>
                  </div>
                )}
              </div>
            </div>
          </div>
        )}
      </header>
    </>
  );
};

export default Navbar;