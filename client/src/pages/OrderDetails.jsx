import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import {
  Loader2, ArrowLeft, Package, Truck, CheckCircle2, XCircle, Clock,
  Phone, Mail, MapPin, X, AlertTriangle, KeyRound, Edit, RotateCcw, ShoppingBag, Image as ImageIcon, Star, Video, Download
} from 'lucide-react';
import { generateInvoice } from '../utils/generateInvoice.js'; 
import { useAuth } from '../context/AuthContext.jsx';
import api from '../api/axios.js';

const CANCEL_REASONS = ['Changed my mind', 'Ordered wrong item by mistake', 'Found a better price elsewhere', 'Delivery is taking too long', 'Want to change delivery address', 'Other'];
const RETURN_REASONS = ['Product is damaged or defective', 'Received wrong item', 'Product does not match description', 'Missing accessories or parts', 'Quality is not as expected', 'Other'];

const OrderDetails = () => {
  const { id } = useParams();
  const { user } = useAuth();
  const [order, setOrder] = useState(null);
  const [settings, setSettings] = useState(null); // <-- Settings State
  const [loading, setLoading] = useState(true);

  // Modals
  const [showCancelModal, setShowCancelModal] = useState(false);
  const [showReturnModal, setShowReturnModal] = useState(false);
  const [showAddressModal, setShowAddressModal] = useState(false);
  const [showReviewModal, setShowReviewModal] = useState(null);

  // Form state
  const [cancelReason, setCancelReason] = useState('');
  const [cancelNote, setCancelNote] = useState('');
  const [returnType, setReturnType] = useState('return');
  const [returnReason, setReturnReason] = useState('');
  const [returnNote, setReturnNote] = useState('');
  const [returnImages, setReturnImages] = useState([]); 
  
  const [newAddress, setNewAddress] = useState(null);
  const [otp, setOtp] = useState('');
  const [otpError, setOtpError] = useState('');

  // Review state
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState('');
  const [reviewMedia, setReviewMedia] = useState([]);

  const [actionLoading, setActionLoading] = useState(false);
  const [otpLoading, setOtpLoading] = useState(false);

  const fetchOrder = async () => {
    try {
      const { data } = await api.get(`/orders/${id}`);
      setOrder(data.data.order);
      if (data.data.order.shippingAddress) setNewAddress(data.data.order.shippingAddress);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { 
    fetchOrder(); 
    // Fetch settings for Invoice (Shop Details)
    api.get('/settings')
      .then(res => setSettings(res.data.data.settings))
      .catch(console.error);
  }, [id]);

  const formatDate = (date) => {
    if (!date) return 'N/A';
    return new Date(date).toLocaleString('en-IN', { 
      day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' 
    });
  };

  const getHistoryEntry = (status) => (order?.orderStatusHistory || []).find(h => h.status === status);

  const handleDownloadInvoice = () => {
    if (order) {
      // Pass settings to the generator
      generateInvoice(order, user, settings);
    }
  };

  // Actions
  const handleCancel = async () => {
    if (!cancelReason) return alert('Please select a reason');
    if (cancelReason === 'Other' && cancelNote.trim().length < 10) return alert('Please provide details (min 10 chars)');
    setActionLoading(true);
    try {
      await api.put(`/orders/${id}/cancel`, { reason: cancelReason, note: cancelNote });
      setShowCancelModal(false); await fetchOrder();
    } catch (err) { alert(err.response?.data?.message || 'Failed'); } finally { setActionLoading(false); }
  };

  const handleReturn = async () => {
    if (!returnReason) return alert('Please select a reason');
    if (returnReason === 'Other' && returnNote.trim().length < 10) return alert('Please provide details');
    if (returnImages.length === 0) return alert('Please upload at least one photo');

    setActionLoading(true);
    try {
      const formData = new FormData();
      formData.append('requestType', returnType);
      formData.append('reason', returnReason);
      formData.append('note', returnNote);
      returnImages.forEach(img => formData.append('evidence', img));

      await api.put(`/orders/${id}/return`, formData, { headers: { 'Content-Type': 'multipart/form-data' } });
      setShowReturnModal(false); await fetchOrder();
    } catch (err) { alert(err.response?.data?.message || 'Failed'); } finally { setActionLoading(false); }
  };

  const handleAddressChange = async () => {
    if (!newAddress.fullName || !newAddress.line1 || !newAddress.city || !newAddress.pincode) return alert('Fill all required fields');
    setActionLoading(true);
    try {
      await api.put(`/orders/${id}/change-address`, { shippingAddress: newAddress });
      setShowAddressModal(false); await fetchOrder();
    } catch (err) { alert(err.response?.data?.message || 'Failed'); } finally { setActionLoading(false); }
  };

  const handleVerifyOtp = async () => {
    if (!otp || otp.length !== 6) return setOtpError('Enter 6-digit OTP');
    setOtpLoading(true); setOtpError('');
    try {
      await api.put(`/orders/${id}/verify-delivery-otp`, { otp });
      await fetchOrder(); setOtp('');
    } catch (err) { setOtpError(err.response?.data?.message || 'Invalid OTP'); } finally { setOtpLoading(false); }
  };

  const handleReviewSubmit = async () => {
    if (comment.trim().length < 3) return alert('Please write a review (min 3 chars)');
    if (reviewMedia.length > 3) return alert('Max 3 files allowed');
    
    setActionLoading(true);
    try {
      const formData = new FormData();
      formData.append('productId', showReviewModal.product);
      formData.append('orderId', order._id);
      formData.append('rating', rating);
      formData.append('comment', comment);
      
      reviewMedia.forEach(file => formData.append('media', file));

      await api.post('/reviews', formData, { headers: { 'Content-Type': 'multipart/form-data' } });
      
      alert('Review submitted successfully!');
      setShowReviewModal(null);
      setComment('');
      setRating(5);
      setReviewMedia([]);
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to submit review');
    } finally {
      setActionLoading(false);
    }
  };

  if (loading) return <div className="flex justify-center py-32"><Loader2 className="h-10 w-10 animate-spin text-brand-600" /></div>;
  if (!order) return <div className="text-center py-24 text-red-600">Order not found.</div>;

  const isCancelled = order.orderStatus === 'Cancelled';
  const isDelivered = order.orderStatus === 'Delivered';
  const isShipped = order.orderStatus === 'Shipped';

  const allSteps = [
    { key: 'Pending', label: 'Order Placed', icon: Package, description: 'We received your order' },
    { key: 'Processing', label: 'Processing', icon: Clock, description: 'Preparing your items' },
    { key: 'Shipped', label: 'Shipped', icon: Truck, description: 'On the way to you' },
    { key: 'Delivered', label: 'Delivered', icon: CheckCircle2, description: 'Successfully delivered' },
  ];
  const currentStepIndex = allSteps.findIndex(s => s.key === order.orderStatus);

  return (
    <div className="mx-auto max-w-6xl px-4 py-6">
      <Link to="/my-orders" className="text-sm text-slate-500 hover:text-brand-600 flex items-center gap-1 mb-5"><ArrowLeft className="h-4 w-4" /> Back to Orders</Link>

      {/* HEADER */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between mb-6 gap-4">
        <div>
          <div className="flex items-center gap-3 flex-wrap">
            <h1 className="text-2xl font-bold text-slate-900">Order #{order._id.slice(-6).toUpperCase()}</h1>
            <span className={`px-3 py-1 rounded-full text-xs font-bold ${isDelivered ? 'bg-green-100 text-green-700' : isCancelled ? 'bg-red-100 text-red-700' : 'bg-amber-100 text-amber-700'}`}>{order.orderStatus}</span>
          </div>
          <p className="text-sm text-slate-500 mt-1">Placed on {new Date(order.createdAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' })}</p>
        </div>
        <div className="flex flex-wrap gap-2">
          
          {/* DOWNLOAD INVOICE BUTTON */}
          <button onClick={handleDownloadInvoice} className="btn-outline flex items-center gap-2 text-sm py-2">
            <Download className="h-4 w-4" /> Invoice
          </button>

          {order.canChangeAddress && !isCancelled && <button onClick={() => setShowAddressModal(true)} className="btn-outline flex items-center gap-2 text-sm py-2"><Edit className="h-4 w-4" /> Change Address</button>}
          {order.canCancel && <button onClick={() => setShowCancelModal(true)} className="text-sm py-2 px-4 rounded-lg bg-red-50 text-red-600 hover:bg-red-100 font-semibold flex items-center gap-2"><XCircle className="h-4 w-4" /> Cancel Order</button>}
          {order.canReturnOrReplace && !order.returnRequest?.status && <button onClick={() => setShowReturnModal(true)} className="btn-outline flex items-center gap-2 text-sm py-2"><RotateCcw className="h-4 w-4" /> Return / Replace</button>}
        </div>
      </div>

      {/* OTP BOX */}
      {isShipped && !order.deliveryOtpVerifiedAt && (
        <div className="bg-gradient-to-r from-amber-50 to-orange-50 border-2 border-amber-300 rounded-xl p-6 mb-6">
          <div className="flex items-start gap-4">
            <div className="bg-amber-500 p-3 rounded-full flex-shrink-0"><KeyRound className="h-6 w-6 text-white" /></div>
            <div className="flex-1">
              <h2 className="font-bold text-slate-900 text-lg">Delivery OTP Verification</h2>
              <p className="text-sm text-slate-700 mt-1">Enter the 6-digit OTP sent to your phone to confirm receipt.</p>
              <div className="mt-4 flex flex-col sm:flex-row gap-3 items-start sm:items-center">
                <input type="text" inputMode="numeric" maxLength={6} placeholder="Enter 6-digit OTP" value={otp} onChange={(e) => { setOtp(e.target.value.replace(/\D/g, '').slice(0, 6)); setOtpError(''); }} className="input text-center text-xl font-bold tracking-widest w-48" />
                <button onClick={handleVerifyOtp} disabled={otpLoading || otp.length !== 6} className="btn-primary py-2.5 px-6">{otpLoading ? <Loader2 className="h-4 w-4 animate-spin" /> : 'Confirm Delivery'}</button>
              </div>
              {otpError && <p className="text-red-600 text-sm mt-2 flex items-center gap-1"><AlertTriangle className="h-4 w-4"/>{otpError}</p>}
            </div>
          </div>
        </div>
      )}

      {/* RETURN TIMELINE */}
      {order.returnRequest?.status && (
        <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6 mb-6">
          <div className="flex items-center justify-between border-b pb-3 mb-4">
            <h2 className="font-bold text-slate-900 flex items-center gap-2"><RotateCcw className="h-5 w-5 text-brand-600" /> {order.returnRequest.requestType === 'return' ? 'Return' : 'Replacement'} Request</h2>
            <span className={`px-3 py-1 rounded-full text-xs font-bold ${order.returnRequest.status === 'approved' ? 'bg-green-100 text-green-700' : order.returnRequest.status === 'rejected' ? 'bg-red-100 text-red-700' : 'bg-blue-100 text-blue-700'}`}>{order.returnRequest.status.toUpperCase()}</span>
          </div>
          <div className="mb-5 bg-slate-50 p-3 rounded-lg border border-slate-100">
            <p className="text-sm text-slate-800"><span className="font-semibold text-slate-900">Reason:</span> {order.returnRequest.reason}</p>
            {order.returnRequest.note && <p className="text-sm text-slate-600 mt-1"><span className="font-semibold">Details:</span> "{order.returnRequest.note}"</p>}
          </div>
          <div className="relative border-l-2 border-slate-200 ml-3 space-y-6 pb-2">
            <div className="relative pl-6"><div className="absolute -left-[9px] top-1 h-4 w-4 rounded-full bg-blue-500 border-2 border-white"></div><p className="font-bold text-slate-900 text-sm">Request Submitted</p><p className="text-xs text-slate-500 mt-0.5">{formatDate(order.returnRequest.requestedAt)}</p></div>
            <div className="relative pl-6"><div className={`absolute -left-[9px] top-1 h-4 w-4 rounded-full border-2 border-white ${order.returnRequest.status === 'pending' ? 'bg-amber-500 animate-pulse' : 'bg-slate-400'}`}></div><p className="font-bold text-slate-900 text-sm">Admin Review</p><p className="text-xs text-slate-500 mt-0.5">{order.returnRequest.status === 'pending' ? 'Our team is reviewing your request...' : `Reviewed on ${formatDate(order.returnRequest.reviewedAt)}`}</p></div>
            {order.returnRequest.status !== 'pending' && (
              <div className="relative pl-6"><div className={`absolute -left-[9px] top-1 h-4 w-4 rounded-full border-2 border-white ${order.returnRequest.status === 'approved' ? 'bg-green-500' : 'bg-red-500'}`}></div><p className="font-bold text-slate-900 text-sm">{order.returnRequest.status === 'approved' ? 'Approved' : 'Rejected'}</p>{order.returnRequest.adminNote && <div className={`mt-2 text-sm p-3 rounded-lg border ${order.returnRequest.status === 'approved' ? 'bg-green-50 text-green-800 border-green-100' : 'bg-red-50 text-red-800 border-red-100'}`}><span className="font-semibold">Admin Note:</span> {order.returnRequest.adminNote}</div>}</div>
            )}
          </div>
          {order.returnRequest.evidenceImages?.length > 0 && (
            <div className="mt-6 pt-4 border-t"><p className="text-sm font-bold text-slate-800 mb-2 flex items-center gap-2"><ImageIcon className="h-4 w-4" /> Your Uploaded Photos</p><div className="flex gap-3 overflow-x-auto pb-2">{order.returnRequest.evidenceImages.map((img, i) => <a key={i} href={img} target="_blank" rel="noopener noreferrer" className="h-20 w-20 rounded-lg border overflow-hidden flex-shrink-0 hover:opacity-80 transition"><img src={img} className="h-full w-full object-cover" alt="Evidence" /></a>)}</div></div>
          )}
        </div>
      )}

      {/* MAIN TIMELINE */}
      <div className="card p-6 mb-6">
        <h2 className="font-bold text-slate-900 mb-6">Order Timeline</h2>
        {isCancelled ? (
          <div className="flex items-start gap-4 bg-red-50 rounded-lg p-4"><XCircle className="h-8 w-8 text-red-500 flex-shrink-0" /><div><p className="font-bold text-red-900">Order Cancelled</p><p className="text-sm text-red-700 mt-1">{getHistoryEntry('Cancelled')?.note}</p></div></div>
        ) : (
          <div className="relative">
            {allSteps.map((step, index) => {
              const isCompleted = index <= currentStepIndex; const isCurrent = index === currentStepIndex; const historyEntry = getHistoryEntry(step.key); const Icon = step.icon;
              return (
                <div key={step.key} className="flex gap-4 relative pb-8 last:pb-0">
                  {index < allSteps.length - 1 && <div className={`absolute left-5 top-10 w-0.5 h-full ${isCompleted ? 'bg-brand-600' : 'bg-slate-200'}`} />}
                  <div className={`relative z-10 h-10 w-10 rounded-full flex items-center justify-center flex-shrink-0 border-2 ${isCompleted ? 'bg-brand-600 border-brand-600 text-white' : 'bg-white border-slate-300 text-slate-400'}`}><Icon className="h-5 w-5" /></div>
                  <div className="flex-1 pt-1"><p className={`font-bold flex items-center gap-2 ${isCompleted ? 'text-slate-900' : 'text-slate-400'}`}>{step.label} {isCurrent && <span className="text-xs font-bold bg-amber-100 text-amber-700 px-2 py-0.5 rounded-full">Current</span>}</p><p className={`text-sm ${isCompleted ? 'text-slate-600' : 'text-slate-400'}`}>{historyEntry?.note || step.description}</p>{historyEntry && <p className="text-xs text-slate-500 mt-1">{formatDate(historyEntry.timestamp)}</p>}</div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* ITEMS & ADDRESS */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-6">
          <div className="card p-6">
            <h2 className="font-bold text-slate-900 border-b pb-2 mb-4">Items ({order.orderItems.length})</h2>
            <div className="space-y-4">
              {order.orderItems.map((item) => (
                <div key={item._id} className="flex gap-4 items-center">
                  <img src={item.image} className="h-16 w-16 object-contain bg-slate-50 rounded border flex-shrink-0" alt={item.name} />
                  <div className="flex-1 min-w-0"><p className="font-semibold text-slate-800 text-sm line-clamp-2">{item.name}</p><p className="text-xs text-slate-500 mt-1">Qty: {item.quantity} × ₹{item.unitPrice.toLocaleString()}</p></div>
                  <div className="flex flex-col items-end">
                    <p className="font-bold text-slate-900">₹{item.totalPrice.toLocaleString()}</p>
                    {isDelivered && (
                      <button onClick={() => setShowReviewModal(item)} className="mt-2 text-xs font-bold text-brand-600 hover:text-brand-800 flex items-center gap-1 bg-brand-50 px-2 py-1 rounded"><Star className="h-3 w-3" /> Write Review</button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
          <div className="card p-6 bg-slate-50">
            <h2 className="font-bold text-slate-900 border-b pb-2 mb-4">Payment Breakdown</h2>
            <div className="space-y-2 text-sm">
              <div className="flex justify-between"><span className="text-slate-600">Items Total</span><span>₹{order.itemsPrice.toLocaleString()}</span></div>
              {order.discountAmount > 0 && <div className="flex justify-between text-green-600"><span>Discount ({order.couponCode})</span><span>- ₹{order.discountAmount.toLocaleString()}</span></div>}
              <div className="flex justify-between"><span className="text-slate-600">Delivery</span><span>{order.deliveryCharge === 0 ? 'Free' : `₹${order.deliveryCharge}`}</span></div>
              <div className="flex justify-between font-bold text-base pt-2 border-t mt-2"><span>Total</span><span className="text-brand-700">₹{order.totalPrice.toLocaleString()}</span></div>
            </div>
          </div>
        </div>
        <div className="space-y-6">
          <div className="card p-6">
            <div className="flex items-center justify-between border-b pb-2 mb-4">
              <h2 className="font-bold text-slate-900 flex items-center gap-2"><MapPin className="h-4 w-4 text-brand-600" /> Shipping Address</h2>
              {order.canChangeAddress && <button onClick={() => setShowAddressModal(true)} className="text-xs font-bold text-brand-600 hover:underline">Change</button>}
            </div>
            <p className="font-medium text-slate-800 text-sm">{order.shippingAddress.fullName}</p>
            <p className="text-xs text-slate-600 mt-1">{order.shippingAddress.phone}</p>
            <p className="text-sm text-slate-600 mt-2 leading-relaxed">{order.shippingAddress.line1}<br/>{order.shippingAddress.line2 && <>{order.shippingAddress.line2}<br/></>}{order.shippingAddress.city}, {order.shippingAddress.state} - {order.shippingAddress.pincode}</p>
          </div>
        </div>
      </div>

      {/* ===== MODALS ===== */}
      {/* CANCEL MODAL */}
      {showCancelModal && (
        <Modal onClose={() => setShowCancelModal(false)} title="Cancel Order">
          <div className="bg-red-50 border border-red-200 rounded-lg p-3 mb-4 flex items-start gap-2"><AlertTriangle className="h-5 w-5 text-red-600 flex-shrink-0 mt-0.5" /><p className="text-sm text-red-800">This action cannot be undone.</p></div>
          <label className="label">Why are you cancelling? *</label>
          <div className="space-y-2 mb-4">
            {CANCEL_REASONS.map(r => (
              <label key={r} className={`flex items-center gap-3 p-3 rounded-lg border cursor-pointer transition ${cancelReason === r ? 'border-brand-500 bg-brand-50' : 'border-slate-200 hover:bg-slate-50'}`}><input type="radio" name="cancelReason" value={r} checked={cancelReason === r} onChange={e => setCancelReason(e.target.value)} /><span className="text-sm text-slate-800">{r}</span></label>
            ))}
          </div>
          <label className="label">Details {cancelReason === 'Other' ? '*' : '(optional)'}</label>
          <textarea value={cancelNote} onChange={e => setCancelNote(e.target.value)} rows={3} className="input" placeholder="Tell us more..."/>
          <div className="flex justify-end gap-2 mt-6"><button onClick={() => setShowCancelModal(false)} className="btn-outline">Keep Order</button><button onClick={handleCancel} disabled={actionLoading} className="btn-primary bg-red-600 hover:bg-red-700">{actionLoading ? <Loader2 className="h-4 w-4 animate-spin" /> : 'Confirm Cancel'}</button></div>
        </Modal>
      )}

      {/* RETURN MODAL */}
      {showReturnModal && (
        <Modal onClose={() => setShowReturnModal(false)} title="Return or Replace">
          <div className="bg-blue-50 border border-blue-200 rounded-lg p-3 mb-4"><p className="text-sm text-blue-800">Photos are required for verification.</p></div>
          <label className="label">What would you like?</label>
          <div className="grid grid-cols-2 gap-2 mb-4">
            <button type="button" onClick={() => setReturnType('return')} className={`p-3 rounded-lg border-2 text-sm font-semibold transition ${returnType === 'return' ? 'border-brand-500 bg-brand-50 text-brand-700' : 'border-slate-200'}`}><RotateCcw className="h-4 w-4 mx-auto mb-1" /> Return & Refund</button>
            <button type="button" onClick={() => setReturnType('replace')} className={`p-3 rounded-lg border-2 text-sm font-semibold transition ${returnType === 'replace' ? 'border-brand-500 bg-brand-50 text-brand-700' : 'border-slate-200'}`}><ShoppingBag className="h-4 w-4 mx-auto mb-1" /> Replacement</button>
          </div>
          <label className="label">Reason *</label>
          <div className="space-y-2 mb-4 max-h-40 overflow-y-auto pr-1">
            {RETURN_REASONS.map(r => (
              <label key={r} className={`flex items-center gap-3 p-3 rounded-lg border cursor-pointer transition ${returnReason === r ? 'border-brand-500 bg-brand-50' : 'border-slate-200 hover:bg-slate-50'}`}><input type="radio" name="returnReason" value={r} checked={returnReason === r} onChange={e => setReturnReason(e.target.value)} /><span className="text-sm text-slate-800">{r}</span></label>
            ))}
          </div>
          <label className="label">Upload Photos (Max 3) *</label>
          <div className="border-2 border-dashed border-slate-300 rounded-xl p-4 text-center hover:bg-slate-50 transition relative mb-4">
            <input type="file" multiple accept="image/*" onChange={(e) => { const files = Array.from(e.target.files); if (returnImages.length + files.length > 3) return alert('Max 3 images'); setReturnImages(prev => [...prev, ...files]); }} className="absolute inset-0 w-full h-full opacity-0 cursor-pointer" />
            <ImageIcon className="h-6 w-6 text-brand-500 mx-auto mb-1" /><p className="text-sm font-semibold text-slate-800">Click to upload photos</p>
          </div>
          {returnImages.length > 0 && (
            <div className="flex gap-2 overflow-x-auto mb-4">
              {returnImages.map((img, i) => (
                <div key={i} className="relative h-16 w-16 rounded border overflow-hidden flex-shrink-0"><img src={URL.createObjectURL(img)} className="h-full w-full object-cover" /><button onClick={() => setReturnImages(prev => prev.filter((_, idx) => idx !== i))} className="absolute top-0 right-0 bg-red-500 text-white rounded-bl p-0.5"><X className="h-3 w-3" /></button></div>
              ))}
            </div>
          )}
          <label className="label">Details {returnReason === 'Other' ? '*' : '(optional)'}</label>
          <textarea value={returnNote} onChange={e => setReturnNote(e.target.value)} rows={2} className="input mb-4" placeholder="Describe issue..."/>
          <div className="flex justify-end gap-2 mt-2"><button onClick={() => setShowReturnModal(false)} className="btn-outline">Cancel</button><button onClick={handleReturn} disabled={actionLoading} className="btn-primary">{actionLoading ? <Loader2 className="h-4 w-4 animate-spin" /> : 'Submit Request'}</button></div>
        </Modal>
      )}

      {/* ADDRESS MODAL */}
      {showAddressModal && newAddress && (
        <Modal onClose={() => setShowAddressModal(false)} title="Change Delivery Address">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div><label className="label">Full Name</label><input value={newAddress.fullName} onChange={e => setNewAddress({...newAddress, fullName: e.target.value})} className="input"/></div>
            <div><label className="label">Phone</label><input value={newAddress.phone} onChange={e => setNewAddress({...newAddress, phone: e.target.value})} className="input"/></div>
            <div className="sm:col-span-2"><label className="label">Line 1</label><input value={newAddress.line1} onChange={e => setNewAddress({...newAddress, line1: e.target.value})} className="input"/></div>
            <div className="sm:col-span-2"><label className="label">Line 2</label><input value={newAddress.line2 || ''} onChange={e => setNewAddress({...newAddress, line2: e.target.value})} className="input"/></div>
            <div><label className="label">City</label><input value={newAddress.city} onChange={e => setNewAddress({...newAddress, city: e.target.value})} className="input"/></div>
            <div><label className="label">State</label><input value={newAddress.state} onChange={e => setNewAddress({...newAddress, state: e.target.value})} className="input"/></div>
            <div><label className="label">Pincode</label><input value={newAddress.pincode} onChange={e => setNewAddress({...newAddress, pincode: e.target.value})} className="input"/></div>
          </div>
          <div className="flex justify-end gap-2 mt-6"><button onClick={() => setShowAddressModal(false)} className="btn-outline">Cancel</button><button onClick={handleAddressChange} disabled={actionLoading} className="btn-primary">{actionLoading ? <Loader2 className="h-4 w-4 animate-spin" /> : 'Save Address'}</button></div>
        </Modal>
      )}

      {/* ===== UPDATED REVIEW MODAL (With Media) ===== */}
      {showReviewModal && (
        <Modal onClose={() => setShowReviewModal(null)} title="Rate & Review Product">
          <div className="flex items-center gap-4 mb-6 bg-slate-50 p-3 rounded-lg">
            <img src={showReviewModal.image} className="h-16 w-16 object-contain bg-white rounded border" />
            <p className="font-semibold text-slate-800 text-sm">{showReviewModal.name}</p>
          </div>

          <label className="label">Rating</label>
          <div className="flex gap-2 mb-6">
            {[1, 2, 3, 4, 5].map((star) => (
              <button key={star} type="button" onClick={() => setRating(star)} className="p-1 transition hover:scale-110">
                <Star className={`h-8 w-8 ${rating >= star ? 'fill-amber-400 text-amber-400' : 'text-slate-300'}`} />
              </button>
            ))}
          </div>

          <label className="label">Your Review *</label>
          <textarea
            value={comment}
            onChange={(e) => setComment(e.target.value)}
            rows={4}
            className="input mb-4"
            placeholder="What did you like or dislike about this product?"
          />

          {/* MEDIA UPLOAD SECTION */}
          <label className="label">Add Photos or Videos (Max 3)</label>
          <div className="border-2 border-dashed border-slate-300 rounded-xl p-4 text-center hover:bg-slate-50 transition relative mb-4">
            <input 
              type="file" 
              multiple 
              accept="image/*,video/mp4,video/webm" 
              onChange={(e) => {
                const files = Array.from(e.target.files);
                if (reviewMedia.length + files.length > 3) return alert('Maximum 3 files allowed');
                setReviewMedia(prev => [...prev, ...files]);
              }} 
              className="absolute inset-0 w-full h-full opacity-0 cursor-pointer" 
            />
            <div className="flex flex-col items-center gap-1">
              <div className="flex gap-2">
                <ImageIcon className="h-6 w-6 text-brand-500" />
                <Video className="h-6 w-6 text-brand-500" />
              </div>
              <p className="text-sm font-semibold text-slate-800">Click to upload images or videos</p>
            </div>
          </div>

          {reviewMedia.length > 0 && (
            <div className="flex gap-2 overflow-x-auto mb-4">
              {reviewMedia.map((file, i) => (
                <div key={i} className="relative h-20 w-20 rounded-lg border overflow-hidden flex-shrink-0 bg-slate-100">
                  {file.type.startsWith('video/') ? (
                    <video src={URL.createObjectURL(file)} className="h-full w-full object-cover" />
                  ) : (
                    <img src={URL.createObjectURL(file)} className="h-full w-full object-cover" />
                  )}
                  <button 
                    onClick={() => setReviewMedia(prev => prev.filter((_, idx) => idx !== i))} 
                    className="absolute top-1 right-1 bg-red-500 text-white rounded-full p-1 shadow-sm hover:bg-red-600"
                  >
                    <X className="h-3 w-3" />
                  </button>
                </div>
              ))}
            </div>
          )}

          <div className="flex justify-end gap-2 mt-6">
            <button onClick={() => setShowReviewModal(null)} className="btn-outline">Cancel</button>
            <button onClick={handleReviewSubmit} disabled={actionLoading} className="btn-primary">
              {actionLoading ? <Loader2 className="h-4 w-4 animate-spin" /> : 'Submit Review'}
            </button>
          </div>
        </Modal>
      )}
    </div>
  );
};

const Modal = ({ children, onClose, title }) => (
  <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm" onClick={onClose}>
    <div className="bg-white rounded-2xl shadow-xl max-w-lg w-full max-h-[90vh] overflow-y-auto" onClick={e => e.stopPropagation()}>
      <div className="sticky top-0 bg-white flex items-center justify-between p-5 border-b z-10"><h2 className="text-lg font-bold text-slate-900">{title}</h2><button onClick={onClose} className="p-1 rounded-lg hover:bg-slate-100"><X className="h-5 w-5" /></button></div>
      <div className="p-5">{children}</div>
    </div>
  </div>
);

export default OrderDetails;