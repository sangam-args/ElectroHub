import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  IndianRupee, ShoppingBag, Package, Users, Loader2, AlertTriangle,
  Clock, TrendingUp, Plus, ArrowRight, MessageSquare, Star, Zap,
  MessageCircle, Award, Activity, ArrowUpRight, ArrowDownRight,
  Eye, RotateCcw, Tag, Calendar
} from 'lucide-react';
import {
  ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip,
  CartesianGrid, Legend
} from 'recharts';
import api from '../../api/axios.js';

const AdminDashboard = () => {
  const [data, setData] = useState(null);
  const [inventory, setInventory] = useState(null);
  const [topProducts, setTopProducts] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [statsRes, invRes, topRes] = await Promise.all([
          api.get('/admin/stats'),
          api.get('/admin/reports/inventory').catch(() => null),
          api.get('/admin/reports/top-products', { params: { limit: 5 } }).catch(() => null),
        ]);
        setData(statsRes.data.data);
        if (invRes) setInventory(invRes.data.data.summary);
        if (topRes) setTopProducts(topRes.data.data.products);
      } catch (err) {
        console.error('Failed to load dashboard', err);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  // Time-based greeting
  const getGreeting = () => {
    const hour = new Date().getHours();
    if (hour < 12) return 'Good Morning';
    if (hour < 17) return 'Good Afternoon';
    return 'Good Evening';
  };

  // ================ LOADING SKELETON ================
  if (loading) {
    return (
      <div className="space-y-6">
        <div className="h-20 bg-white rounded-xl border border-slate-200 animate-pulse" />
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {[1, 2, 3, 4].map(i => (
            <div key={i} className="h-32 bg-white rounded-xl border border-slate-200 animate-pulse" />
          ))}
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 h-96 bg-white rounded-xl border border-slate-200 animate-pulse" />
          <div className="h-96 bg-white rounded-xl border border-slate-200 animate-pulse" />
        </div>
      </div>
    );
  }

  if (!data) return (
    <div className="text-center py-20">
      <AlertTriangle className="h-12 w-12 text-red-500 mx-auto mb-3" />
      <p className="text-red-600 font-semibold">Failed to load dashboard</p>
      <p className="text-sm text-slate-500 mt-1">Please refresh the page</p>
    </div>
  );

  const pendingOrders = data.recentOrders?.filter(o => o.orderStatus === 'Pending').length || 0;
  const totalOrders = data.stats.orders;

  // Stats cards
  const statCards = [
    {
      title: 'Total Revenue',
      value: `₹${data.stats.revenue.toLocaleString()}`,
      icon: IndianRupee,
      color: 'from-green-500 to-emerald-600',
      bg: 'bg-green-50',
      text: 'text-green-700',
      subtitle: 'All-time earnings',
      trend: '+12%',
      trendUp: true,
      link: '/admin/reports',
    },
    {
      title: 'Total Orders',
      value: data.stats.orders,
      icon: ShoppingBag,
      color: 'from-blue-500 to-indigo-600',
      bg: 'bg-blue-50',
      text: 'text-blue-700',
      subtitle: `${pendingOrders} pending`,
      trend: '+8%',
      trendUp: true,
      link: '/admin/orders',
    },
    {
      title: 'Active Products',
      value: data.stats.products,
      icon: Package,
      color: 'from-purple-500 to-fuchsia-600',
      bg: 'bg-purple-50',
      text: 'text-purple-700',
      subtitle: 'Listed on store',
      link: '/admin/products',
    },
    {
      title: 'Total Customers',
      value: data.stats.customers,
      icon: Users,
      color: 'from-orange-500 to-red-500',
      bg: 'bg-orange-50',
      text: 'text-orange-700',
      subtitle: 'Registered users',
      trend: '+5%',
      trendUp: true,
      link: '/admin/customers',
    },
  ];

  // Chart data
  const monthNames = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
  const chartData = data.monthlySales?.map(item => ({
    name: `${monthNames[item._id.month - 1]} ${item._id.year}`,
    Revenue: item.revenue,
    Orders: item.orders,
  })) || [];

  // Quick actions
  const quickActions = [
    { label: 'New Product', icon: Plus, link: '/admin/products/new', color: 'brand' },
    { label: 'Orders', icon: ShoppingBag, link: '/admin/orders', color: 'blue' },
    { label: 'Returns', icon: RotateCcw, link: '/admin/returns', color: 'amber' },
    { label: 'Coupons', icon: Tag, link: '/admin/coupons', color: 'purple' },
    { label: 'Messages', icon: MessageSquare, link: '/admin/messages', color: 'green' },
  ];

  return (
    <div className="space-y-6">

      {/* ================ WELCOME HEADER ================ */}
      <div className="relative overflow-hidden bg-gradient-to-br from-brand-600 via-brand-700 to-brand-900 rounded-2xl p-6 sm:p-8 text-white shadow-xl">
        <div className="absolute top-0 right-0 w-64 h-64 bg-white/5 rounded-full blur-3xl -mr-20 -mt-20"></div>
        <div className="absolute bottom-0 left-0 w-48 h-48 bg-amber-500/10 rounded-full blur-3xl -ml-12 -mb-12"></div>

        <div className="relative z-10 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 mb-2">
              <span className="inline-flex items-center gap-1 bg-amber-400/20 border border-amber-400/30 text-amber-200 text-[10px] font-bold px-2 py-0.5 rounded-full">
                <Zap className="h-2.5 w-2.5" /> Admin Panel
              </span>
              <span className="text-brand-200 text-xs">
                {new Date().toLocaleDateString('en-IN', { weekday: 'long', day: 'numeric', month: 'long' })}
              </span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
              {getGreeting()}, Admin! 👋
            </h1>
            <p className="text-brand-100 text-sm mt-1">
              Here's what's happening with your business today
            </p>
          </div>

          <Link
            to="/admin/reports"
            className="inline-flex items-center gap-2 bg-white/10 hover:bg-white/20 backdrop-blur-sm border border-white/20 px-4 py-2.5 rounded-xl text-sm font-bold transition self-start sm:self-auto"
          >
            <Activity className="h-4 w-4" /> View Reports
          </Link>
        </div>
      </div>

      {/* ================ LOW STOCK ALERT ================ */}
      {inventory && (inventory.lowStockCount > 0 || inventory.outOfStockCount > 0) && (
        <div className="bg-gradient-to-r from-amber-50 to-orange-50 border-l-4 border-amber-500 rounded-xl p-4 sm:p-5 flex flex-col sm:flex-row items-start sm:items-center gap-4 shadow-sm">
          <div className="bg-amber-500 p-2.5 rounded-xl flex-shrink-0">
            <AlertTriangle className="h-5 w-5 text-white" />
          </div>
          <div className="flex-1 min-w-0">
            <h3 className="font-bold text-slate-900 text-sm">Inventory Alert</h3>
            <p className="text-xs sm:text-sm text-slate-700 mt-0.5">
              {inventory.outOfStockCount > 0 && (
                <><strong className="text-red-600">{inventory.outOfStockCount}</strong> out of stock · </>
              )}
              {inventory.lowStockCount > 0 && (
                <><strong className="text-amber-600">{inventory.lowStockCount}</strong> running low · </>
              )}
              Reorder soon to avoid losing sales!
            </p>
          </div>
          <Link
            to="/admin/reports"
            className="bg-white border border-amber-200 text-amber-700 text-xs font-bold py-2 px-3 rounded-lg hover:bg-amber-50 transition flex items-center gap-1.5 whitespace-nowrap"
          >
            View Report <ArrowRight className="h-3 w-3" />
          </Link>
        </div>
      )}

      {/* ================ STATS CARDS ================ */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {statCards.map((stat, idx) => (
          <Link
            key={idx}
            to={stat.link}
            className="group bg-white rounded-2xl shadow-sm hover:shadow-lg border border-slate-200 p-5 transition-all hover:-translate-y-1"
          >
            <div className="flex items-start justify-between mb-3">
              <div className={`p-3 rounded-xl bg-gradient-to-br ${stat.color} text-white shadow-md group-hover:scale-105 transition`}>
                <stat.icon className="h-5 w-5" />
              </div>
              {stat.trend && (
                <span className={`flex items-center gap-0.5 text-[10px] font-bold px-1.5 py-0.5 rounded-full ${
                  stat.trendUp ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'
                }`}>
                  {stat.trendUp ? <ArrowUpRight className="h-2.5 w-2.5" /> : <ArrowDownRight className="h-2.5 w-2.5" />}
                  {stat.trend}
                </span>
              )}
            </div>
            <p className="text-xs text-slate-500 font-semibold uppercase tracking-wide">
              {stat.title}
            </p>
            <p className="text-2xl font-extrabold text-slate-900 mt-1 truncate">{stat.value}</p>
            <p className={`text-xs mt-1 font-semibold ${stat.text}`}>{stat.subtitle}</p>
          </Link>
        ))}
      </div>

      {/* ================ QUICK ACTIONS ================ */}
      <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-4">
        <div className="flex items-center gap-2 mb-3">
          <Zap className="h-4 w-4 text-brand-600" />
          <p className="text-sm font-bold text-slate-700">Quick Actions</p>
        </div>
        <div className="flex flex-wrap gap-2">
          {quickActions.map((action, idx) => {
            const Icon = action.icon;
            const colorClasses = {
              brand: 'bg-brand-50 text-brand-700 hover:bg-brand-100',
              blue: 'bg-blue-50 text-blue-700 hover:bg-blue-100',
              amber: 'bg-amber-50 text-amber-700 hover:bg-amber-100',
              purple: 'bg-purple-50 text-purple-700 hover:bg-purple-100',
              green: 'bg-green-50 text-green-700 hover:bg-green-100',
            };
            return (
              <Link
                key={idx}
                to={action.link}
                className={`flex items-center gap-1.5 text-xs font-bold px-3 py-2 rounded-lg transition ${colorClasses[action.color]}`}
              >
                <Icon className="h-3.5 w-3.5" /> {action.label}
              </Link>
            );
          })}
        </div>
      </div>

      {/* ================ CHART + RECENT ORDERS ================ */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">

        {/* Chart */}
        <div className="lg:col-span-2 bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
          <div className="px-5 sm:px-6 py-4 border-b border-slate-200 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3">
            <div>
              <h2 className="font-bold text-slate-900 flex items-center gap-2">
                <TrendingUp className="h-5 w-5 text-brand-600" />
                Sales Overview
              </h2>
              <p className="text-xs text-slate-500 mt-0.5">
                Revenue and order trend over the last 6 months
              </p>
            </div>
            <Link
              to="/admin/reports"
              className="text-xs text-brand-600 font-bold hover:text-brand-700 flex items-center gap-1 bg-brand-50 px-3 py-1.5 rounded-lg hover:bg-brand-100 transition"
            >
              Full Report <ArrowRight className="h-3 w-3" />
            </Link>
          </div>
          <div className="p-4 sm:p-6">
            <div className="h-72 sm:h-80 w-full">
              {chartData.length === 0 ? (
                <div className="flex flex-col items-center justify-center h-full text-slate-400">
                  <TrendingUp className="h-12 w-12 mb-2 opacity-30" />
                  <p className="text-sm">No sales data available yet</p>
                  <p className="text-xs mt-1">Place your first order to see the chart</p>
                </div>
              ) : (
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={chartData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
                    <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fill: '#64748b', fontSize: 11 }} />
                    <YAxis yAxisId="left" orientation="left" axisLine={false} tickLine={false} tick={{ fill: '#64748b', fontSize: 11 }} tickFormatter={(v) => `₹${v}`} />
                    <YAxis yAxisId="right" orientation="right" axisLine={false} tickLine={false} tick={{ fill: '#64748b', fontSize: 11 }} />
                    <Tooltip
                      cursor={{ fill: '#f1f5f9' }}
                      contentStyle={{ borderRadius: '12px', border: '1px solid #e2e8f0', boxShadow: '0 4px 12px rgba(0,0,0,0.08)' }}
                      formatter={(value, name) => name === 'Revenue' ? `₹${value.toLocaleString()}` : value}
                    />
                    <Legend wrapperStyle={{ paddingTop: '16px' }} iconType="circle" iconSize={8} />
                    <Bar yAxisId="left" dataKey="Revenue" fill="#125eff" radius={[6, 6, 0, 0]} maxBarSize={40} />
                    <Bar yAxisId="right" dataKey="Orders" fill="#f59e0b" radius={[6, 6, 0, 0]} maxBarSize={40} />
                  </BarChart>
                </ResponsiveContainer>
              )}
            </div>
          </div>
        </div>

        {/* Recent Orders */}
        <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden flex flex-col">
          <div className="px-5 sm:px-6 py-4 border-b border-slate-200 flex justify-between items-center">
            <h2 className="font-bold text-slate-900 flex items-center gap-2">
              <Clock className="h-4 w-4 text-brand-600" />
              Recent Orders
            </h2>
            <Link to="/admin/orders" className="text-xs text-brand-600 font-bold hover:underline">
              View All
            </Link>
          </div>
          <div className="flex-1 overflow-y-auto max-h-[420px]">
            {data.recentOrders && data.recentOrders.length > 0 ? (
              <ul className="divide-y divide-slate-100">
                {data.recentOrders.map((order) => (
                  <li key={order._id} className="p-4 hover:bg-slate-50 transition group">
                    <Link to={`/order/${order._id}`} className="block">
                      <div className="flex justify-between items-start mb-1.5">
                        <span className="font-bold text-slate-900 text-sm font-mono">
                          #{order._id.slice(-6).toUpperCase()}
                        </span>
                        <span className="font-extrabold text-slate-900 text-sm">
                          ₹{order.totalPrice.toLocaleString()}
                        </span>
                      </div>
                      <div className="flex justify-between items-center gap-2">
                        <div className="flex items-center gap-1.5 min-w-0">
                          <div className="h-5 w-5 rounded-full bg-brand-100 text-brand-700 flex items-center justify-center text-[9px] font-bold flex-shrink-0">
                            {order.user?.name?.charAt(0)?.toUpperCase() || 'U'}
                          </div>
                          <span className="text-xs text-slate-600 truncate">
                            {order.user?.name || 'Unknown'}
                          </span>
                        </div>
                        <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold whitespace-nowrap ${
                          order.orderStatus === 'Delivered' ? 'bg-green-100 text-green-700' :
                          order.orderStatus === 'Cancelled' ? 'bg-red-100 text-red-700' :
                          order.orderStatus === 'Shipped' ? 'bg-blue-100 text-blue-700' :
                          'bg-amber-100 text-amber-700'
                        }`}>
                          {order.orderStatus}
                        </span>
                      </div>
                    </Link>
                  </li>
                ))}
              </ul>
            ) : (
              <div className="flex flex-col items-center justify-center py-12 text-slate-400">
                <ShoppingBag className="h-10 w-10 mb-2 opacity-30" />
                <p className="text-sm">No orders yet</p>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* ================ TOP PRODUCTS + ACTIVITY ================ */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">

        {/* Top Products */}
        <div className="lg:col-span-2 bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
          <div className="px-5 sm:px-6 py-4 border-b border-slate-200 flex justify-between items-center">
            <h2 className="font-bold text-slate-900 flex items-center gap-2">
              <Star className="h-4 w-4 text-amber-500" />
              Top Selling Products
            </h2>
            <Link to="/admin/reports" className="text-xs text-brand-600 font-bold hover:underline">
              All Products
            </Link>
          </div>
          <div className="p-4 sm:p-5">
            {topProducts.length > 0 ? (
              <div className="space-y-3">
                {topProducts.map((product, idx) => (
                  <div key={product._id} className="flex items-center gap-3 p-2 rounded-lg hover:bg-slate-50 transition">
                    <div className={`h-8 w-8 rounded-lg flex items-center justify-center font-extrabold text-sm flex-shrink-0 ${
                      idx === 0 ? 'bg-amber-100 text-amber-700' :
                      idx === 1 ? 'bg-slate-200 text-slate-700' :
                      idx === 2 ? 'bg-orange-100 text-orange-700' :
                      'bg-slate-100 text-slate-500'
                    }`}>
                      {idx + 1}
                    </div>
                    <div className="h-12 w-12 rounded-lg bg-slate-100 flex items-center justify-center flex-shrink-0 overflow-hidden">
                      <img
                        src={product.image}
                        alt={product.name}
                        className="h-full w-full object-contain p-1"
                        loading="lazy"
                      />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-semibold text-slate-900 truncate">
                        {product.name}
                      </p>
                      <p className="text-xs text-slate-500">
                        {product.totalSold} sold
                      </p>
                    </div>
                    <div className="text-right flex-shrink-0">
                      <p className="text-sm font-extrabold text-slate-900">
                        ₹{product.revenue.toLocaleString()}
                      </p>
                      <p className="text-[10px] text-slate-500">revenue</p>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-8 text-slate-400">
                <Package className="h-10 w-10 mx-auto mb-2 opacity-30" />
                <p className="text-sm">No product sales yet</p>
              </div>
            )}
          </div>
        </div>

        {/* Activity / Summary */}
        <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
          <div className="px-5 py-4 border-b border-slate-200">
            <h2 className="font-bold text-slate-900 flex items-center gap-2">
              <Activity className="h-4 w-4 text-green-600" />
              Store Snapshot
            </h2>
          </div>
          <div className="p-4 space-y-3">
            <div className="flex items-center justify-between p-3 rounded-xl bg-slate-50">
              <div className="flex items-center gap-2">
                <div className="p-1.5 rounded-lg bg-blue-100 text-blue-600">
                  <ShoppingBag className="h-3.5 w-3.5" />
                </div>
                <span className="text-xs font-semibold text-slate-700">Pending Orders</span>
              </div>
              <span className="text-sm font-extrabold text-slate-900">{pendingOrders}</span>
            </div>
            <div className="flex items-center justify-between p-3 rounded-xl bg-slate-50">
              <div className="flex items-center gap-2">
                <div className="p-1.5 rounded-lg bg-green-100 text-green-600">
                  <Award className="h-3.5 w-3.5" />
                </div>
                <span className="text-xs font-semibold text-slate-700">Active Products</span>
              </div>
              <span className="text-sm font-extrabold text-slate-900">{data.stats.products}</span>
            </div>
            <div className="flex items-center justify-between p-3 rounded-xl bg-slate-50">
              <div className="flex items-center gap-2">
                <div className="p-1.5 rounded-lg bg-purple-100 text-purple-600">
                  <Users className="h-3.5 w-3.5" />
                </div>
                <span className="text-xs font-semibold text-slate-700">Customers</span>
              </div>
              <span className="text-sm font-extrabold text-slate-900">{data.stats.customers}</span>
            </div>

            <Link
              to="/admin/orders"
              className="w-full flex items-center justify-center gap-2 py-2.5 rounded-lg bg-brand-600 text-white text-xs font-bold hover:bg-brand-700 transition mt-3"
            >
              Manage Orders <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AdminDashboard;