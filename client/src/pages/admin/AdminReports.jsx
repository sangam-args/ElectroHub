import { useEffect, useState } from 'react';
import {
  Loader2, Download, Calendar, TrendingUp, Package, Users,
  AlertTriangle, XCircle, CheckCircle2, Layers, IndianRupee,
  ShoppingBag, Award, Clock, BarChart3, PieChart, Percent, Eye
} from 'lucide-react';
import {
  ResponsiveContainer, LineChart, Line, XAxis, YAxis, Tooltip,
  CartesianGrid, Area, AreaChart
} from 'recharts';
import api from '../../api/axios.js';

// CSV Export Helper
const exportCSV = (data, filename, columns) => {
  const header = columns.map(c => `"${c.label}"`).join(',');
  const rows = data.map(row => columns.map(c => `"${c.value(row) ?? ''}"`).join(','));
  const csv = [header, ...rows].join('\n');
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
  const link = document.createElement('a');
  link.href = URL.createObjectURL(blob);
  link.download = `${filename}_${new Date().toISOString().slice(0, 10)}.csv`;
  link.click();
};

// Date presets
const DATE_PRESETS = [
  { label: '7 Days', days: 7 },
  { label: '30 Days', days: 30 },
  { label: '90 Days', days: 90 },
];

const TABS = [
  { key: 'sales', label: 'Sales', icon: TrendingUp, color: 'brand' },
  { key: 'products', label: 'Products', icon: Package, color: 'purple' },
  { key: 'categories', label: 'Categories', icon: Layers, color: 'amber' },
  { key: 'customers', label: 'Customers', icon: Users, color: 'green' },
  { key: 'inventory', label: 'Inventory', icon: AlertTriangle, color: 'red' },
];

const AdminReports = () => {
  const [activeTab, setActiveTab] = useState('sales');
  const [loading, setLoading] = useState(true);

  // Data states
  const [salesData, setSalesData] = useState(null);
  const [topProducts, setTopProducts] = useState([]);
  const [topCategories, setTopCategories] = useState([]);
  const [topCustomers, setTopCustomers] = useState([]);
  const [inventory, setInventory] = useState(null);

  // Date filter
  const today = new Date().toISOString().slice(0, 10);
  const thirtyDaysAgo = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString().slice(0, 10);
  const [fromDate, setFromDate] = useState(thirtyDaysAgo);
  const [toDate, setToDate] = useState(today);
  const [activePreset, setActivePreset] = useState(30);

  const applyPreset = (days) => {
    const to = new Date();
    const from = new Date(Date.now() - days * 24 * 60 * 60 * 1000);
    setFromDate(from.toISOString().slice(0, 10));
    setToDate(to.toISOString().slice(0, 10));
    setActivePreset(days);
  };

  const fetchAll = async () => {
    setLoading(true);
    try {
      const [sales, prod, cat, cust, inv] = await Promise.all([
        api.get('/admin/reports/sales', { params: { from: fromDate, to: toDate } }),
        api.get('/admin/reports/top-products', { params: { limit: 20 } }),
        api.get('/admin/reports/top-categories'),
        api.get('/admin/reports/top-customers', { params: { limit: 20 } }),
        api.get('/admin/reports/inventory'),
      ]);
      setSalesData(sales.data.data);
      setTopProducts(prod.data.data.products);
      setTopCategories(cat.data.data.categories);
      setTopCustomers(cust.data.data.customers);
      setInventory(inv.data.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchAll(); }, [fromDate, toDate]);

  // ================ LOADING SKELETON ================
  if (loading) {
    return (
      <div className="space-y-6">
        <div className="bg-white rounded-xl border border-slate-200 p-2 h-14 animate-pulse" />
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {[1, 2, 3, 4].map(i => (
            <div key={i} className="bg-white rounded-xl border border-slate-200 p-5 h-24 animate-pulse" />
          ))}
        </div>
        <div className="bg-white rounded-xl border border-slate-200 p-6 h-96 animate-pulse" />
      </div>
    );
  }

  return (
    <div className="space-y-6">

      {/* ============ TABS ============ */}
      <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-2 overflow-x-auto scrollbar-hide">
        <div className="flex gap-1 min-w-max">
          {TABS.map(tab => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.key;
            return (
              <button
                key={tab.key}
                onClick={() => setActiveTab(tab.key)}
                className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-bold transition-all whitespace-nowrap ${
                  isActive
                    ? 'bg-brand-600 text-white shadow-md'
                    : 'text-slate-600 hover:bg-slate-100'
                }`}
              >
                <Icon className="h-4 w-4" /> {tab.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* ============ SALES TAB ============ */}
      {activeTab === 'sales' && salesData && (
        <div className="space-y-5">

          {/* Date Filter */}
          <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-4 sm:p-5">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                <Calendar className="h-4 w-4 text-brand-600" />
                <h3 className="text-sm font-bold text-slate-800">Date Range</h3>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                {DATE_PRESETS.map(p => (
                  <button
                    key={p.days}
                    onClick={() => applyPreset(p.days)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${
                      activePreset === p.days
                        ? 'bg-brand-600 text-white shadow-sm'
                        : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                    }`}
                  >
                    {p.label}
                  </button>
                ))}
                <div className="hidden sm:block w-px h-6 bg-slate-200 mx-1"></div>
                <input
                  type="date"
                  value={fromDate}
                  onChange={e => { setFromDate(e.target.value); setActivePreset(null); }}
                  className="input py-1.5 text-xs max-w-[150px]"
                />
                <span className="text-slate-400 text-xs">to</span>
                <input
                  type="date"
                  value={toDate}
                  onChange={e => { setToDate(e.target.value); setActivePreset(null); }}
                  className="input py-1.5 text-xs max-w-[150px]"
                />
              </div>
            </div>
          </div>

          {/* Summary Cards */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
            <div className="bg-white rounded-xl border border-slate-200 p-4 sm:p-5 hover:shadow-md transition-all">
              <div className="flex items-center gap-2 mb-2">
                <div className="p-1.5 rounded-lg bg-green-100 text-green-600">
                  <IndianRupee className="h-3.5 w-3.5" />
                </div>
                <p className="text-[10px] sm:text-xs font-semibold text-slate-500 uppercase tracking-wide">
                  Revenue
                </p>
              </div>
              <p className="text-lg sm:text-2xl font-extrabold text-green-700">
                ₹{salesData.summary.revenue.toLocaleString()}
              </p>
              <p className="text-[10px] text-slate-500 mt-0.5">In this period</p>
            </div>

            <div className="bg-white rounded-xl border border-slate-200 p-4 sm:p-5 hover:shadow-md transition-all">
              <div className="flex items-center gap-2 mb-2">
                <div className="p-1.5 rounded-lg bg-blue-100 text-blue-600">
                  <ShoppingBag className="h-3.5 w-3.5" />
                </div>
                <p className="text-[10px] sm:text-xs font-semibold text-slate-500 uppercase tracking-wide">
                  Orders
                </p>
              </div>
              <p className="text-lg sm:text-2xl font-extrabold text-blue-700">
                {salesData.summary.orders}
              </p>
              <p className="text-[10px] text-slate-500 mt-0.5">Placed</p>
            </div>

            <div className="bg-white rounded-xl border border-slate-200 p-4 sm:p-5 hover:shadow-md transition-all">
              <div className="flex items-center gap-2 mb-2">
                <div className="p-1.5 rounded-lg bg-amber-100 text-amber-600">
                  <Percent className="h-3.5 w-3.5" />
                </div>
                <p className="text-[10px] sm:text-xs font-semibold text-slate-500 uppercase tracking-wide">
                  Discounts
                </p>
              </div>
              <p className="text-lg sm:text-2xl font-extrabold text-amber-700">
                -₹{salesData.summary.totalDiscount.toLocaleString()}
              </p>
              <p className="text-[10px] text-slate-500 mt-0.5">Given to customers</p>
            </div>

            <div className="bg-white rounded-xl border border-slate-200 p-4 sm:p-5 hover:shadow-md transition-all">
              <div className="flex items-center gap-2 mb-2">
                <div className="p-1.5 rounded-lg bg-brand-100 text-brand-600">
                  <TrendingUp className="h-3.5 w-3.5" />
                </div>
                <p className="text-[10px] sm:text-xs font-semibold text-slate-500 uppercase tracking-wide">
                  Delivery
                </p>
              </div>
              <p className="text-lg sm:text-2xl font-extrabold text-brand-700">
                ₹{salesData.summary.totalDelivery.toLocaleString()}
              </p>
              <p className="text-[10px] text-slate-500 mt-0.5">Collected</p>
            </div>
          </div>

          {/* Chart */}
          <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
            <div className="px-5 sm:px-6 py-4 border-b border-slate-200 flex justify-between items-center">
              <div>
                <h3 className="font-bold text-slate-900 flex items-center gap-2">
                  <BarChart3 className="h-4 w-4 text-brand-600" />
                  Daily Sales Trend
                </h3>
                <p className="text-xs text-slate-500 mt-0.5">Revenue over selected period</p>
              </div>
              <button
                onClick={() => exportCSV(salesData.dailySales, 'sales_report', [
                  { label: 'Date', value: r => r._id },
                  { label: 'Revenue', value: r => r.revenue },
                  { label: 'Orders', value: r => r.orders },
                  { label: 'Items', value: r => r.items },
                ])}
                className="btn-outline text-xs py-1.5 px-3 flex items-center gap-1.5"
              >
                <Download className="h-3.5 w-3.5" /> CSV
              </button>
            </div>
            <div className="p-5 sm:p-6">
              {salesData.dailySales.length === 0 ? (
                <div className="text-center py-12 text-slate-400">
                  <BarChart3 className="h-12 w-12 mx-auto mb-2 opacity-30" />
                  <p className="text-sm">No sales data in this period</p>
                </div>
              ) : (
                <div className="h-72 sm:h-80">
                  <ResponsiveContainer width="100%" height="100%">
                    <AreaChart data={salesData.dailySales} margin={{ top: 10, right: 10, left: -10, bottom: 0 }}>
                      <defs>
                        <linearGradient id="revenueGradient" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="0%" stopColor="#125eff" stopOpacity={0.3} />
                          <stop offset="100%" stopColor="#125eff" stopOpacity={0} />
                        </linearGradient>
                      </defs>
                      <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
                      <XAxis
                        dataKey="_id"
                        tick={{ fontSize: 11, fill: '#64748b' }}
                        axisLine={false}
                        tickLine={false}
                        tickFormatter={(v) => v.slice(5)}
                      />
                      <YAxis
                        tick={{ fontSize: 11, fill: '#64748b' }}
                        axisLine={false}
                        tickLine={false}
                        tickFormatter={(v) => `₹${v >= 1000 ? (v / 1000).toFixed(0) + 'k' : v}`}
                      />
                      <Tooltip
                        contentStyle={{
                          borderRadius: '12px',
                          border: '1px solid #e2e8f0',
                          boxShadow: '0 4px 12px rgba(0,0,0,0.08)',
                          fontSize: '12px'
                        }}
                        formatter={(v) => [`₹${v.toLocaleString()}`, 'Revenue']}
                        labelFormatter={(v) => `Date: ${v}`}
                      />
                      <Area
                        type="monotone"
                        dataKey="revenue"
                        stroke="#125eff"
                        strokeWidth={2.5}
                        fill="url(#revenueGradient)"
                        dot={{ r: 3, fill: '#125eff', strokeWidth: 2, stroke: '#fff' }}
                        activeDot={{ r: 5 }}
                      />
                    </AreaChart>
                  </ResponsiveContainer>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* ============ TOP PRODUCTS TAB ============ */}
      {activeTab === 'products' && (
        <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
          <div className="px-5 sm:px-6 py-4 border-b border-slate-200 flex justify-between items-center">
            <div>
              <h3 className="font-bold text-slate-900 flex items-center gap-2">
                <Award className="h-4 w-4 text-purple-600" />
                Top Selling Products
              </h3>
              <p className="text-xs text-slate-500 mt-0.5">Best performers across all orders</p>
            </div>
            <button
              onClick={() => exportCSV(topProducts, 'top_products', [
                { label: 'Product Name', value: r => r.name },
                { label: 'Units Sold', value: r => r.totalSold },
                { label: 'Revenue', value: r => r.revenue },
              ])}
              className="btn-outline text-xs py-1.5 px-3 flex items-center gap-1.5"
            >
              <Download className="h-3.5 w-3.5" /> CSV
            </button>
          </div>

          {/* Desktop Table */}
          <div className="hidden md:block overflow-x-auto">
            <table className="w-full text-left">
              <thead>
                <tr className="bg-slate-50 text-slate-500 text-xs uppercase tracking-wider">
                  <th className="px-6 py-3 font-semibold">Rank</th>
                  <th className="px-6 py-3 font-semibold">Product</th>
                  <th className="px-6 py-3 font-semibold text-center">Units Sold</th>
                  <th className="px-6 py-3 font-semibold text-right">Revenue</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {topProducts.map((p, i) => (
                  <tr key={p._id} className="hover:bg-slate-50 transition-colors">
                    <td className="px-6 py-3">
                      <div className={`h-8 w-8 rounded-lg flex items-center justify-center font-extrabold text-xs ${
                        i === 0 ? 'bg-amber-100 text-amber-700' :
                        i === 1 ? 'bg-slate-200 text-slate-700' :
                        i === 2 ? 'bg-orange-100 text-orange-700' :
                        'bg-slate-100 text-slate-500'
                      }`}>
                        {i + 1}
                      </div>
                    </td>
                    <td className="px-6 py-3">
                      <div className="flex items-center gap-3">
                        <img
                          src={p.image}
                          className="h-11 w-11 rounded-lg object-contain bg-slate-100 border border-slate-200 p-1"
                          alt={p.name}
                          loading="lazy"
                        />
                        <span className="font-semibold text-slate-900 text-sm line-clamp-2 max-w-md">
                          {p.name}
                        </span>
                      </div>
                    </td>
                    <td className="px-6 py-3 text-center">
                      <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-brand-100 text-brand-700 text-xs font-bold">
                        {p.totalSold}
                      </span>
                    </td>
                    <td className="px-6 py-3 text-right font-extrabold text-slate-900 text-sm">
                      ₹{p.revenue.toLocaleString()}
                    </td>
                  </tr>
                ))}
                {topProducts.length === 0 && (
                  <tr>
                    <td colSpan="4" className="px-6 py-12 text-center text-slate-500">
                      <Package className="h-10 w-10 mx-auto mb-2 text-slate-300" />
                      <p className="text-sm">No product sales yet</p>
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>

          {/* Mobile Cards */}
          <div className="md:hidden p-4 space-y-3">
            {topProducts.length === 0 ? (
              <div className="text-center py-12 text-slate-500">
                <Package className="h-10 w-10 mx-auto mb-2 text-slate-300" />
                <p className="text-sm">No product sales yet</p>
              </div>
            ) : (
              topProducts.map((p, i) => (
                <div key={p._id} className="flex items-center gap-3 p-3 bg-white rounded-xl border border-slate-200">
                  <div className={`h-8 w-8 rounded-lg flex items-center justify-center font-extrabold text-xs flex-shrink-0 ${
                    i === 0 ? 'bg-amber-100 text-amber-700' :
                    i === 1 ? 'bg-slate-200 text-slate-700' :
                    i === 2 ? 'bg-orange-100 text-orange-700' :
                    'bg-slate-100 text-slate-500'
                  }`}>
                    {i + 1}
                  </div>
                  <img
                    src={p.image}
                    className="h-12 w-12 rounded-lg object-contain bg-slate-100 border border-slate-200 p-1 flex-shrink-0"
                    alt={p.name}
                  />
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-semibold text-slate-900 line-clamp-1">
                      {p.name}
                    </p>
                    <p className="text-xs text-slate-500">
                      {p.totalSold} sold · <span className="font-bold text-brand-600">₹{p.revenue.toLocaleString()}</span>
                    </p>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      )}

      {/* ============ TOP CATEGORIES TAB ============ */}
      {activeTab === 'categories' && (
        <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
          <div className="px-5 sm:px-6 py-4 border-b border-slate-200 flex justify-between items-center">
            <div>
              <h3 className="font-bold text-slate-900 flex items-center gap-2">
                <PieChart className="h-4 w-4 text-amber-600" />
                Category Performance
              </h3>
              <p className="text-xs text-slate-500 mt-0.5">Revenue breakdown by category</p>
            </div>
            <button
              onClick={() => exportCSV(topCategories, 'top_categories', [
                { label: 'Category', value: r => r.name },
                { label: 'Units Sold', value: r => r.totalSold },
                { label: 'Revenue', value: r => r.revenue },
              ])}
              className="btn-outline text-xs py-1.5 px-3 flex items-center gap-1.5"
            >
              <Download className="h-3.5 w-3.5" /> CSV
            </button>
          </div>

          <div className="hidden md:block overflow-x-auto">
            <table className="w-full text-left">
              <thead>
                <tr className="bg-slate-50 text-slate-500 text-xs uppercase tracking-wider">
                  <th className="px-6 py-3 font-semibold">Category</th>
                  <th className="px-6 py-3 font-semibold text-center">Units Sold</th>
                  <th className="px-6 py-3 font-semibold text-right">Revenue</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {topCategories.map(c => (
                  <tr key={c._id} className="hover:bg-slate-50 transition-colors">
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-2">
                        <div className="h-2 w-2 rounded-full bg-brand-500"></div>
                        <span className="font-semibold text-slate-900 text-sm">{c.name}</span>
                      </div>
                    </td>
                    <td className="px-6 py-4 text-center">
                      <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-amber-100 text-amber-700 text-xs font-bold">
                        {c.totalSold}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-right font-extrabold text-slate-900 text-sm">
                      ₹{c.revenue.toLocaleString()}
                    </td>
                  </tr>
                ))}
                {topCategories.length === 0 && (
                  <tr>
                    <td colSpan="3" className="px-6 py-12 text-center text-slate-500">
                      <Layers className="h-10 w-10 mx-auto mb-2 text-slate-300" />
                      <p className="text-sm">No category sales yet</p>
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>

          <div className="md:hidden p-4 space-y-2">
            {topCategories.map(c => (
              <div key={c._id} className="flex items-center justify-between p-3 bg-white rounded-xl border border-slate-200">
                <div className="flex items-center gap-2 min-w-0">
                  <div className="h-2 w-2 rounded-full bg-brand-500 flex-shrink-0"></div>
                  <p className="text-sm font-semibold text-slate-900 truncate">{c.name}</p>
                </div>
                <div className="text-right flex-shrink-0">
                  <p className="text-sm font-extrabold text-slate-900">₹{c.revenue.toLocaleString()}</p>
                  <p className="text-[10px] text-slate-500">{c.totalSold} sold</p>
                </div>
              </div>
            ))}
            {topCategories.length === 0 && (
              <div className="text-center py-8 text-slate-500 text-sm">No category data</div>
            )}
          </div>
        </div>
      )}

      {/* ============ TOP CUSTOMERS TAB ============ */}
      {activeTab === 'customers' && (
        <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
          <div className="px-5 sm:px-6 py-4 border-b border-slate-200 flex justify-between items-center">
            <div>
              <h3 className="font-bold text-slate-900 flex items-center gap-2">
                <Award className="h-4 w-4 text-green-600" />
                Best Customers
              </h3>
              <p className="text-xs text-slate-500 mt-0.5">Top spenders based on total orders</p>
            </div>
            <button
              onClick={() => exportCSV(topCustomers, 'top_customers', [
                { label: 'Name', value: r => r.name },
                { label: 'Email', value: r => r.email },
                { label: 'Phone', value: r => r.phone },
                { label: 'Orders', value: r => r.totalOrders },
                { label: 'Total Spent', value: r => r.totalSpent },
              ])}
              className="btn-outline text-xs py-1.5 px-3 flex items-center gap-1.5"
            >
              <Download className="h-3.5 w-3.5" /> CSV
            </button>
          </div>

          <div className="hidden md:block overflow-x-auto">
            <table className="w-full text-left">
              <thead>
                <tr className="bg-slate-50 text-slate-500 text-xs uppercase tracking-wider">
                  <th className="px-6 py-3 font-semibold">Customer</th>
                  <th className="px-6 py-3 font-semibold">Contact</th>
                  <th className="px-6 py-3 font-semibold text-center">Orders</th>
                  <th className="px-6 py-3 font-semibold text-right">Total Spent</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {topCustomers.map(c => (
                  <tr key={c._id} className="hover:bg-slate-50 transition-colors">
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-3">
                        <div className="h-9 w-9 rounded-full bg-gradient-to-br from-brand-500 to-brand-700 text-white flex items-center justify-center font-bold text-xs flex-shrink-0">
                          {c.name?.charAt(0)?.toUpperCase() || 'U'}
                        </div>
                        <span className="font-semibold text-slate-900 text-sm">{c.name}</span>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <p className="text-xs text-slate-700">{c.email}</p>
                      {c.phone && <p className="text-[10px] text-slate-500 mt-0.5">{c.phone}</p>}
                    </td>
                    <td className="px-6 py-4 text-center">
                      <span className="inline-flex items-center px-2.5 py-1 rounded-full bg-slate-100 text-slate-700 text-xs font-bold">
                        {c.totalOrders}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-right font-extrabold text-green-700 text-sm">
                      ₹{c.totalSpent.toLocaleString()}
                    </td>
                  </tr>
                ))}
                {topCustomers.length === 0 && (
                  <tr>
                    <td colSpan="4" className="px-6 py-12 text-center text-slate-500">
                      <Users className="h-10 w-10 mx-auto mb-2 text-slate-300" />
                      <p className="text-sm">No customer data yet</p>
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>

          <div className="md:hidden p-4 space-y-3">
            {topCustomers.map(c => (
              <div key={c._id} className="flex items-center gap-3 p-3 bg-white rounded-xl border border-slate-200">
                <div className="h-10 w-10 rounded-full bg-gradient-to-br from-brand-500 to-brand-700 text-white flex items-center justify-center font-bold text-sm flex-shrink-0">
                  {c.name?.charAt(0)?.toUpperCase() || 'U'}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-semibold text-slate-900 truncate">{c.name}</p>
                  <p className="text-[10px] text-slate-500 truncate">{c.email}</p>
                </div>
                <div className="text-right flex-shrink-0">
                  <p className="text-sm font-extrabold text-green-700">₹{c.totalSpent.toLocaleString()}</p>
                  <p className="text-[10px] text-slate-500">{c.totalOrders} orders</p>
                </div>
              </div>
            ))}
            {topCustomers.length === 0 && (
              <div className="text-center py-8 text-slate-500 text-sm">No customer data</div>
            )}
          </div>
        </div>
      )}

      {/* ============ INVENTORY TAB ============ */}
      {activeTab === 'inventory' && inventory && (
        <div className="space-y-5">

          {/* Summary Cards */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
            <div className="bg-white rounded-xl border border-slate-200 p-4 sm:p-5 hover:shadow-md transition-all">
              <div className="flex items-center gap-2 mb-2">
                <div className="p-1.5 rounded-lg bg-brand-100 text-brand-600">
                  <Package className="h-3.5 w-3.5" />
                </div>
                <p className="text-[10px] sm:text-xs font-semibold text-slate-500 uppercase tracking-wide">
                  Products
                </p>
              </div>
              <p className="text-lg sm:text-2xl font-extrabold text-slate-900">
                {inventory.summary.totalProducts}
              </p>
            </div>

            <div className="bg-white rounded-xl border border-slate-200 p-4 sm:p-5 hover:shadow-md transition-all">
              <div className="flex items-center gap-2 mb-2">
                <div className="p-1.5 rounded-lg bg-green-100 text-green-600">
                  <IndianRupee className="h-3.5 w-3.5" />
                </div>
                <p className="text-[10px] sm:text-xs font-semibold text-slate-500 uppercase tracking-wide">
                  Inventory Value
                </p>
              </div>
              <p className="text-lg sm:text-2xl font-extrabold text-green-700">
                ₹{inventory.summary.totalValue.toLocaleString()}
              </p>
            </div>

            <div className="bg-white rounded-xl border border-slate-200 p-4 sm:p-5 hover:shadow-md transition-all">
              <div className="flex items-center gap-2 mb-2">
                <div className="p-1.5 rounded-lg bg-amber-100 text-amber-600">
                  <AlertTriangle className="h-3.5 w-3.5" />
                </div>
                <p className="text-[10px] sm:text-xs font-semibold text-slate-500 uppercase tracking-wide">
                  Low Stock
                </p>
              </div>
              <p className="text-lg sm:text-2xl font-extrabold text-amber-700">
                {inventory.summary.lowStockCount}
              </p>
            </div>

            <div className="bg-white rounded-xl border border-slate-200 p-4 sm:p-5 hover:shadow-md transition-all">
              <div className="flex items-center gap-2 mb-2">
                <div className="p-1.5 rounded-lg bg-red-100 text-red-600">
                  <XCircle className="h-3.5 w-3.5" />
                </div>
                <p className="text-[10px] sm:text-xs font-semibold text-slate-500 uppercase tracking-wide">
                  Out of Stock
                </p>
              </div>
              <p className="text-lg sm:text-2xl font-extrabold text-red-700">
                {inventory.summary.outOfStockCount}
              </p>
            </div>
          </div>

          {/* Out of Stock */}
          {inventory.outOfStock.length > 0 && (
            <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
              <div className="px-5 py-4 bg-gradient-to-r from-red-50 to-white border-b border-red-100 flex justify-between items-center">
                <div className="flex items-center gap-2">
                  <XCircle className="h-5 w-5 text-red-600" />
                  <div>
                    <h3 className="font-bold text-red-800 text-sm">Out of Stock</h3>
                    <p className="text-[10px] text-red-600">{inventory.outOfStock.length} products</p>
                  </div>
                </div>
                <button
                  onClick={() => exportCSV(inventory.outOfStock, 'out_of_stock', [
                    { label: 'Product', value: r => r.name },
                    { label: 'SKU', value: r => r.sku },
                    { label: 'Category', value: r => r.category?.name },
                  ])}
                  className="text-xs font-bold text-red-700 bg-white border border-red-200 px-3 py-1.5 rounded-lg hover:bg-red-50 transition flex items-center gap-1"
                >
                  <Download className="h-3.5 w-3.5" /> CSV
                </button>
              </div>
              <div className="divide-y divide-slate-100">
                {inventory.outOfStock.map(p => (
                  <div key={p._id} className="flex items-center gap-3 p-3 px-5 hover:bg-red-50/30 transition">
                    <img
                      src={p.images[0]}
                      className="h-10 w-10 rounded-lg object-contain bg-slate-100 border border-slate-200 p-1 flex-shrink-0"
                      alt={p.name}
                    />
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-semibold text-slate-900 truncate">{p.name}</p>
                      <p className="text-[10px] text-slate-500">SKU: {p.sku} · {p.category?.name}</p>
                    </div>
                    <span className="px-2 py-1 bg-red-100 text-red-700 text-[10px] font-bold rounded-full flex-shrink-0">
                      0 in stock
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Low Stock */}
          {inventory.lowStock.length > 0 && (
            <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
              <div className="px-5 py-4 bg-gradient-to-r from-amber-50 to-white border-b border-amber-100 flex justify-between items-center">
                <div className="flex items-center gap-2">
                  <AlertTriangle className="h-5 w-5 text-amber-600" />
                  <div>
                    <h3 className="font-bold text-amber-800 text-sm">Low Stock</h3>
                    <p className="text-[10px] text-amber-600">{inventory.lowStock.length} products</p>
                  </div>
                </div>
                <button
                  onClick={() => exportCSV(inventory.lowStock, 'low_stock', [
                    { label: 'Product', value: r => r.name },
                    { label: 'SKU', value: r => r.sku },
                    { label: 'Stock', value: r => r.stock },
                    { label: 'Category', value: r => r.category?.name },
                  ])}
                  className="text-xs font-bold text-amber-700 bg-white border border-amber-200 px-3 py-1.5 rounded-lg hover:bg-amber-50 transition flex items-center gap-1"
                >
                  <Download className="h-3.5 w-3.5" /> CSV
                </button>
              </div>
              <div className="divide-y divide-slate-100">
                {inventory.lowStock.map(p => (
                  <div key={p._id} className="flex items-center gap-3 p-3 px-5 hover:bg-amber-50/30 transition">
                    <img
                      src={p.images[0]}
                      className="h-10 w-10 rounded-lg object-contain bg-slate-100 border border-slate-200 p-1 flex-shrink-0"
                      alt={p.name}
                    />
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-semibold text-slate-900 truncate">{p.name}</p>
                      <p className="text-[10px] text-slate-500">SKU: {p.sku} · {p.category?.name}</p>
                    </div>
                    <span className="px-2 py-1 bg-amber-100 text-amber-700 text-[10px] font-bold rounded-full flex-shrink-0">
                      {p.stock} left
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* All healthy */}
          {inventory.lowStock.length === 0 && inventory.outOfStock.length === 0 && (
            <div className="bg-gradient-to-br from-green-50 to-white rounded-2xl border border-green-200 p-8 sm:p-12 text-center">
              <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-green-100 mb-4">
                <CheckCircle2 className="h-8 w-8 text-green-600" />
              </div>
              <h3 className="font-bold text-green-800 text-lg mb-1">All Products are in Healthy Stock! 🎉</h3>
              <p className="text-sm text-green-600 max-w-md mx-auto">
                No products are running low or out of stock. Your inventory is well maintained.
              </p>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default AdminReports;