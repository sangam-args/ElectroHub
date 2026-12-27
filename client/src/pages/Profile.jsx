import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import api from '../api/axios.js';
import {
  User as UserIcon, Mail, Phone, MapPin, Plus, Trash2, CheckCircle2,
  Save, Loader2, Package, Heart, MessageSquare, Lock, ShieldCheck,
  Edit, X, Calendar, ArrowRight, LogOut
} from 'lucide-react';

const Profile = () => {
  const { user, setUser, logout } = useAuth();
  const navigate = useNavigate();

  // Profile Edit State
  const [name, setName] = useState(user?.name || '');
  const [phone, setPhone] = useState(user?.phone || '');
  const [savingProfile, setSavingProfile] = useState(false);
  const [profileMsg, setProfileMsg] = useState({ type: '', text: '' });

  // Address State
  const [showAddAddress, setShowAddAddress] = useState(false);
  const [addrForm, setAddrForm] = useState({
    fullName: '', phone: '', line1: '', line2: '', city: '', state: '', pincode: ''
  });
  const [savingAddr, setSavingAddr] = useState(false);
  const [deletingId, setDeletingId] = useState(null);

  // Stats
  const [stats, setStats] = useState({ orders: 0, wishlist: 0 });

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const [orderRes, wishlistRes] = await Promise.all([
          api.get('/orders/my-orders').catch(() => ({ data: { data: { orders: [] } } })),
          api.get('/wishlist').catch(() => ({ data: { data: { wishlist: { products: [] } } } })),
        ]);
        setStats({
          orders: orderRes.data.data.orders?.length || 0,
          wishlist: wishlistRes.data.data.wishlist?.products?.length || 0,
        });
      } catch (err) { /* silent */ }
    };
    fetchStats();
  }, []);

  const handleUpdateProfile = async (e) => {
    e.preventDefault();
    setSavingProfile(true);
    setProfileMsg({ type: '', text: '' });
    try {
      const { data } = await api.put('/users/profile', { name, phone });
      setUser(data.data.user);
      setProfileMsg({ type: 'success', text: '✓ Profile updated successfully!' });
      setTimeout(() => setProfileMsg({ type: '', text: '' }), 3000);
    } catch (err) {
      setProfileMsg({ type: 'error', text: err.response?.data?.message || 'Failed to update profile' });
    } finally {
      setSavingProfile(false);
    }
  };

  const handleAddAddress = async (e) => {
    e.preventDefault();
    setSavingAddr(true);
    try {
      const { data } = await api.post('/users/address', addrForm);
      setUser({ ...user, addresses: data.data.addresses });
      setShowAddAddress(false);
      setAddrForm({ fullName: '', phone: '', line1: '', line2: '', city: '', state: '', pincode: '' });
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to add address');
    } finally {
      setSavingAddr(false);
    }
  };

  const handleDeleteAddress = async (id) => {
    if (!window.confirm('Delete this address?')) return;
    setDeletingId(id);
    try {
      const { data } = await api.delete(`/users/address/${id}`);
      setUser({ ...user, addresses: data.data.addresses });
    } catch (err) {
      alert('Failed to delete address');
    } finally {
      setDeletingId(null);
    }
  };

  const handleSetDefault = async (id) => {
    try {
      const { data } = await api.put(`/users/address/${id}/default`);
      setUser({ ...user, addresses: data.data.addresses });
    } catch (err) {
      alert('Failed to set default address');
    }
  };

  const handleLogout = async () => {
    await logout();
    navigate('/');
  };

  const memberSince = user?.createdAt
    ? new Date(user.createdAt).toLocaleDateString('en-IN', { month: 'long', year: 'numeric' })
    : 'Recently';

  return (
    <div className="min-h-screen bg-slate-50">
      <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8 py-6 sm:py-8">

        {/* ============ BREADCRUMB ============ */}
        <nav className="text-xs text-slate-500 mb-3">
          <Link to="/" className="hover:text-brand-600">Home</Link>
          <span className="mx-1.5">/</span>
          <span className="text-slate-800 font-medium">My Profile</span>
        </nav>

        {/* ============ PROFILE HERO CARD ============ */}
        <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-brand-600 via-brand-700 to-brand-900 text-white mb-6 shadow-xl">
          {/* Decorative blobs */}
          <div className="absolute top-0 right-0 w-72 h-72 bg-white/5 rounded-full blur-3xl -mr-24 -mt-24"></div>
          <div className="absolute bottom-0 left-0 w-64 h-64 bg-amber-500/10 rounded-full blur-3xl -ml-20 -mb-20"></div>

          <div className="relative z-10 p-6 sm:p-8">
            <div className="flex flex-col sm:flex-row sm:items-center gap-5">
              
              {/* Avatar */}
              <div className="relative flex-shrink-0">
                <div className="h-20 w-20 sm:h-24 sm:w-24 rounded-full bg-white/20 backdrop-blur-sm border-4 border-white/30 flex items-center justify-center text-white text-3xl sm:text-4xl font-extrabold shadow-xl">
                  {user?.name?.charAt(0)?.toUpperCase() || 'U'}
                </div>
                <div className="absolute bottom-1 right-1 h-6 w-6 bg-green-400 border-2 border-white rounded-full"></div>
              </div>

              {/* Name & Email */}
              <div className="flex-1 min-w-0">
                <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight truncate">
                  {user?.name || 'User'}
                </h1>
                <p className="text-brand-100 text-sm mt-1 flex items-center gap-1.5">
                  <Mail className="h-3.5 w-3.5" />
                  <span className="truncate">{user?.email}</span>
                </p>
                <p className="text-brand-200 text-xs mt-1.5 flex items-center gap-1.5">
                  <Calendar className="h-3 w-3" /> Member since {memberSince}
                </p>
              </div>

              {/* Logout (desktop) */}
              <button
                onClick={handleLogout}
                className="hidden sm:flex items-center gap-2 rounded-xl bg-white/10 hover:bg-white/20 backdrop-blur-sm px-4 py-2.5 text-sm font-semibold border border-white/20 transition"
              >
                <LogOut className="h-4 w-4" /> Logout
              </button>
            </div>

            {/* Quick Stats */}
            <div className="grid grid-cols-3 gap-3 mt-6 pt-6 border-t border-white/20">
              <Link to="/my-orders" className="text-center group">
                <p className="text-2xl sm:text-3xl font-extrabold group-hover:scale-105 transition">{stats.orders}</p>
                <p className="text-xs text-brand-100 mt-0.5">Orders</p>
              </Link>
              <Link to="/wishlist" className="text-center group border-x border-white/20">
                <p className="text-2xl sm:text-3xl font-extrabold group-hover:scale-105 transition">{stats.wishlist}</p>
                <p className="text-xs text-brand-100 mt-0.5">Wishlist</p>
              </Link>
              <div className="text-center">
                <p className="text-2xl sm:text-3xl font-extrabold">{user?.addresses?.length || 0}</p>
                <p className="text-xs text-brand-100 mt-0.5">Addresses</p>
              </div>
            </div>
          </div>
        </div>

        {/* ============ QUICK LINKS ============ */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-6">
          <Link to="/my-orders" className="group bg-white rounded-xl border border-slate-200 p-4 hover:border-brand-300 hover:shadow-md transition-all">
            <div className="flex items-center gap-2 mb-2">
              <div className="p-2 rounded-lg bg-brand-50 text-brand-600 group-hover:bg-brand-100 transition">
                <Package className="h-4 w-4" />
              </div>
              <ArrowRight className="h-3.5 w-3.5 ml-auto text-slate-300 group-hover:text-brand-600 transition" />
            </div>
            <p className="text-sm font-bold text-slate-900">My Orders</p>
            <p className="text-xs text-slate-500">Track & manage</p>
          </Link>
          <Link to="/wishlist" className="group bg-white rounded-xl border border-slate-200 p-4 hover:border-red-300 hover:shadow-md transition-all">
            <div className="flex items-center gap-2 mb-2">
              <div className="p-2 rounded-lg bg-red-50 text-red-500 group-hover:bg-red-100 transition">
                <Heart className="h-4 w-4" />
              </div>
              <ArrowRight className="h-3.5 w-3.5 ml-auto text-slate-300 group-hover:text-red-500 transition" />
            </div>
            <p className="text-sm font-bold text-slate-900">Wishlist</p>
            <p className="text-xs text-slate-500">{stats.wishlist} saved items</p>
          </Link>
          <Link to="/contact" className="group bg-white rounded-xl border border-slate-200 p-4 hover:border-purple-300 hover:shadow-md transition-all">
            <div className="flex items-center gap-2 mb-2">
              <div className="p-2 rounded-lg bg-purple-50 text-purple-600 group-hover:bg-purple-100 transition">
                <MessageSquare className="h-4 w-4" />
              </div>
              <ArrowRight className="h-3.5 w-3.5 ml-auto text-slate-300 group-hover:text-purple-600 transition" />
            </div>
            <p className="text-sm font-bold text-slate-900">Support</p>
            <p className="text-xs text-slate-500">Get help</p>
          </Link>
          <Link to="/forgot-password" className="group bg-white rounded-xl border border-slate-200 p-4 hover:border-amber-300 hover:shadow-md transition-all">
            <div className="flex items-center gap-2 mb-2">
              <div className="p-2 rounded-lg bg-amber-50 text-amber-600 group-hover:bg-amber-100 transition">
                <Lock className="h-4 w-4" />
              </div>
              <ArrowRight className="h-3.5 w-3.5 ml-auto text-slate-300 group-hover:text-amber-600 transition" />
            </div>
            <p className="text-sm font-bold text-slate-900">Password</p>
            <p className="text-xs text-slate-500">Reset security</p>
          </Link>
        </div>

        {/* ============ MAIN CONTENT: 2-Column on Desktop ============ */}
        <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">

          {/* ============ PERSONAL INFO (Left) ============ */}
          <div className="lg:col-span-2">
            <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
              
              <div className="p-5 border-b border-slate-100 bg-gradient-to-r from-slate-50 to-white">
                <div className="flex items-center gap-3">
                  <div className="p-2.5 rounded-xl bg-brand-100 text-brand-700">
                    <UserIcon className="h-5 w-5" />
                  </div>
                  <div>
                    <h2 className="font-bold text-slate-900 text-sm sm:text-base">Personal Information</h2>
                    <p className="text-xs text-slate-500">Update your basic details</p>
                  </div>
                </div>
              </div>

              <form onSubmit={handleUpdateProfile} className="p-5 space-y-4">
                {profileMsg.text && (
                  <div className={`p-3 rounded-lg text-sm font-medium ${
                    profileMsg.type === 'success' 
                      ? 'bg-green-50 text-green-700 border border-green-200' 
                      : 'bg-red-50 text-red-700 border border-red-200'
                  }`}>
                    {profileMsg.text}
                  </div>
                )}

                <div>
                  <label className="label text-slate-700">Full Name</label>
                  <div className="relative">
                    <UserIcon className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400 pointer-events-none" />
                    <input
                      value={name}
                      onChange={e => setName(e.target.value)}
                      className="input pl-10"
                      required
                      placeholder="Your full name"
                    />
                  </div>
                </div>

                <div>
                  <label className="label text-slate-700">Phone Number</label>
                  <div className="relative">
                    <Phone className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400 pointer-events-none" />
                    <input
                      value={phone}
                      onChange={e => setPhone(e.target.value)}
                      className="input pl-10"
                      placeholder="10-digit mobile"
                      inputMode="numeric"
                    />
                  </div>
                </div>

                <div>
                  <label className="label text-slate-700 flex items-center gap-1">
                    Email <span className="text-xs font-normal text-slate-400">(cannot be changed)</span>
                  </label>
                  <div className="relative">
                    <Mail className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400 pointer-events-none" />
                    <input
                      value={user?.email || ''}
                      disabled
                      className="input pl-10 bg-slate-50 text-slate-500 cursor-not-allowed"
                    />
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={savingProfile}
                  className="btn-primary w-full py-3 flex items-center justify-center gap-2"
                >
                  {savingProfile ? (
                    <><Loader2 className="h-4 w-4 animate-spin" /> Saving...</>
                  ) : (
                    <><Save className="h-4 w-4" /> Save Changes</>
                  )}
                </button>
              </form>

              {/* Security Note */}
              <div className="p-4 bg-slate-50 border-t border-slate-100 flex items-center gap-2 text-xs text-slate-600">
                <ShieldCheck className="h-4 w-4 text-green-600 flex-shrink-0" />
                <span>Your data is securely encrypted</span>
              </div>
            </div>
          </div>

          {/* ============ ADDRESSES (Right) ============ */}
          <div className="lg:col-span-3">
            <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
              
              <div className="p-5 border-b border-slate-100 bg-gradient-to-r from-slate-50 to-white flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="p-2.5 rounded-xl bg-amber-100 text-amber-700">
                    <MapPin className="h-5 w-5" />
                  </div>
                  <div>
                    <h2 className="font-bold text-slate-900 text-sm sm:text-base">Saved Addresses</h2>
                    <p className="text-xs text-slate-500">{user?.addresses?.length || 0} address saved</p>
                  </div>
                </div>
                <button
                  onClick={() => setShowAddAddress(true)}
                  className="flex items-center gap-1.5 rounded-lg bg-brand-600 px-3 py-2 text-xs font-bold text-white hover:bg-brand-700 transition shadow-sm"
                >
                  <Plus className="h-3.5 w-3.5" /> Add New
                </button>
              </div>

              <div className="p-5">
                {user?.addresses && user.addresses.length > 0 ? (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {user.addresses.map(addr => (
                      <div
                        key={addr._id}
                        className={`relative p-4 rounded-xl border-2 transition-all ${
                          addr.isDefault 
                            ? 'border-brand-500 bg-brand-50/30' 
                            : 'border-slate-200 bg-white hover:border-slate-300'
                        }`}
                      >
                        {addr.isDefault && (
                          <span className="absolute -top-2.5 left-3 bg-brand-600 text-white text-[10px] font-bold px-2 py-0.5 rounded-full flex items-center gap-1 shadow-sm">
                            <CheckCircle2 className="h-2.5 w-2.5" /> Default
                          </span>
                        )}

                        <div className="flex items-start justify-between mb-2">
                          <p className="font-bold text-slate-900 text-sm truncate pr-2">{addr.fullName}</p>
                        </div>
                        <p className="text-xs text-slate-600 flex items-center gap-1 mb-2">
                          <Phone className="h-3 w-3 text-slate-400" /> {addr.phone}
                        </p>
                        <p className="text-xs text-slate-600 leading-relaxed line-clamp-3">
                          {addr.line1}{addr.line2 && `, ${addr.line2}`}<br />
                          {addr.city}, {addr.state} - {addr.pincode}
                        </p>

                        <div className="flex items-center justify-between gap-2 mt-3 pt-3 border-t border-slate-100">
                          {!addr.isDefault ? (
                            <button
                              onClick={() => handleSetDefault(addr._id)}
                              className="text-[11px] font-bold text-brand-600 hover:text-brand-700 hover:underline"
                            >
                              Set as Default
                            </button>
                          ) : (
                            <span className="text-[11px] font-semibold text-brand-600 flex items-center gap-1">
                              <CheckCircle2 className="h-3 w-3" /> Current Default
                            </span>
                          )}
                          <button
                            onClick={() => handleDeleteAddress(addr._id)}
                            disabled={deletingId === addr._id}
                            className="text-[11px] font-bold text-red-500 hover:text-red-600 hover:underline flex items-center gap-1 disabled:opacity-50"
                          >
                            {deletingId === addr._id ? (
                              <Loader2 className="h-3 w-3 animate-spin" />
                            ) : (
                              <Trash2 className="h-3 w-3" />
                            )}
                            Delete
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="text-center py-12 bg-slate-50 rounded-xl border-2 border-dashed border-slate-200">
                    <MapPin className="h-10 w-10 text-slate-300 mx-auto mb-3" />
                    <p className="text-sm font-semibold text-slate-700 mb-1">No addresses saved yet</p>
                    <p className="text-xs text-slate-500 mb-4">Add your first delivery address to get started</p>
                    <button
                      onClick={() => setShowAddAddress(true)}
                      className="inline-flex items-center gap-1.5 rounded-lg bg-brand-600 px-4 py-2 text-xs font-bold text-white hover:bg-brand-700 transition"
                    >
                      <Plus className="h-3.5 w-3.5" /> Add Address
                    </button>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* ============ ADD ADDRESS MODAL ============ */}
      {showAddAddress && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm"
          onClick={() => setShowAddAddress(false)}
        >
          <div
            className="bg-white rounded-2xl shadow-2xl w-full max-w-lg max-h-[90vh] overflow-y-auto animate-fade-in-up"
            onClick={e => e.stopPropagation()}
          >
            <div className="sticky top-0 bg-white border-b border-slate-200 p-5 flex items-center justify-between z-10">
              <div className="flex items-center gap-2">
                <div className="p-2 rounded-lg bg-amber-100 text-amber-700">
                  <MapPin className="h-4 w-4" />
                </div>
                <h3 className="font-bold text-slate-900">Add New Address</h3>
              </div>
              <button
                onClick={() => setShowAddAddress(false)}
                className="p-1.5 rounded-lg hover:bg-slate-100 transition"
              >
                <X className="h-5 w-5 text-slate-500" />
              </button>
            </div>

            <form onSubmit={handleAddAddress} className="p-5 space-y-3">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="label">Full Name *</label>
                  <input
                    required
                    value={addrForm.fullName}
                    onChange={e => setAddrForm({ ...addrForm, fullName: e.target.value })}
                    className="input"
                    placeholder="John Doe"
                  />
                </div>
                <div>
                  <label className="label">Phone *</label>
                  <input
                    required
                    value={addrForm.phone}
                    onChange={e => setAddrForm({ ...addrForm, phone: e.target.value })}
                    className="input"
                    placeholder="10-digit"
                    inputMode="numeric"
                  />
                </div>
              </div>
              <div>
                <label className="label">Address Line 1 *</label>
                <input
                  required
                  value={addrForm.line1}
                  onChange={e => setAddrForm({ ...addrForm, line1: e.target.value })}
                  className="input"
                  placeholder="House no., Street"
                />
              </div>
              <div>
                <label className="label">Address Line 2 (Optional)</label>
                <input
                  value={addrForm.line2}
                  onChange={e => setAddrForm({ ...addrForm, line2: e.target.value })}
                  className="input"
                  placeholder="Landmark, Area"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="label">City *</label>
                  <input
                    required
                    value={addrForm.city}
                    onChange={e => setAddrForm({ ...addrForm, city: e.target.value })}
                    className="input"
                    placeholder="Mumbai"
                  />
                </div>
                <div>
                  <label className="label">State *</label>
                  <input
                    required
                    value={addrForm.state}
                    onChange={e => setAddrForm({ ...addrForm, state: e.target.value })}
                    className="input"
                    placeholder="Maharashtra"
                  />
                </div>
              </div>
              <div>
                <label className="label">Pincode *</label>
                <input
                  required
                  value={addrForm.pincode}
                  onChange={e => setAddrForm({ ...addrForm, pincode: e.target.value })}
                  className="input"
                  placeholder="400001"
                  inputMode="numeric"
                />
              </div>

              <div className="flex gap-2 pt-3 border-t border-slate-100 mt-3">
                <button
                  type="button"
                  onClick={() => setShowAddAddress(false)}
                  className="btn-outline flex-1 py-2.5"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={savingAddr}
                  className="btn-primary flex-1 py-2.5 flex items-center justify-center gap-2"
                >
                  {savingAddr ? (
                    <><Loader2 className="h-4 w-4 animate-spin" /> Saving...</>
                  ) : (
                    <><Save className="h-4 w-4" /> Save Address</>
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Profile;