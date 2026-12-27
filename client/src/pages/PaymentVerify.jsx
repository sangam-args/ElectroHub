import { useEffect, useState } from 'react';
import { useSearchParams, useNavigate, Link } from 'react-router-dom';
import { Loader2, CheckCircle2, XCircle } from 'lucide-react';
import api from '../api/axios.js';

const PaymentVerify = () => {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const [status, setStatus] = useState('verifying'); // verifying, success, failed

  useEffect(() => {
    const verify = async () => {
      // Extract params from URL (eSewa sends 'data', Khalti sends 'pidx')
      const params = Object.fromEntries(searchParams);
      
      try {
        const { data } = await api.get('/payments/verify', { params });
        
        setStatus('success');
        // Redirect to success page with order ID
        setTimeout(() => navigate(`/order-success/${params.orderId}`), 1500);
      } catch (err) {
        setStatus('failed');
      }
    };
    verify();
  }, [searchParams, navigate]);

  if (status === 'verifying') {
    return (
      <div className="flex flex-col items-center justify-center py-32 min-h-[60vh]">
        <Loader2 className="h-10 w-10 animate-spin text-brand-600" />
        <p className="mt-4 text-slate-600 font-medium">Verifying your payment...</p>
        <p className="text-xs text-slate-400 mt-1">Please do not close this window.</p>
      </div>
    );
  }

  return (
    <div className="flex flex-col items-center justify-center py-32 min-h-[60vh]">
      {status === 'success' ? (
        <>
          <CheckCircle2 className="h-20 w-20 text-green-500" />
          <h1 className="text-2xl font-bold mt-4">Payment Successful!</h1>
          <p className="text-slate-500 mt-2">Redirecting to your order...</p>
        </>
      ) : (
        <>
          <XCircle className="h-20 w-20 text-red-500" />
          <h1 className="text-2xl font-bold mt-4">Payment Failed</h1>
          <p className="text-slate-500 mt-2">Please try again or choose a different method.</p>
          <Link to="/checkout" className="btn-primary mt-6">Back to Checkout</Link>
        </>
      )}
    </div>
  );
};

export default PaymentVerify;