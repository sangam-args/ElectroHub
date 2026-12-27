import { useEffect } from 'react';
import { Routes, Route, useLocation } from 'react-router-dom';
import MainLayout from './layouts/MainLayout.jsx';
import AdminLayout from './layouts/AdminLayout.jsx';

// Customer Imports
import Home from './pages/Home.jsx';
import Login from './pages/Login.jsx';
import Register from './pages/Register.jsx';
import Profile from './pages/Profile.jsx';
import Cart from './pages/Cart.jsx';
import NotFound from './pages/NotFound.jsx';
import Products from './pages/Products.jsx';
import ProductDetails from './pages/ProductDetails.jsx';
import Checkout from './pages/Checkout.jsx';
import OrderSuccess from './pages/OrderSuccess.jsx';
import MyOrders from './pages/MyOrders.jsx';
import OrderDetails from './pages/OrderDetails.jsx';
import Wishlist from './pages/Wishlist.jsx';
import UsedProducts from './pages/used/UsedProducts.jsx';
import UsedProductDetails from './pages/used/UsedProductDetails.jsx';

import ForgotPassword from './pages/ForgotPassword.jsx';
import ResetPassword from './pages/ResetPassword.jsx';

import About from './pages/static/About.jsx';
import Contact from './pages/static/Contact.jsx';
import Privacy from './pages/static/Privacy.jsx';
import Terms from './pages/static/Terms.jsx';
import ReturnPolicy from './pages/static/ReturnPolicy.jsx';
import PaymentVerify from './pages/PaymentVerify.jsx';

// Admin Imports
import AdminDashboard from './pages/admin/AdminDashboard.jsx';
import AdminOrders from './pages/admin/AdminOrders.jsx';
import AdminProducts from './pages/admin/AdminProducts.jsx';
import AdminProductForm from './pages/admin/AdminProductForm.jsx';
import AdminSettings from './pages/admin/AdminSettings.jsx';
import AdminUsedProducts from './pages/admin/AdminUsedProducts.jsx';
import AdminUsedProductForm from './pages/admin/AdminUsedProductForm.jsx';
import AdminCoupons from './pages/admin/AdminCoupons.jsx';
import AdminCustomers from './pages/admin/AdminCustomers.jsx';
import AdminReturns from './pages/admin/AdminReturns.jsx';
import AdminReviews from './pages/admin/AdminReviews.jsx';
import AdminCategories from './pages/admin/AdminCategories.jsx';
import AdminBrands from './pages/admin/AdminBrands.jsx';
import AdminBanners from './pages/admin/AdminBanners.jsx';
import AdminReports from './pages/admin/AdminReports.jsx';
import AdminMessages from './pages/admin/AdminMessages.jsx';
import AdminLoginActivity from './pages/admin/AdminLoginActivity.jsx';

// Route Guards
import ProtectedRoute from './components/ProtectedRoute.jsx';
import PublicOnlyRoute from './components/PublicOnlyRoute.jsx';

// ============================================================
// SCROLL TO TOP ON ROUTE CHANGE
// SEO + UX: Ensures users land at top of every new page
// ============================================================
const ScrollToTop = () => {
  const { pathname } = useLocation();
  
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' });
  }, [pathname]);
  
  return null;
};

const App = () => (
  <>
    <ScrollToTop />
    
    <Routes>
      {/* ================= CUSTOMER ROUTES ================= */}
      <Route element={<MainLayout />}>
        <Route path="/"         element={<Home />} />
        <Route path="/login"    element={<PublicOnlyRoute><Login /></PublicOnlyRoute>} />
        <Route path="/register" element={<PublicOnlyRoute><Register /></PublicOnlyRoute>} />
        <Route path="/products" element={<Products />} />
        <Route path="/products/:slug" element={<ProductDetails />} />
        <Route path="/cart"     element={<Cart />} />
        <Route path="/forgot-password" element={<PublicOnlyRoute><ForgotPassword /></PublicOnlyRoute>} />
        <Route path="/reset-password/:token" element={<PublicOnlyRoute><ResetPassword /></PublicOnlyRoute>} />
        <Route path="/about" element={<About />} />
        <Route path="/contact" element={<Contact />} />
        <Route path="/privacy" element={<Privacy />} />
        <Route path="/terms" element={<Terms />} />
        <Route path="/return-policy" element={<ReturnPolicy />} />
        <Route path="/payment/verify" element={<PaymentVerify />} />
        
        {/* Second Hand Routes */}
        <Route path="/used-products" element={<UsedProducts />} />
        <Route path="/used-products/:id" element={<UsedProductDetails />} />

        {/* Protected Customer Routes */}
        <Route path="/profile"  element={<ProtectedRoute><Profile /></ProtectedRoute>} />
        <Route path="/wishlist" element={<ProtectedRoute><Wishlist /></ProtectedRoute>} />
        <Route path="/checkout" element={<ProtectedRoute><Checkout /></ProtectedRoute>} />
        <Route path="/order-success/:id" element={<ProtectedRoute><OrderSuccess /></ProtectedRoute>} />
        <Route path="/my-orders" element={<ProtectedRoute><MyOrders /></ProtectedRoute>} />
        <Route path="/order/:id" element={<ProtectedRoute><OrderDetails /></ProtectedRoute>} />

        <Route path="*" element={<NotFound />} />
      </Route>

      {/* ================= ADMIN ROUTES ================= */}
      <Route 
        path="/admin" 
        element={
          <ProtectedRoute roles={['admin', 'superadmin']}>
            <AdminLayout />
          </ProtectedRoute>
        }
      >
        <Route index element={<AdminDashboard />} />
        <Route path="orders" element={<AdminOrders />} />
        <Route path="products" element={<AdminProducts />} />
        <Route path="products/new" element={<AdminProductForm />} />
        <Route path="products/edit/:id" element={<AdminProductForm />} />
        
        <Route path="used-products" element={<AdminUsedProducts />} />
        <Route path="used-products/new" element={<AdminUsedProductForm />} />
        <Route path="used-products/edit/:id" element={<AdminUsedProductForm />} />
        
        <Route path="returns" element={<AdminReturns />} />
        <Route path="coupons" element={<AdminCoupons />} />
        <Route path="customers" element={<AdminCustomers />} />
        <Route path="settings" element={<AdminSettings />} />
        <Route path="reviews" element={<AdminReviews />} />
        <Route path="categories" element={<AdminCategories />} />
        <Route path="brands" element={<AdminBrands />} />
        <Route path="banners" element={<AdminBanners />} />
        <Route path="reports" element={<AdminReports />} />
        <Route path="messages" element={<AdminMessages />} />
        <Route path="login-activity" element={<AdminLoginActivity />} />
      </Route>
    </Routes>
  </>
);

export default App;