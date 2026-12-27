import { useEffect, useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import api from '../api/axios.js';

const ForceLoginWall = ({ children }) => {
  const { isAuthenticated, loading, user } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [checking, setChecking] = useState(true);

  useEffect(() => {
    const check = async () => {
      // Admin is exempt
      if (user?.role === 'admin' || user?.role === 'superadmin') {
        setChecking(false);
        return;
      }

      // Public pages that don't need force login
      const publicPaths = ['/login', '/register', '/forgot-password', '/reset-password'];
      const isPublic = publicPaths.some(p => location.pathname.startsWith(p));

      if (isPublic || isAuthenticated) {
        setChecking(false);
        return;
      }

      // Fetch settings
      try {
        const { data } = await api.get('/settings');
        if (data.data.settings.forceLogin && !isAuthenticated) {
          navigate('/login', { state: { from: location.pathname }, replace: true });
        }
      } catch { /* silent */ }
      finally { setChecking(false); }
    };
    if (!loading) check();
  }, [loading, isAuthenticated, user, location.pathname, navigate]);

  if (loading || checking) {
    return (
      <div className="flex justify-center py-32">
        <div className="h-10 w-10 animate-spin rounded-full border-4 border-brand-200 border-t-brand-600" />
      </div>
    );
  }

  return children;
};

export default ForceLoginWall;