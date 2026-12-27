import { useEffect, useState } from 'react';
import {
  Loader2, Search, User as UserIcon, Mail, Phone, Download,
  Users, TrendingUp, Award, Crown, ShoppingBag, Calendar,
  ArrowRight, MapPin, Eye
} from 'lucide-react';
import api from '../../api/axios.js';

const AdminCustomers = () => {
  const [customers, setCustomers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [activeTab, setActiveTab] = useState('all');

  useEffect(() => {
    const fetchCustomers = async () => {
      try {
        const { data } = await api.get('/admin/customers');
        setCustomers(data.data.customers);
      } catch (err) {
        console.error('Failed to load customers', err);
      } finally {
        setLoading(false);
      }
    };
    fetchCustomers();
  }, []);

  // Filtering
  const filteredCustomers = customers.filter(c => {
    const matchesSearch =
      c.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      c.email?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (c.phone && c.phone.includes(searchTerm));

    if (activeTab === 'active') return matchesSearch && c.totalOrders > 0;
    if (activeTab === 'inactive') return matchesSearch && c.totalOrders === 0;
    return matchesSearch;
  });

  // Stats
  const totalCount = customers.length;
  const activeCount = customers.filter(c => c.totalOrders > 0).length;
  const inactiveCount = customers.filter(c => c.totalOrders === 0).length;
  const totalRevenue = customers.reduce((sum, c) => sum + (c.totalSpent || 0), 0);
  const topSpender = customers.reduce((max, c) =>
    (c.totalSpent || 0) > (max.totalSpent || 0) ? c : max
  , { name: '—', totalSpent: 0 });
  const avgSpent = totalCount > 0 ? Math.round(totalRevenue / totalCount) : 0;

  // Export CSV
  const handleExportCSV = () => {
    const headers = ['Name', 'Email', 'Phone', 'Joined', 'Total Orders', 'Total Spent (₹)'];
    const rows = filteredCustomers.map(c => [
      c.name || '',
      c.email || '',
      c.phone || '',
      new Date(c.createdAt).toLocaleDateString('en-IN'),
      c.totalOrders || 0,
      c.totalSpent || 0,
    ]);

    const csvContent = [
      headers.join(','),
      ...rows.map(r => r.map(v => `"${v}"`).join(','))
    ].join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.download = `customers_${new Date().toISOString().split('T')[0]}.csv`;
    link.click();
  };

  // Get customer tier based on spending
  const getCustomerTier = (spent = 0, orders = 0) => {
    if (spent >= 50000) return { label: 'VIP', color: 'bg-purple-100 text-purple-700 border-purple-200', icon: Crown };
    if (spent >= 20000) return { label: 'Gold', color: 'bg-amber-100 text-amber-700 border-amber-200', icon: Award };
    if (orders >= 3) return { label: 'Regular', color: 'bg-blue-100 text-blue-700 border-blue-200', icon: TrendingUp };
    return { label: 'New', color: 'bg-slate-100 text-slate-600 border-slate-200', icon: UserIcon };
  };

  // ================ LOADING SKELETON ================
  if (loading) {
    return (
      <div className="space-y-6">
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 sm:gap-4">
          {[1, 2, 3, 4].map(i => (
            <div key={i} className="bg-white rounded-xl border border-slate-200 p-5 h-24 animate-pulse" />
          ))}
        </div>
        <div className="bg-white rounded-xl border border-slate-200 overflow-hidden">
          <div className="p-6 border-b border-slate-200">
            <div className="h-6 bg-slate-200 rounded w-48 animate-pulse" />
          </div>
          <div className="p-4 space-y-3">
            {[1, 2, 3, 4, 5].map(i => (
              <div key={i} className="h-16 bg-slate-100 rounded-lg animate-pulse" />
            ))}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">

      {/* ============ STATS CARDS ============ */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        <div className="bg-white rounded-xl border border-slate-200 p-4 sm:p-5 hover:shadow-md transition-all">
          <div className="flex items-center gap-2.5 mb-3">
            <div className="p-2 rounded-xl bg-brand-50 text-brand-600 flex-shrink-0">
              <Users className="h-4 w-4 sm:h-5 sm:w-5" />
            </div>
            <p className="text-[10px] sm:text-xs font-semibold text-slate-500 uppercase tracking-wide">
              Total Customers
            </p>
          </div>
          <p className="text-xl sm:text-2xl font-extrabold text-slate-900">{totalCount}</p>
          <p className="text-[10px] sm:text-xs text-slate-500 mt-1">
            {activeCount} active · {inactiveCount} new
          </p>
        </div>

        <div className="bg-white rounded-xl border border-slate-200 p-4 sm:p-5 hover:shadow-md transition-all">
          <div className="flex items-center gap-2.5 mb-3">
            <div className="p-2 rounded-xl bg-green-50 text-green-600 flex-shrink-0">
              <TrendingUp className="h-4 w-4 sm:h-5 sm:w-5" />
            </div>
            <p className="text-[10px] sm:text-xs font-semibold text-slate-500 uppercase tracking-wide">
              Total Revenue
            </p>
          </div>
          <p className="text-xl sm:text-2xl font-extrabold text-green-700">
            ₹{totalRevenue.toLocaleString()}
          </p>
          <p className="text-[10px] sm:text-xs text-slate-500 mt-1">
            Avg ₹{avgSpent.toLocaleString()}/customer
          </p>
        </div>

        <div className="bg-white rounded-xl border border-slate-200 p-4 sm:p-5 hover:shadow-md transition-all">
          <div className="flex items-center gap-2.5 mb-3">
            <div className="p-2 rounded-xl bg-purple-50 text-purple-600 flex-shrink-0">
              <Crown className="h-4 w-4 sm:h-5 sm:w-5" />
            </div>
            <p className="text-[10px] sm:text-xs font-semibold text-slate-500 uppercase tracking-wide">
              Top Spender
            </p>
          </div>
          <p className="text-sm font-extrabold text-slate-900 truncate">
            {topSpender.name?.split(' ')[0] || '—'}
          </p>
          <p className="text-[10px] sm:text-xs text-purple-600 font-semibold mt-1">
            ₹{(topSpender.totalSpent || 0).toLocaleString()}
          </p>
        </div>

        <div className="bg-white rounded-xl border border-slate-200 p-4 sm:p-5 hover:shadow-md transition-all">
          <div className="flex items-center gap-2.5 mb-3">
            <div className="p-2 rounded-xl bg-amber-50 text-amber-600 flex-shrink-0">
              <ShoppingBag className="h-4 w-4 sm:h-5 sm:w-5" />
            </div>
            <p className="text-[10px] sm:text-xs font-semibold text-slate-500 uppercase tracking-wide">
              Active Buyers
            </p>
          </div>
          <p className="text-xl sm:text-2xl font-extrabold text-amber-700">{activeCount}</p>
          <p className="text-[10px] sm:text-xs text-slate-500 mt-1">
            {totalCount > 0 ? Math.round((activeCount / totalCount) * 100) : 0}% of total
          </p>
        </div>
      </div>

      {/* ============ MAIN CARD ============ */}
      <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">

        {/* Header */}
        <div className="p-5 sm:p-6 border-b border-slate-200 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
          <div>
            <h2 className="text-xl font-bold text-slate-900 flex items-center gap-2">
              <Users className="h-5 w-5 text-brand-600" />
              Manage Customers
            </h2>
            <p className="text-sm text-slate-500 mt-1">
              View and manage all registered customers
            </p>
          </div>

          <div className="flex items-center gap-2 w-full sm:w-auto">
            <div className="relative flex-1 sm:w-64">
              <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                placeholder="Search name, email, phone..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="input pl-9 py-2 text-sm"
              />
            </div>
            <button
              onClick={handleExportCSV}
              className="btn-outline whitespace-nowrap flex items-center gap-2 text-sm"
              disabled={filteredCustomers.length === 0}
            >
              <Download className="h-4 w-4" />
              <span className="hidden sm:inline">Export</span>
            </button>
          </div>
        </div>

        {/* Tabs */}
        <div className="px-5 sm:px-6 py-3 border-b border-slate-200 bg-slate-50/50 overflow-x-auto">
          <div className="flex gap-1">
            {[
              { key: 'all', label: 'All Customers', count: totalCount },
              { key: 'active', label: 'Active', count: activeCount },
              { key: 'inactive', label: 'New', count: inactiveCount },
            ].map(tab => (
              <button
                key={tab.key}
                onClick={() => setActiveTab(tab.key)}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all whitespace-nowrap ${
                  activeTab === tab.key
                    ? 'bg-brand-600 text-white shadow-sm'
                    : 'text-slate-600 hover:bg-white'
                }`}
              >
                {tab.label}
                <span className={`text-[10px] font-bold px-1.5 py-0.5 rounded-full ${
                  activeTab === tab.key
                    ? 'bg-white/20 text-white'
                    : 'bg-slate-200 text-slate-600'
                }`}>
                  {tab.count}
                </span>
              </button>
            ))}
          </div>
        </div>

        {/* Table (Desktop) */}
        <div className="hidden lg:block overflow-x-auto">
          {filteredCustomers.length === 0 ? (
            <EmptyState />
          ) : (
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-50 text-slate-500 text-xs uppercase tracking-wider">
                  <th className="px-6 py-3 font-semibold">Customer</th>
                  <th className="px-6 py-3 font-semibold">Contact</th>
                  <th className="px-6 py-3 font-semibold">Tier</th>
                  <th className="px-6 py-3 font-semibold text-center">Orders</th>
                  <th className="px-6 py-3 font-semibold text-right">Total Spent</th>
                  <th className="px-6 py-3 font-semibold">Joined</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredCustomers.map((customer) => {
                  const tier = getCustomerTier(customer.totalSpent, customer.totalOrders);
                  const TierIcon = tier.icon;

                  return (
                    <tr key={customer._id} className="hover:bg-slate-50 transition-colors group">
                      {/* Customer */}
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-3">
                          <div className="h-11 w-11 rounded-full bg-gradient-to-br from-brand-500 to-brand-700 text-white flex items-center justify-center font-extrabold text-base flex-shrink-0">
                            {customer.name?.charAt(0)?.toUpperCase() || 'U'}
                          </div>
                          <div className="min-w-0">
                            <p className="font-bold text-slate-900 truncate max-w-[180px]">
                              {customer.name || 'Unknown'}
                            </p>
                            <p className="text-[10px] text-slate-500 font-mono">
                              ID: {customer._id?.slice(-6).toUpperCase()}
                            </p>
                          </div>
                        </div>
                      </td>

                      {/* Contact */}
                      <td className="px-6 py-4">
                        <div className="space-y-1">
                          <p className="flex items-center gap-1.5 text-xs text-slate-700 truncate max-w-[220px]">
                            <Mail className="h-3 w-3 text-slate-400 flex-shrink-0" />
                            {customer.email}
                          </p>
                          {customer.phone && (
                            <p className="flex items-center gap-1.5 text-xs text-slate-600">
                              <Phone className="h-3 w-3 text-slate-400 flex-shrink-0" />
                              {customer.phone}
                            </p>
                          )}
                        </div>
                      </td>

                      {/* Tier */}
                      <td className="px-6 py-4">
                        <span className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[10px] font-bold border ${tier.color}`}>
                          <TierIcon className="h-3 w-3" />
                          {tier.label}
                        </span>
                      </td>

                      {/* Orders */}
                      <td className="px-6 py-4 text-center">
                        <span className={`inline-flex items-center justify-center min-w-[36px] px-2.5 py-1 rounded-full text-xs font-bold ${
                          customer.totalOrders > 0
                            ? 'bg-brand-100 text-brand-700'
                            : 'bg-slate-100 text-slate-500'
                        }`}>
                          {customer.totalOrders || 0}
                        </span>
                      </td>

                      {/* Total Spent */}
                      <td className="px-6 py-4 text-right">
                        <p className={`font-extrabold text-sm ${
                          customer.totalSpent > 0 ? 'text-green-700' : 'text-slate-400'
                        }`}>
                          ₹{(customer.totalSpent || 0).toLocaleString()}
                        </p>
                      </td>

                      {/* Joined */}
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-1.5 text-xs text-slate-600">
                          <Calendar className="h-3 w-3 text-slate-400" />
                          {new Date(customer.createdAt).toLocaleDateString('en-IN', {
                            day: 'numeric', month: 'short', year: 'numeric'
                          })}
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          )}
        </div>

        {/* Cards (Mobile + Tablet) */}
        <div className="lg:hidden p-4 space-y-3">
          {filteredCustomers.length === 0 ? (
            <EmptyState />
          ) : (
            filteredCustomers.map(customer => {
              const tier = getCustomerTier(customer.totalSpent, customer.totalOrders);
              const TierIcon = tier.icon;

              return (
                <div
                  key={customer._id}
                  className="bg-white rounded-xl border border-slate-200 p-4 hover:shadow-md transition-all"
                >
                  {/* Header */}
                  <div className="flex items-center gap-3 mb-3">
                    <div className="h-12 w-12 rounded-full bg-gradient-to-br from-brand-500 to-brand-700 text-white flex items-center justify-center font-extrabold text-lg flex-shrink-0">
                      {customer.name?.charAt(0)?.toUpperCase() || 'U'}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="font-bold text-slate-900 truncate">{customer.name || 'Unknown'}</p>
                      <p className="text-[10px] text-slate-500 font-mono">
                        ID: {customer._id?.slice(-6).toUpperCase()}
                      </p>
                    </div>
                    <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold border ${tier.color}`}>
                      <TierIcon className="h-2.5 w-2.5" />
                      {tier.label}
                    </span>
                  </div>

                  {/* Contact */}
                  <div className="space-y-1 mb-3 pb-3 border-b border-slate-100">
                    <p className="flex items-center gap-1.5 text-xs text-slate-700 truncate">
                      <Mail className="h-3 w-3 text-slate-400 flex-shrink-0" />
                      {customer.email}
                    </p>
                    {customer.phone && (
                      <p className="flex items-center gap-1.5 text-xs text-slate-600">
                        <Phone className="h-3 w-3 text-slate-400 flex-shrink-0" />
                        {customer.phone}
                      </p>
                    )}
                  </div>

                  {/* Stats Grid */}
                  <div className="grid grid-cols-3 gap-2 mb-3">
                    <div className="text-center p-2 rounded-lg bg-slate-50">
                      <p className="text-[9px] font-semibold text-slate-500 uppercase">Orders</p>
                      <p className="text-sm font-extrabold text-slate-900">
                        {customer.totalOrders || 0}
                      </p>
                    </div>
                    <div className="text-center p-2 rounded-lg bg-green-50">
                      <p className="text-[9px] font-semibold text-green-600 uppercase">Spent</p>
                      <p className="text-sm font-extrabold text-green-700">
                        ₹{((customer.totalSpent || 0) / 1000).toFixed(1)}k
                      </p>
                    </div>
                    <div className="text-center p-2 rounded-lg bg-slate-50">
                      <p className="text-[9px] font-semibold text-slate-500 uppercase">Joined</p>
                      <p className="text-[10px] font-bold text-slate-700 pt-0.5">
                        {new Date(customer.createdAt).toLocaleDateString('en-IN', {
                          day: 'numeric', month: 'short'
                        })}
                      </p>
                    </div>
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
};

// ============================================================
// Empty State Component
// ============================================================
const EmptyState = () => (
  <div className="text-center py-16 px-4">
    <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-slate-100 mb-4">
      <Users className="h-8 w-8 text-slate-300" />
    </div>
    <h3 className="font-bold text-slate-900 mb-1">No customers found</h3>
    <p className="text-sm text-slate-500 max-w-sm mx-auto">
      No customers match your search or filter criteria.
    </p>
  </div>
);

export default AdminCustomers;