import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import api from '../api/axios.js';
import { ArrowLeft, Mail, CheckCircle2, Loader2, Send } from 'lucide-react';

const schema = z.object({
  email: z.string().email('Please enter a valid email address'),
});

const ForgotPassword = () => {
  const [isSuccess, setIsSuccess] = useState(false);
  const [serverError, setServerError] = useState('');
  const [devLink, setDevLink] = useState(''); // To store the link if in dev mode

  const { register, handleSubmit, formState: { errors, isSubmitting }, getValues } = useForm({ 
    resolver: zodResolver(schema) 
  });

  const onSubmit = async (values) => {
    setServerError('');
    setDevLink('');
    
    try {
      const { data } = await api.post('/auth/forgot-password', values);
      setIsSuccess(true);
      
      // Check if backend returned a dev link (we can add this logic to backend later, for now we handle the message)
      if (data.message && data.message.includes('http')) {
        // If backend directly sends a link in the message (dev mode)
        setDevLink(data.message);
      }
    } catch (err) {
      setServerError(err.response?.data?.message || 'Something went wrong. Please try again.');
    }
  };

  const handleTryAnother = () => {
    setIsSuccess(false);
    setDevLink('');
    setServerError('');
  };

  return (
    <div className="min-h-[calc(100vh-200px)] bg-slate-50 flex items-center justify-center px-4 py-12">
      
      <div className="relative w-full max-w-md">
        
        {/* Decorative background blobs */}
        <div className="absolute -top-10 -right-10 w-40 h-40 bg-brand-200 rounded-full blur-3xl opacity-50"></div>
        <div className="absolute -bottom-10 -left-10 w-40 h-40 bg-brand-300 rounded-full blur-3xl opacity-30"></div>

        <div className="relative bg-white rounded-3xl shadow-xl border border-slate-100 p-8 sm:p-10 overflow-hidden">
          
          {/* Back Button */}
          <Link 
            to="/login" 
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-slate-500 hover:text-brand-600 mb-6 transition-colors"
          >
            <ArrowLeft className="h-4 w-4" /> Back to Login
          </Link>

          {!isSuccess ? (
            /* ============ FORM STATE ============ */
            <>
              <div className="mb-6">
                <div className="inline-flex items-center justify-center h-14 w-14 rounded-2xl bg-gradient-to-br from-brand-500 to-brand-700 text-white shadow-lg shadow-brand-500/30 mb-4">
                  <Mail className="h-7 w-7" />
                </div>
                <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
                  Forgot Password?
                </h1>
                <p className="text-sm text-slate-500 mt-2 leading-relaxed">
                  No worries! Enter your registered email address below and we'll send you a secure link to reset your password.
                </p>
              </div>

              {serverError && (
                <div className="bg-red-50 border border-red-100 text-red-700 p-3.5 rounded-xl mb-6 text-sm flex items-start gap-2">
                  <span className="font-bold">Error:</span> {serverError}
                </div>
              )}

              <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
                <div>
                  <label className="label text-slate-700">Email Address</label>
                  <div className="relative">
                    <Mail className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                    <input 
                      type="email" 
                      {...register('email')} 
                      className={`input pl-10 ${errors.email ? 'border-red-300 focus:ring-red-100 focus:border-red-500' : ''}`} 
                      placeholder="you@example.com" 
                      autoComplete="email"
                    />
                  </div>
                  {errors.email && <p className="error-text mt-1.5 flex items-center gap-1">⚠️ {errors.email.message}</p>}
                </div>

                <button 
                  type="submit" 
                  disabled={isSubmitting} 
                  className="btn-primary w-full py-3 text-base flex items-center justify-center gap-2"
                >
                  {isSubmitting ? (
                    <><Loader2 className="h-5 w-5 animate-spin" /> Sending Link...</>
                  ) : (
                    <><Send className="h-5 w-5" /> Send Reset Link</>
                  )}
                </button>
              </form>
            </>
          ) : (
            /* ============ SUCCESS STATE ============ */
            <div className="text-center py-4 animate-fade-in-up">
              <div className="inline-flex items-center justify-center h-20 w-20 rounded-full bg-green-50 mb-6 ring-8 ring-green-50/50">
                <CheckCircle2 className="h-10 w-10 text-green-500" />
              </div>
              
              <h1 className="text-2xl font-extrabold text-slate-900 mb-2">Check Your Email</h1>
              <p className="text-sm text-slate-500 mb-6 leading-relaxed">
                We've sent a password reset link to <br/>
                <strong className="text-slate-800">{getValues('email')}</strong>
              </p>

              {/* Show Dev Link if backend sent one (Helpful during testing) */}
              {devLink && (
                <div className="bg-amber-50 border border-amber-200 text-amber-800 p-3.5 rounded-xl text-xs text-left mb-6 break-all">
                  <p className="font-bold mb-1">Dev Mode Link:</p>
                  <a href={devLink} className="underline text-brand-600 hover:text-brand-800">{devLink}</a>
                </div>
              )}

              <div className="space-y-3">
                <a 
                  href="https://mail.google.com" 
                  target="_blank" 
                  rel="noopener noreferrer" 
                  className="btn-primary w-full py-3 flex items-center justify-center gap-2"
                >
                  Open Gmail
                </a>
                
                <button 
                  onClick={handleTryAnother}
                  className="btn-outline w-full py-3 flex items-center justify-center gap-2"
                >
                  Didn't receive? Try another email
                </button>
              </div>

              <p className="text-xs text-slate-400 mt-6">
                Tip: Check your spam folder if you don't see the email within a few minutes.
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default ForgotPassword;