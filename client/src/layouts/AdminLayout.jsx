import { Outlet, Link, NavLink, useNavigate } from 'react-router-dom';
import { LayoutDashboard, Package, ShoppingBag, Users, ArrowLeft, LogOut, Settings as SettingsIcon, Smartphone, Tag, RotateCcw, Star, Layers, Award, Image as ImageIcon, BarChart3, MessageSquare, Activity } from 'lucide-react'; // <-- Settings Icon Import Kiya
import { useAuth } from '../context/AuthContext.jsx';

const AdminLayout = () => {
  const { logout, user } = useAuth();
  const navigate = useNavigate();

  const handleLogout = async () => {
    await logout();
    navigate('/');
  };

  return (
    <div className="flex min-h-screen bg-slate-100">
      {/* Sidebar */}
      <aside className="w-64 bg-slate-900 text-white flex-shrink-0 hidden md:flex flex-col">
        <div className="h-16 flex items-center px-6 border-b border-slate-800">
          <Link to="/admin" className="text-xl font-extrabold tracking-wider text-brand-400">
            ElectroHub Admin
          </Link>
        </div>

        <nav className="flex-1 py-6 px-4 space-y-2 overflow-y-auto">
          <NavLink 
            to="/admin" 
            end
            className={({ isActive }) => `flex items-center gap-3 px-4 py-3 rounded-lg text-sm font-medium transition ${isActive ? 'bg-brand-600 text-white' : 'text-slate-400 hover:bg-slate-800 hover:text-white'}`}
          >
            <LayoutDashboard className="h-5 w-5" /> Dashboard
          </NavLink>
          
          <NavLink 
            to="/admin/orders" 
            className={({ isActive }) => `flex items-center gap-3 px-4 py-3 rounded-lg text-sm font-medium transition ${isActive ? 'bg-brand-600 text-white' : 'text-slate-400 hover:bg-slate-800 hover:text-white'}`}
          >
            <ShoppingBag className="h-5 w-5" /> Orders
          </NavLink>

          <NavLink 
          to="/admin/returns" 
           className={({ isActive }) => `flex items-center gap-3 px-4 py-3 rounded-lg text-sm font-medium transition ${isActive ? 'bg-brand-600 text-white' : 'text-slate-400 hover:bg-slate-800 hover:text-white'}`}
           >
          <RotateCcw className="h-5 w-5" /> Returns
          </NavLink>

          <NavLink 
          to="/admin/reports" 
          className={({ isActive }) => `flex items-center gap-3 px-4 py-3 rounded-lg text-sm font-medium transition ${isActive ? 'bg-brand-600 text-white' : 'text-slate-400 hover:bg-slate-800 hover:text-white'}`}
          >
          <BarChart3 className="h-5 w-5" /> Reports
          </NavLink>
          
          <NavLink 
            to="/admin/products" 
            className={({ isActive }) => `flex items-center gap-3 px-4 py-3 rounded-lg text-sm font-medium transition ${isActive ? 'bg-brand-600 text-white' : 'text-slate-400 hover:bg-slate-800 hover:text-white'}`}
          >
            <Package className="h-5 w-5" /> Products
          </NavLink>

           <NavLink 
            to="/admin/categories" 
            className={({ isActive }) => `flex items-center gap-3 px-4 py-3 rounded-lg text-sm font-medium transition ${isActive ? 'bg-brand-600 text-white' : 'text-slate-400 hover:bg-slate-800 hover:text-white'}`}
          >
            <Layers className="h-5 w-5" /> Categories
          </NavLink>
          <NavLink 
            to="/admin/brands" 
            className={({ isActive }) => `flex items-center gap-3 px-4 py-3 rounded-lg text-sm font-medium transition ${isActive ? 'bg-brand-600 text-white' : 'text-slate-400 hover:bg-slate-800 hover:text-white'}`}
          >
            <Award className="h-5 w-5" /> Brands
          </NavLink>

          <NavLink 
          to="/admin/banners" 
          className={({ isActive }) => `flex items-center gap-3 px-4 py-3 rounded-lg text-sm font-medium transition ${isActive ? 'bg-brand-600 text-white' : 'text-slate-400 hover:bg-slate-800 hover:text-white'}`}
          >
          <ImageIcon className="h-5 w-5" /> Banners
          </NavLink>
          
          <NavLink 
            to="/admin/customers" 
            className={({ isActive }) => `flex items-center gap-3 px-4 py-3 rounded-lg text-sm font-medium transition ${isActive ? 'bg-brand-600 text-white' : 'text-slate-400 hover:bg-slate-800 hover:text-white'}`}
          >
            <Users className="h-5 w-5" /> Customers
          </NavLink>


          <NavLink 
          to="/admin/login-activity" 
          className={({ isActive }) => `flex items-center gap-3 px-4 py-3 rounded-lg text-sm font-medium transition ${isActive ? 'bg-brand-600 text-white' : 'text-slate-400 hover:bg-slate-800 hover:text-white'}`}
          >
          <Activity className="h-5 w-5" /> Login Activity
          </NavLink>

          <NavLink 
          to="/admin/messages" 
          className={({ isActive }) => `flex items-center gap-3 px-4 py-3 rounded-lg text-sm font-medium transition ${isActive ? 'bg-brand-600 text-white' : 'text-slate-400 hover:bg-slate-800 hover:text-white'}`}
          >
          <MessageSquare className="h-5 w-5" /> Messages
          </NavLink>


          <NavLink to="/admin/reviews" className={({ isActive }) => `flex items-center gap-3 px-4 py-3 rounded-lg text-sm font-medium transition ${isActive ? 'bg-brand-600 text-white' : 'text-slate-400 hover:bg-slate-800 hover:text-white'}`}>
          <Star className="h-5 w-5" /> Reviews
          </NavLink>

           <NavLink 
            to="/admin/used-products" 
            className={({ isActive }) => `flex items-center gap-3 px-4 py-3 rounded-lg text-sm font-medium transition ${isActive ? 'bg-brand-600 text-white' : 'text-slate-400 hover:bg-slate-800 hover:text-white'}`}
          >
            <Smartphone className="h-5 w-5" /> Used Products
          </NavLink>

          <NavLink 
            to="/admin/coupons" 
            className={({ isActive }) => `flex items-center gap-3 px-4 py-3 rounded-lg text-sm font-medium transition ${isActive ? 'bg-brand-600 text-white' : 'text-slate-400 hover:bg-slate-800 hover:text-white'}`}
          >
            <Tag className="h-5 w-5" /> Coupons
          </NavLink>

          {/* NAYA SETTINGS LINK */}
          <NavLink 
            to="/admin/settings" 
            className={({ isActive }) => `flex items-center gap-3 px-4 py-3 rounded-lg text-sm font-medium transition ${isActive ? 'bg-brand-600 text-white' : 'text-slate-400 hover:bg-slate-800 hover:text-white'}`}
          >
            <SettingsIcon className="h-5 w-5" /> Settings
          </NavLink>
        </nav>

        <div className="p-4 border-t border-slate-800 space-y-2">
          <Link to="/" className="flex items-center gap-3 px-4 py-2 rounded-lg text-sm text-slate-400 hover:text-white hover:bg-slate-800">
            <ArrowLeft className="h-4 w-4" /> Back to Store
          </Link>
          <button onClick={handleLogout} className="w-full flex items-center gap-3 px-4 py-2 rounded-lg text-sm text-red-400 hover:text-white hover:bg-red-500 transition">
            <LogOut className="h-4 w-4" /> Logout
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 flex flex-col min-w-0 overflow-hidden">
        {/* Topbar */}
        <header className="h-16 bg-white border-b border-slate-200 flex items-center justify-between px-6 lg:px-8">
          <h1 className="text-lg font-bold text-slate-800">Admin Panel</h1>
          <div className="flex items-center gap-4">
            <span className="text-sm font-medium text-slate-600">Hi, {user?.name}</span>
            <div className="h-8 w-8 rounded-full bg-brand-100 text-brand-700 flex items-center justify-center font-bold">
              {user?.name?.charAt(0)}
            </div>
          </div>
        </header>

        {/* Page Content */}
        <div className="flex-1 overflow-auto p-4 lg:p-8">
          <Outlet />
        </div>
      </main>
    </div>
  );
};

export default AdminLayout;