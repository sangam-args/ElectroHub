import { createContext, useContext, useEffect, useState, useCallback } from 'react';
import api from '../api/axios.js';
import { useAuth } from './AuthContext.jsx';

const CartContext = createContext(null);

export const CartProvider = ({ children }) => {
  const { isAuthenticated } = useAuth();
  const [cart, setCart] = useState(null);
  const [loading, setLoading] = useState(false);

  const fetchCart = useCallback(async () => {
    if (!isAuthenticated) {
      setCart(null);
      return;
    }
    setLoading(true);
    try {
      const { data } = await api.get('/cart');
      setCart(data.data.cart);
    } catch (err) {
      console.error('Failed to fetch cart', err);
    } finally {
      setLoading(false);
    }
  }, [isAuthenticated]);

  useEffect(() => {
    fetchCart();
  }, [fetchCart]);

  const addToCart = async (productId, quantity) => {
    const { data } = await api.post('/cart/add', { productId, quantity });
    setCart(data.data.cart);
  };

  const updateQuantity = async (productId, quantity) => {
    const { data } = await api.put('/cart/update', { productId, quantity });
    setCart(data.data.cart);
  };

  const removeFromCart = async (productId) => {
    const { data } = await api.delete(`/cart/remove/${productId}`);
    setCart(data.data.cart);
  };

  const clearCart = async () => {
    await api.delete('/cart/clear');
    setCart({ items: [] });
  };

  // Calculate totals based on dynamic slabs
  const getCartTotals = () => {
    if (!cart || !cart.items) return { subtotal: 0, savings: 0, itemCount: 0 };

    let subtotal = 0;
    let savings = 0;
    let itemCount = 0;

    cart.items.forEach((item) => {
      if (!item.product) return;
      const qty = item.quantity;
      itemCount += qty;
      
      // Find applicable slab
      const slabs = item.product.pricingSlabs || [];
      const slab = slabs.find(s => qty >= s.minQty && (s.maxQty === null || qty <= s.maxQty)) || slabs[0];
      
      const retailPrice = slabs[0]?.pricePerUnit || 0;
      const unitPrice = slab ? slab.pricePerUnit : 0;

      subtotal += unitPrice * qty;
      savings += (retailPrice - unitPrice) * qty;
    });

    return { subtotal, savings, itemCount };
  };

  const value = {
    cart,
    loading,
    addToCart,
    updateQuantity,
    removeFromCart,
    clearCart,
    getCartTotals,
    refreshCart: fetchCart,
  };

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
};

export const useCart = () => {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error('useCart must be used inside CartProvider');
  return ctx;
};