import { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import api from '../api/axios.js';
import {
  Lock, CheckCircle2, Eye, EyeOff, ShieldCheck, KeyRound,
  Loader2, ArrowRight, Sparkles, AlertTriangle, ArrowLeft, Clock
} from 'lucide-react';

const schema = z.object({
  password: z
    .string()
    .min(8, 'Password must be at least 8 characters')
    .regex(/[A-Z]/, 'Must include an uppercase letter')
    .regex(/[a-z]/, 'Must include a lowercase letter')
    .regex(/[0-9]/, 'Must include a number'),
  confirm: z.string(),
}).refine(d => d.password === d.confirm, {
  path: ['confirm'],
  message: 'Passwords do not match',
});

const ResetPassword = () => {
  const { token } = useParams();
  const navigate = useNavigate();
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [countdown, setCountdown] = useState(5);

  const { register, handleSubmit, watch, formState: { errors, isSubmitting } } = useForm({
    resolver: zodResolver(schema),
  });

  const password = watch('password', '');

  // Password strength logic
  const getPasswordStrength = () => {
    if (!password) return { level: 0, label: '', color: '', textColor: '' };
    let score = 0;
    if (password.length >= 8) score++;
    if (/[A-Z]/.test(password)) score++;
    if (/[a-z]/.test(password)) score++;
    if (/[0-9]/.test(password)) score++;
    if (/[^A-Za-z0-9]/.test(password)) score++;

    if (score <= 2) return { level: 1, label: 'Weak', color: 'bg-red-500', textColor: 'text-red-600' };
    if (score === 3) return { level: 2, label: 'Medium', color: 'bg-amber-500', textColor: 'text-amber-600' };
    if (score === 4) return { level: 3, label: 'Good', color: 'bg-blue-500', textColor: 'text-blue-600' };
    return { level: 4, label: 'Strong', color: 'bg-green-500', textColor: 'text-green-600' };
  };

  const strength = getPasswordStrength();

  // Redirect countdown on success
  useEffect(() => {
    if (!success) return;
    const timer = setInterval(() => {
      setCountdown(prev => {
        if (prev <= 1) {
          clearInterval(timer);
          navigate('/login');
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(timer);
  }, [success, navigate]);

  const onSubmit = async (values) => {
    setError('');
    try {
      await api.put(`/auth/reset-password/${token}`, { password: values.password });
      setSuccess(true);
    } catch (err) {
      setError(err.response?.data?.message || 'Invalid or expired reset token. Please request a new link.');
    }
  };

  // ============ SUCCESS STATE ============
  if (success) {
    return (
      <div className="min-h-[calc(100vh-70px)] bg-slate-50 flex items-center justify-center px-4 py-12 relative overflow-hidden">
        {/* Decorative blobs */}
        <div className="absolute top-20 left-10 w-72 h-72 bg-green-200/40 rounded-full blur-3xl"></div>
        <div className="absolute bottom-20 right-10 w-96 h-96 bg-brand-200/30 rounded-full blur-3xl"></div>

        <div className="relative bg-white rounded-3xl shadow-xl border border-slate-100 p-8 sm:p-10 max-w-md w-full text-center animate-fade-in-up">
          {/* Animated check */}
          <div className="inline-flex items-center justify-center mb-6 relative">
            <div className="absolute inset-0 bg-green-400 rounded-full blur-2xl opacity-40 animate-pulse"></div>
            <div className="relative h-20 w-20 rounded-full bg-gradient-to-br from-green-400 to-green-600 flex items-center justify-center shadow-xl animate-bounce-in">
              <CheckCircle2 className="h-10 w-10 text-white" />
            </div>
          </div>

          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 mb-2">
            Password Reset Successful! 🎉
          </h1>
          <p className="text-sm text-slate-500 mb-6 leading-relaxed">
            Your new password has been set successfully. You can now log in with your new credentials.
          </p>

          {/* Countdown */}
          <div className="bg-blue-50 border border-blue-100 rounded-xl p-4 mb-6 flex items-center justify-center gap-2">
            <Clock className="h-4 w-4 text-blue-600" />
            <p className="text-sm text-blue-700">
              Redirecting to login in <strong>{countdown}s</strong>...
            </p>
          </div>

          <Link
            to="/login"
            className="btn-primary w-full py-3 flex items-center justify-center gap-2"
          >
            Go to Login <ArrowRight className="h-4 w-4" />
          </Link>

          <div className="mt-6 pt-6 border-t border-slate-100 flex items-center justify-center gap-2 text-xs text-slate-500">
            <ShieldCheck className="h-4 w-4 text-green-600" />
            Your account is now secured
          </div>
        </div>
      </div>
    );
  }

  // ============ FORM STATE ============
  return (
    <div className="min-h-[calc(100vh-70px)] bg-slate-50 flex items-center justify-center px-4 py-12 relative overflow-hidden">
      
      {/* Decorative blobs */}
      <div className="absolute top-20 left-10 w-72 h-72 bg-brand-200/40 rounded-full blur-3xl"></div>
      <div className="absolute bottom-20 right-10 w-96 h-96 bg-amber-200/30 rounded-full blur-3xl"></div>
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[500px] h-[500px] bg-purple-200/10 rounded-full blur-3xl"></div>

      <div className="relative w-full max-w-md">
        
        {/* Card */}
        <div className="bg-white rounded-3xl shadow-xl border border-slate-100 p-8 sm:p-10">
          
          {/* Back link */}
          <Link 
            to="/login" 
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-slate-500 hover:text-brand-600 mb-6 transition-colors"
          >
            <ArrowLeft className="h-4 w-4" /> Back to Login
          </Link>

          {/* Header */}
          <div className="mb-6">
            <div className="inline-flex items-center gap-2 bg-brand-50 text-brand-700 text-xs font-bold px-2.5 py-1 rounded-full mb-3">
              <Sparkles className="h-3 w-3" /> Almost there!
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
              Create New Password
            </h1>
            <p className="text-sm text-slate-500 mt-1.5 leading-relaxed">
              Set a strong password to secure your account. Make sure it's at least 8 characters with mixed case and numbers.
            </p>
          </div>

          {/* Error banner */}
          {error && (
            <div className="bg-red-50 border border-red-100 text-red-700 p-3.5 rounded-xl mb-5 text-sm flex items-start gap-2 animate-fade-in-up">
              <AlertTriangle className="h-4 w-4 flex-shrink-0 mt-0.5" />
              <span>{error}</span>
            </div>
          )}

          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            
            {/* New Password */}
            <div>
              <label className="label text-slate-700">New Password</label>
              <div className="relative">
                <Lock className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400 pointer-events-none" />
                <input
                  type={showPassword ? 'text' : 'password'}
                  {...register('password')}
                  className={`input pl-10 pr-10 ${errors.password ? 'border-red-300 focus:border-red-500 focus:ring-red-100' : ''}`}
                  placeholder="Enter new password"
                  autoComplete="new-password"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 p-1 text-slate-400 hover:text-slate-700 transition"
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                >
                  {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>

              {/* Password Strength Meter */}
              {password && (
                <div className="mt-2">
                  <div className="flex gap-1 h-1.5">
                    {[1, 2, 3, 4].map(level => (
                      <div
                        key={level}
                        className={`flex-1 rounded-full transition-all ${
                          strength.level >= level ? strength.color : 'bg-slate-200'
                        }`}
                      />
                    ))}
                  </div>
                  <p className={`text-xs font-semibold mt-1 ${strength.textColor}`}>
                    Strength: {strength.label}
                  </p>
                </div>
              )}

              {errors.password && (
                <p className="error-text mt-1.5 flex items-center gap-1">⚠️ {errors.password.message}</p>
              )}
            </div>

            {/* Confirm Password */}
            <div>
              <label className="label text-slate-700">Confirm New Password</label>
              <div className="relative">
                <KeyRound className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400 pointer-events-none" />
                <input
                  type={showConfirm ? 'text' : 'password'}
                  {...register('confirm')}
                  className={`input pl-10 pr-10 ${errors.confirm ? 'border-red-300 focus:border-red-500 focus:ring-red-100' : ''}`}
                  placeholder="Re-enter new password"
                  autoComplete="new-password"
                />
                <button
                  type="button"
                  onClick={() => setShowConfirm(!showConfirm)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 p-1 text-slate-400 hover:text-slate-700 transition"
                  aria-label={showConfirm ? 'Hide password' : 'Show password'}
                >
                  {showConfirm ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
              {errors.confirm && (
                <p className="error-text mt-1.5 flex items-center gap-1">⚠️ {errors.confirm.message}</p>
              )}
            </div>

            {/* Password Requirements Checklist */}
            <div className="bg-slate-50 rounded-xl p-3 border border-slate-100">
              <p className="text-xs font-semibold text-slate-700 mb-2">Password must contain:</p>
              <ul className="space-y-1 text-xs text-slate-600">
                {[
                  { check: password.length >= 8, text: 'At least 8 characters' },
                  { check: /[A-Z]/.test(password), text: 'One uppercase letter' },
                  { check: /[a-z]/.test(password), text: 'One lowercase letter' },
                  { check: /[0-9]/.test(password), text: 'One number' },
                ].map((req, i) => (
                  <li key={i} className="flex items-center gap-1.5">
                    <CheckCircle2 className={`h-3 w-3 flex-shrink-0 ${
                      req.check ? 'text-green-500' : 'text-slate-300'
                    }`} />
                    <span className={req.check ? 'text-green-700' : 'text-slate-500'}>
                      {req.text}
                    </span>
                  </li>
                ))}
              </ul>
            </div>

            {/* Submit Button */}
            <button
              type="submit"
              disabled={isSubmitting}
              className="btn-primary w-full py-3.5 text-base flex items-center justify-center gap-2 mt-2"
            >
              {isSubmitting ? (
                <><Loader2 className="h-5 w-5 animate-spin" /> Resetting Password...</>
              ) : (
                <><Lock className="h-5 w-5" /> Reset Password</>
              )}
            </button>
          </form>

          {/* Trust Badges */}
          <div className="mt-6 pt-5 border-t border-slate-100">
            <div className="flex items-center justify-center gap-4">
              <div className="flex items-center gap-1.5 text-xs text-slate-500">
                <ShieldCheck className="h-3.5 w-3.5 text-green-600" />
                <span className="font-semibold">Encrypted</span>
              </div>
              <div className="w-px h-3 bg-slate-200"></div>
              <div className="flex items-center gap-1.5 text-xs text-slate-500">
                <Lock className="h-3.5 w-3.5 text-brand-600" />
                <span className="font-semibold">One-time link</span>
              </div>
            </div>
          </div>
        </div>

        {/* Footer note */}
        <p className="text-center text-xs text-slate-500 mt-4 leading-relaxed px-4">
          🔒 This reset link expires in 10 minutes for security reasons.
        </p>
      </div>
    </div>
  );
};

export default ResetPassword;