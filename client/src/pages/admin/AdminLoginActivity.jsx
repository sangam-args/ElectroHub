import { useEffect, useState } from 'react';
import {
  Loader2, Monitor, Smartphone, Tablet, Globe, CheckCircle2,
  XCircle, Clock, Search, Shield, ShieldAlert, Activity,
  AlertTriangle, Download, Eye, Laptop, MapPin, User as UserIcon
} from 'lucide-react';
import api from '../../api/axios.js';

const DEVICE_ICONS = {
  Desktop: Monitor,
  Mobile: Smartphone,
  Tablet: Tablet,
  Unknown: Globe,
};

const DEVICE_COLORS = {
  Desktop: 'bg-blue-100 text-blue-700',
  Mobile: 'bg-green-100 text-green-700',
  Tablet: 'bg-purple-100 text-purple-700',
  Unknown: 'bg-slate-100 text-slate-600',
};

const AdminLoginActivity = () => {
  const [activities, setActivities] = useState([]);
  const [stats, setStats] = useState({ success: 0, failed: 0 });
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('');
  const [search, setSearch] = useState('');

  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      try {
        const params = {};
        if (filter) params.status = filter;
        const { data } = await api.get('/admin/login-activity', { params });
        setActivities(data.data.activities);
        setStats(data.data.stats);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, [filter]);

  const filtered = activities.filter(a =>
    a.email?.toLowerCase().includes(search.toLowerCase()) ||
    a.name?.toLowerCase().includes(search.toLowerCase()) ||
    a.user?.name?.toLowerCase().includes(search.toLowerCase()) ||
    a.ip?.includes(search)
  );

  // Device breakdown
  const deviceBreakdown = activities.reduce((acc, a) => {
    acc[a.device] = (acc[a.device] || 0) + 1;
    return acc;
  }, {});

  const totalCount = stats.success + stats.failed;
  const successRate = totalCount > 0 ? Math.round((stats.success / totalCount) * 100) : 0;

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

      {/* ============ SECURITY ALERT (if high failures) ============ */}
      {stats.failed > 5 && (
        <div className="bg-gradient-to-r from-red-50 to-orange-50 border-l-4 border-red-500 rounded-xl p-4 flex items-start gap-3 shadow-sm">
          <div className="bg-red-500 p-2.5 rounded-xl flex-shrink-0">
            <ShieldAlert className="h-5 w-5 text-white" />
          </div>
          <div className="flex-1">
            <h3 className="font-bold text-slate-900 text-sm">Security Alert</h3>
            <p className="text-xs sm:text-sm text-slate-700 mt-0.5">
              <strong className="text-red-600">{stats.failed}</strong> failed login attempts detected. 
              Monitor for suspicious activity and consider enabling 2FA.
            </p>
          </div>
        </div>
      )}

      {/* ============ STATS CARDS ============ */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 sm:gap-4">
        <div className="bg-white rounded-xl border border-slate-200 p-4 sm:p-5 hover:shadow-md transition-all">
          <div className="flex items-center gap-2.5 mb-3">
            <div className="p-2 rounded-xl bg-brand-50 text-brand-600 flex-shrink-0">
              <Activity className="h-4 w-4 sm:h-5 sm:w-5" />
            </div>
            <p className="text-[10px] sm:text-xs font-semibold text-slate-500 uppercase tracking-wide">
              Total Logins
            </p>
          </div>
          <p className="text-xl sm:text-2xl font-extrabold text-slate-900">{totalCount}</p>
          <p className="text-[10px] sm:text-xs text-slate-500 mt-1">
            All attempts
          </p>
        </div>

        <div className="bg-white rounded-xl border border-slate-200 p-4 sm:p-5 hover:shadow-md transition-all">
          <div className="flex items-center gap-2.5 mb-3">
            <div className="p-2 rounded-xl bg-green-50 text-green-600 flex-shrink-0">
              <CheckCircle2 className="h-4 w-4 sm:h-5 sm:w-5" />
            </div>
            <p className="text-[10px] sm:text-xs font-semibold text-slate-500 uppercase tracking-wide">
              Successful
            </p>
          </div>
          <p className="text-xl sm:text-2xl font-extrabold text-green-700">{stats.success}</p>
          <p className="text-[10px] sm:text-xs text-green-600 font-semibold mt-1">
            {successRate}% success rate
          </p>
        </div>

        <div className="bg-white rounded-xl border border-slate-200 p-4 sm:p-5 hover:shadow-md transition-all">
          <div className="flex items-center gap-2.5 mb-3">
            <div className="p-2 rounded-xl bg-red-50 text-red-500 flex-shrink-0">
              <XCircle className="h-4 w-4 sm:h-5 sm:w-5" />
            </div>
            <p className="text-[10px] sm:text-xs font-semibold text-slate-500 uppercase tracking-wide">
              Failed
            </p>
          </div>
          <p className="text-xl sm:text-2xl font-extrabold text-red-700">{stats.failed}</p>
          <p className="text-[10px] sm:text-xs text-red-600 font-semibold mt-1">
            Blocked attempts
          </p>
        </div>

        <div className="bg-white rounded-xl border border-slate-200 p-4 sm:p-5 hover:shadow-md transition-all">
          <div className="flex items-center gap-2.5 mb-3">
            <div className="p-2 rounded-xl bg-purple-50 text-purple-600 flex-shrink-0">
              <Monitor className="h-4 w-4 sm:h-5 sm:w-5" />
            </div>
            <p className="text-[10px] sm:text-xs font-semibold text-slate-500 uppercase tracking-wide">
              Devices
            </p>
          </div>
          <p className="text-xl sm:text-2xl font-extrabold text-purple-700">
            {Object.keys(deviceBreakdown).length}
          </p>
          <p className="text-[10px] sm:text-xs text-slate-500 mt-1">
            Unique types
          </p>
        </div>
      </div>

      {/* ============ MAIN CARD ============ */}
      <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">

        {/* Header */}
        <div className="p-5 sm:p-6 border-b border-slate-200 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
          <div>
            <h2 className="text-xl font-bold text-slate-900 flex items-center gap-2">
              <Shield className="h-5 w-5 text-brand-600" />
              Login Activity Log
            </h2>
            <p className="text-sm text-slate-500 mt-1">
              Track all login attempts with device & IP information
            </p>
          </div>

          <div className="flex items-center gap-2 w-full sm:w-auto">
            <div className="relative flex-1 sm:w-64">
              <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                placeholder="Search user, email, IP..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="input pl-9 py-2 text-sm"
              />
            </div>
          </div>
        </div>

        {/* Filter Tabs */}
        <div className="px-5 sm:px-6 py-3 border-b border-slate-200 bg-slate-50/50 overflow-x-auto">
          <div className="flex gap-1">
            {[
              { key: '', label: 'All', count: totalCount },
              { key: 'success', label: 'Success', count: stats.success },
              { key: 'failed', label: 'Failed', count: stats.failed },
            ].map(tab => (
              <button
                key={tab.key}
                onClick={() => setFilter(tab.key)}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all whitespace-nowrap ${
                  filter === tab.key
                    ? 'bg-brand-600 text-white shadow-sm'
                    : 'text-slate-600 hover:bg-white'
                }`}
              >
                {tab.label}
                <span className={`text-[10px] font-bold px-1.5 py-0.5 rounded-full ${
                  filter === tab.key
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
          {filtered.length === 0 ? (
            <EmptyState />
          ) : (
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-50 text-slate-500 text-xs uppercase tracking-wider">
                  <th className="px-6 py-3 font-semibold">Status</th>
                  <th className="px-6 py-3 font-semibold">User</th>
                  <th className="px-6 py-3 font-semibold">Device</th>
                  <th className="px-6 py-3 font-semibold">Browser / OS</th>
                  <th className="px-6 py-3 font-semibold">IP Address</th>
                  <th className="px-6 py-3 font-semibold text-right">Login Time</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filtered.map(a => {
                  const DeviceIcon = DEVICE_ICONS[a.device] || Globe;
                  const deviceColor = DEVICE_COLORS[a.device] || DEVICE_COLORS.Unknown;
                  const userName = a.name || a.user?.name || 'Unknown';
                  const userEmail = a.email || a.user?.email;

                  return (
                    <tr key={a._id} className="hover:bg-slate-50 transition-colors">

                      {/* Status */}
                      <td className="px-6 py-4">
                        {a.status === 'success' ? (
                          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-green-100 text-green-700 text-xs font-bold">
                            <CheckCircle2 className="h-3 w-3" /> Success
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-red-100 text-red-700 text-xs font-bold">
                            <XCircle className="h-3 w-3" /> Failed
                          </span>
                        )}
                      </td>

                      {/* User */}
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-3">
                          <div className="h-9 w-9 rounded-full bg-gradient-to-br from-brand-500 to-brand-700 text-white flex items-center justify-center font-bold text-sm flex-shrink-0">
                            {userName.charAt(0).toUpperCase()}
                          </div>
                          <div className="min-w-0">
                            <p className="font-bold text-slate-900 text-sm truncate max-w-[180px]">
                              {userName}
                            </p>
                            {userEmail && (
                              <p className="text-xs text-slate-500 truncate max-w-[180px]">
                                {userEmail}
                              </p>
                            )}
                          </div>
                        </div>
                      </td>

                      {/* Device */}
                      <td className="px-6 py-4">
                        <div className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg ${deviceColor}`}>
                          <DeviceIcon className="h-3.5 w-3.5" />
                          <span className="text-xs font-bold">{a.device || 'Unknown'}</span>
                        </div>
                      </td>

                      {/* Browser / OS */}
                      <td className="px-6 py-4">
                        <div>
                          <p className="text-sm font-semibold text-slate-800">{a.browser || 'Unknown'}</p>
                          <p className="text-xs text-slate-500">{a.os || '—'}</p>
                        </div>
                      </td>

                      {/* IP */}
                      <td className="px-6 py-4">
                        <code className="text-xs bg-slate-100 px-2 py-1 rounded-md text-slate-700 font-mono">
                          {a.ip || 'N/A'}
                        </code>
                      </td>

                      {/* Time */}
                      <td className="px-6 py-4 text-right">
                        <p className="text-sm font-semibold text-slate-800">
                          {new Date(a.loginAt).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' })}
                        </p>
                        <p className="text-xs text-slate-500">
                          {new Date(a.loginAt).toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' })}
                        </p>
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
          {filtered.length === 0 ? (
            <EmptyState />
          ) : (
            filtered.map(a => {
              const DeviceIcon = DEVICE_ICONS[a.device] || Globe;
              const deviceColor = DEVICE_COLORS[a.device] || DEVICE_COLORS.Unknown;
              const userName = a.name || a.user?.name || 'Unknown';
              const userEmail = a.email || a.user?.email;

              return (
                <div
                  key={a._id}
                  className="bg-white rounded-xl border border-slate-200 p-4 hover:shadow-md transition-all"
                >
                  {/* Header */}
                  <div className="flex items-start justify-between gap-2 mb-3">
                    <div className="flex items-center gap-2.5 min-w-0">
                      <div className="h-10 w-10 rounded-full bg-gradient-to-br from-brand-500 to-brand-700 text-white flex items-center justify-center font-bold text-sm flex-shrink-0">
                        {userName.charAt(0).toUpperCase()}
                      </div>
                      <div className="min-w-0">
                        <p className="font-bold text-slate-900 text-sm truncate">
                          {userName}
                        </p>
                        {userEmail && (
                          <p className="text-[10px] text-slate-500 truncate">
                            {userEmail}
                          </p>
                        )}
                      </div>
                    </div>
                    <span className={`flex-shrink-0 inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold ${
                      a.status === 'success'
                        ? 'bg-green-100 text-green-700'
                        : 'bg-red-100 text-red-700'
                    }`}>
                      {a.status === 'success' ? <CheckCircle2 className="h-2.5 w-2.5" /> : <XCircle className="h-2.5 w-2.5" />}
                      {a.status === 'success' ? 'Success' : 'Failed'}
                    </span>
                  </div>

                  {/* Details Grid */}
                  <div className="grid grid-cols-2 gap-2 text-xs mb-3 pb-3 border-b border-slate-100">
                    <div>
                      <p className="text-[10px] text-slate-500 uppercase font-semibold mb-1">Device</p>
                      <div className={`inline-flex items-center gap-1 px-2 py-0.5 rounded ${deviceColor}`}>
                        <DeviceIcon className="h-3 w-3" />
                        <span className="font-bold text-[10px]">{a.device || 'Unknown'}</span>
                      </div>
                    </div>
                    <div>
                      <p className="text-[10px] text-slate-500 uppercase font-semibold mb-1">Browser</p>
                      <p className="font-bold text-slate-800 text-[11px] truncate">
                        {a.browser || 'Unknown'}
                      </p>
                      <p className="text-[10px] text-slate-500">{a.os || '—'}</p>
                    </div>
                  </div>

                  {/* Footer: IP + Time */}
                  <div className="flex items-center justify-between gap-2 text-[10px]">
                    <code className="bg-slate-100 px-1.5 py-0.5 rounded text-slate-700 font-mono truncate">
                      {a.ip || 'N/A'}
                    </code>
                    <span className="text-slate-500 font-semibold whitespace-nowrap">
                      {new Date(a.loginAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })}
                      {' · '}
                      {new Date(a.loginAt).toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' })}
                    </span>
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
      <Clock className="h-8 w-8 text-slate-300" />
    </div>
    <h3 className="font-bold text-slate-900 mb-1">No login activity found</h3>
    <p className="text-sm text-slate-500 max-w-sm mx-auto">
      No login attempts match your current search or filter criteria.
    </p>
  </div>
);

export default AdminLoginActivity;