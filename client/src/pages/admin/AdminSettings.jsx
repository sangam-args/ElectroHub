import { useEffect, useState } from 'react';
import {
  Loader2, Save, Lock, Unlock, Store, Truck, ShieldCheck,
  MapPin, Phone, Mail, FileText, IndianRupee, Settings as SettingsIcon,
  CheckCircle2, AlertCircle, Info, Zap, Sparkles, Calculator
} from 'lucide-react';
import api from '../../api/axios.js';

const AdminSettings = () => {
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState({ type: '', text: '' });
  const [hasChanges, setHasChanges] = useState(false);

  const initialSettings = {
    shopName: '', shopAddress: '', shopPhone: '', shopEmail: '', shopGstin: '',
    storeLat: 28.6139, storeLng: 77.2090,
    maxFreeDistanceKm: 10, deliveryChargePerKm: 15, wholesaleFreeDeliveryThreshold: 10000,
    forceLogin: false,
  };

  const [settings, setSettings] = useState(initialSettings);
  const [originalSettings, setOriginalSettings] = useState(initialSettings);

  useEffect(() => {
    api.get('/settings')
      .then(res => {
        const merged = { ...initialSettings, ...res.data.data.settings };
        setSettings(merged);
        setOriginalSettings(merged);
      })
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  // Detect changes
  useEffect(() => {
    setHasChanges(JSON.stringify(settings) !== JSON.stringify(originalSettings));
  }, [settings, originalSettings]);

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    const numFields = ['storeLat', 'storeLng', 'maxFreeDistanceKm', 'deliveryChargePerKm', 'wholesaleFreeDeliveryThreshold'];

    if (type === 'checkbox') {
      setSettings({ ...settings, [name]: checked });
    } else if (numFields.includes(name)) {
      setSettings({ ...settings, [name]: Number(value) });
    } else {
      setSettings({ ...settings, [name]: value });
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    setMsg({ type: '', text: '' });
    try {
      await api.put('/settings', settings);
      setOriginalSettings(settings);
      setHasChanges(false);
      setMsg({ type: 'success', text: 'Settings saved successfully!' });
      setTimeout(() => setMsg({ type: '', text: '' }), 3000);
    } catch (err) {
      setMsg({ type: 'error', text: err.response?.data?.message || 'Failed to save settings' });
    } finally {
      setSaving(false);
    }
  };

  // Example delivery calculation
  const exampleDistance = 15;
  const exampleCharge = exampleDistance > settings.maxFreeDistanceKm
    ? Math.ceil((exampleDistance - settings.maxFreeDistanceKm) * settings.deliveryChargePerKm)
    : 0;

  // ================ LOADING SKELETON ================
  if (loading) {
    return (
      <div className="max-w-5xl mx-auto space-y-6">
        <div className="h-20 bg-white rounded-2xl border border-slate-200 animate-pulse" />
        <div className="space-y-6">
          {[1, 2, 3].map(i => (
            <div key={i} className="bg-white rounded-2xl border border-slate-200 p-8 space-y-4">
              <div className="h-6 bg-slate-200 rounded w-48 animate-pulse" />
              <div className="grid grid-cols-2 gap-4">
                {[1, 2, 3, 4].map(j => (
                  <div key={j} className="h-16 bg-slate-100 rounded-lg animate-pulse" />
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-5xl mx-auto pb-24 lg:pb-8 space-y-6">

      {/* ============ HEADER ============ */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight flex items-center gap-2">
            <SettingsIcon className="h-7 w-7 text-brand-600" />
            Store Settings
          </h1>
          <p className="text-sm text-slate-500 mt-1">
            Configure your store details, delivery policies, and access mode
          </p>
        </div>

        {hasChanges && (
          <div className="flex items-center gap-2 bg-amber-50 border border-amber-200 px-3 py-2 rounded-xl text-xs font-bold text-amber-800">
            <AlertCircle className="h-4 w-4" />
            Unsaved changes
          </div>
        )}
      </div>

      {/* ============ SUCCESS/ERROR MESSAGE ============ */}
      {msg.text && (
        <div className={`p-4 rounded-xl text-sm font-medium flex items-start gap-2 animate-fade-in-up border ${
          msg.type === 'success'
            ? 'bg-green-50 text-green-700 border-green-200'
            : 'bg-red-50 text-red-700 border-red-200'
        }`}>
          {msg.type === 'success' ? (
            <CheckCircle2 className="h-5 w-5 flex-shrink-0" />
          ) : (
            <AlertCircle className="h-5 w-5 flex-shrink-0" />
          )}
          <span>{msg.text}</span>
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-6">

        {/* ============ SECTION 1: SHOP DETAILS ============ */}
        <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
          <div className="p-4 sm:p-5 border-b border-slate-100 bg-gradient-to-r from-slate-50 to-white flex items-center gap-3">
            <div className="p-2.5 rounded-xl bg-brand-100 text-brand-700">
              <Store className="h-5 w-5" />
            </div>
            <div>
              <h2 className="font-bold text-slate-900 text-sm sm:text-base">Shop / Company Details</h2>
              <p className="text-xs text-slate-500">These appear on invoices and receipts</p>
            </div>
          </div>

          <div className="p-4 sm:p-6 grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="sm:col-span-2">
              <label className="label">Shop Name <span className="text-red-500">*</span></label>
              <div className="relative">
                <Store className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400 pointer-events-none" />
                <input
                  name="shopName"
                  value={settings.shopName || ''}
                  onChange={handleChange}
                  className="input pl-10"
                  placeholder="e.g. ElectroHub"
                  required
                />
              </div>
            </div>

            <div>
              <label className="label">GSTIN</label>
              <input
                name="shopGstin"
                value={settings.shopGstin || ''}
                onChange={handleChange}
                className="input font-mono"
                placeholder="e.g. 07AAAAA1111A1Z1"
              />
            </div>

            <div>
              <label className="label">Support Phone <span className="text-red-500">*</span></label>
              <div className="relative">
                <Phone className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400 pointer-events-none" />
                <input
                  name="shopPhone"
                  value={settings.shopPhone || ''}
                  onChange={handleChange}
                  className="input pl-10"
                  placeholder="+91 98765 43210"
                  required
                />
              </div>
            </div>

            <div className="sm:col-span-2">
              <label className="label">Shop Address <span className="text-red-500">*</span></label>
              <div className="relative">
                <MapPin className="absolute left-3.5 top-3.5 h-4 w-4 text-slate-400 pointer-events-none" />
                <textarea
                  name="shopAddress"
                  value={settings.shopAddress || ''}
                  onChange={handleChange}
                  className="input pl-10 resize-none"
                  rows={2}
                  placeholder="Full shop address with pincode"
                  required
                />
              </div>
            </div>

            <div className="sm:col-span-2">
              <label className="label">Support Email <span className="text-red-500">*</span></label>
              <div className="relative">
                <Mail className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400 pointer-events-none" />
                <input
                  type="email"
                  name="shopEmail"
                  value={settings.shopEmail || ''}
                  onChange={handleChange}
                  className="input pl-10"
                  placeholder="support@yourstore.com"
                  required
                />
              </div>
            </div>
          </div>
        </div>

        {/* ============ SECTION 2: STORE LOCATION ============ */}
        <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
          <div className="p-4 sm:p-5 border-b border-slate-100 bg-gradient-to-r from-slate-50 to-white flex items-center gap-3">
            <div className="p-2.5 rounded-xl bg-purple-100 text-purple-700">
              <MapPin className="h-5 w-5" />
            </div>
            <div>
              <h2 className="font-bold text-slate-900 text-sm sm:text-base">Store Location</h2>
              <p className="text-xs text-slate-500">Used to calculate delivery charges based on customer distance</p>
            </div>
          </div>

          <div className="p-4 sm:p-6 space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="label">Latitude</label>
                <input
                  type="number"
                  step="any"
                  name="storeLat"
                  value={settings.storeLat}
                  onChange={handleChange}
                  className="input font-mono"
                  placeholder="28.6139"
                  required
                />
              </div>
              <div>
                <label className="label">Longitude</label>
                <input
                  type="number"
                  step="any"
                  name="storeLng"
                  value={settings.storeLng}
                  onChange={handleChange}
                  className="input font-mono"
                  placeholder="77.2090"
                  required
                />
              </div>
            </div>

            <div className="flex items-start gap-2 p-3 bg-blue-50 border border-blue-200 rounded-xl text-xs text-blue-800">
              <Info className="h-4 w-4 flex-shrink-0 mt-0.5" />
              <span>
                💡 Get your store coordinates from{' '}
                <a href="https://www.google.com/maps" target="_blank" rel="noopener noreferrer" className="font-bold underline">
                  Google Maps
                </a>
                {' '}— right-click on your store location to copy coordinates.
              </span>
            </div>
          </div>
        </div>

        {/* ============ SECTION 3: DELIVERY SETTINGS ============ */}
        <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
          <div className="p-4 sm:p-5 border-b border-slate-100 bg-gradient-to-r from-slate-50 to-white flex items-center gap-3">
            <div className="p-2.5 rounded-xl bg-amber-100 text-amber-700">
              <Truck className="h-5 w-5" />
            </div>
            <div>
              <h2 className="font-bold text-slate-900 text-sm sm:text-base">Delivery Settings</h2>
              <p className="text-xs text-slate-500">Configure free delivery radius and per-km charges</p>
            </div>
          </div>

          <div className="p-4 sm:p-6 space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="label">Free Delivery Radius (km) <span className="text-red-500">*</span></label>
                <input
                  type="number"
                  min="0"
                  name="maxFreeDistanceKm"
                  value={settings.maxFreeDistanceKm}
                  onChange={handleChange}
                  className="input"
                  required
                />
                <p className="text-[10px] text-slate-500 mt-1">Orders within this distance get free delivery</p>
              </div>

              <div>
                <label className="label">Delivery Charge (₹ / km) <span className="text-red-500">*</span></label>
                <div className="relative">
                  <IndianRupee className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400 pointer-events-none" />
                  <input
                    type="number"
                    min="0"
                    name="deliveryChargePerKm"
                    value={settings.deliveryChargePerKm}
                    onChange={handleChange}
                    className="input pl-10"
                    required
                  />
                </div>
                <p className="text-[10px] text-slate-500 mt-1">Applied on distance exceeding free radius</p>
              </div>

              <div className="sm:col-span-2">
                <label className="label">Wholesale Free Delivery Threshold <span className="text-red-500">*</span></label>
                <div className="relative">
                  <Zap className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-green-500 pointer-events-none" />
                  <input
                    type="number"
                    min="0"
                    name="wholesaleFreeDeliveryThreshold"
                    value={settings.wholesaleFreeDeliveryThreshold}
                    onChange={handleChange}
                    className="input pl-10"
                    required
                  />
                </div>
                <p className="text-[10px] text-slate-500 mt-1">
                  Orders above this amount get free delivery regardless of distance
                </p>
              </div>
            </div>

            {/* Live Calculation Example */}
            <div className="bg-gradient-to-r from-brand-50 to-purple-50 rounded-xl p-4 border border-brand-100">
              <div className="flex items-center gap-2 mb-2">
                <Calculator className="h-4 w-4 text-brand-600" />
                <p className="text-xs font-bold text-slate-800">Live Example Calculation</p>
              </div>
              <div className="grid grid-cols-3 gap-3 text-xs">
                <div>
                  <p className="text-slate-500 mb-0.5">Customer Distance</p>
                  <p className="font-bold text-slate-900">{exampleDistance} km</p>
                </div>
                <div>
                  <p className="text-slate-500 mb-0.5">Free Radius</p>
                  <p className="font-bold text-slate-900">{settings.maxFreeDistanceKm} km</p>
                </div>
                <div>
                  <p className="text-slate-500 mb-0.5">Delivery Charge</p>
                  <p className={`font-extrabold ${
                    exampleCharge === 0 ? 'text-green-600' : 'text-red-600'
                  }`}>
                    {exampleCharge === 0 ? 'FREE' : `₹${exampleCharge}`}
                  </p>
                </div>
              </div>
              <p className="text-[10px] text-slate-500 mt-2 pt-2 border-t border-brand-200">
                {exampleCharge === 0
                  ? `✓ Distance within free radius (${settings.maxFreeDistanceKm} km)`
                  : `₹${settings.deliveryChargePerKm}/km × ${(exampleDistance - settings.maxFreeDistanceKm).toFixed(1)} extra km`}
              </p>
            </div>
          </div>
        </div>

        {/* ============ SECTION 4: STORE ACCESS MODE ============ */}
        <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
          <div className="p-4 sm:p-5 border-b border-slate-100 bg-gradient-to-r from-slate-50 to-white flex items-center gap-3">
            <div className="p-2.5 rounded-xl bg-red-100 text-red-700">
              <ShieldCheck className="h-5 w-5" />
            </div>
            <div>
              <h2 className="font-bold text-slate-900 text-sm sm:text-base">Store Access Mode</h2>
              <p className="text-xs text-slate-500">Control who can browse your store</p>
            </div>
          </div>

          <div className="p-4 sm:p-6">
            <label
              className={`relative flex items-start gap-4 p-4 sm:p-5 rounded-2xl border-2 cursor-pointer transition-all ${
                settings.forceLogin
                  ? 'bg-amber-50 border-amber-300 shadow-sm'
                  : 'bg-slate-50 border-slate-200 hover:border-slate-300'
              }`}
            >
              <input
                type="checkbox"
                id="forceLogin"
                name="forceLogin"
                checked={settings.forceLogin || false}
                onChange={handleChange}
                className="sr-only"
              />

              {/* Custom Toggle Switch */}
              <div className={`relative flex-shrink-0 w-14 h-7 rounded-full transition-colors duration-300 ${
                settings.forceLogin ? 'bg-amber-500' : 'bg-slate-300'
              }`}>
                <div className={`absolute top-0.5 h-6 w-6 rounded-full bg-white shadow-md transition-transform duration-300 ${
                  settings.forceLogin ? 'translate-x-7' : 'translate-x-0.5'
                } flex items-center justify-center`}>
                  {settings.forceLogin ? (
                    <Lock className="h-3 w-3 text-amber-600" />
                  ) : (
                    <Unlock className="h-3 w-3 text-slate-400" />
                  )}
                </div>
              </div>

              <div className="flex-1">
                <div className="flex items-center gap-2 mb-1 flex-wrap">
                  <p className="font-bold text-slate-900 text-sm sm:text-base">
                    {settings.forceLogin ? 'Private Store Mode' : 'Public Store Mode'}
                  </p>
                  <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                    settings.forceLogin
                      ? 'bg-amber-500 text-white'
                      : 'bg-green-500 text-white'
                  }`}>
                    {settings.forceLogin ? 'ON' : 'OFF'}
                  </span>
                </div>
                <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                  {settings.forceLogin
                    ? 'Visitors must log in before browsing. Only public pages (Login, Register, About, Contact) remain accessible.'
                    : 'Everyone can browse products freely. Login is only required to make a purchase.'}
                </p>
                {settings.forceLogin && (
                  <div className="mt-2 flex items-start gap-1.5 p-2 bg-white/70 rounded-lg text-[10px] sm:text-xs text-amber-800">
                    <Sparkles className="h-3 w-3 flex-shrink-0 mt-0.5" />
                    <span>
                      <strong>Best for:</strong> B2B/Wholesale stores where only verified customers should see pricing.
                    </span>
                  </div>
                )}
              </div>
            </label>
          </div>
        </div>

        {/* ============ MOBILE STICKY SAVE ============ */}
        <div className="lg:hidden fixed bottom-0 left-0 right-0 bg-white border-t border-slate-200 p-4 shadow-xl z-40">
          <button
            type="submit"
            disabled={saving || !hasChanges}
            className="btn-primary w-full py-3 flex items-center justify-center gap-2"
          >
            {saving ? (
              <><Loader2 className="h-5 w-5 animate-spin" /> Saving...</>
            ) : (
              <><Save className="h-5 w-5" /> Save Settings</>
            )}
          </button>
        </div>

        {/* ============ DESKTOP SAVE BUTTON ============ */}
        <div className="hidden lg:flex items-center justify-between gap-3 p-4 bg-white rounded-2xl shadow-sm border border-slate-200">
          <p className="text-xs text-slate-500">
            {hasChanges
              ? '⚠️ You have unsaved changes'
              : '✓ All changes are saved'}
          </p>
          <button
            type="submit"
            disabled={saving || !hasChanges}
            className="btn-primary py-2.5 px-6 flex items-center gap-2 disabled:opacity-60"
          >
            {saving ? (
              <><Loader2 className="h-4 w-4 animate-spin" /> Saving...</>
            ) : (
              <><Save className="h-4 w-4" /> Save All Changes</>
            )}
          </button>
        </div>
      </form>
    </div>
  );
};

export default AdminSettings;