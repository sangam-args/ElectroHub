import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Link, useNavigate } from 'react-router-dom';
import { useState } from 'react';
import { useAuth } from '../context/AuthContext.jsx';
import {
  User, Mail, Phone, Lock, Eye, EyeOff, UserPlus, Loader2,
  ShieldCheck, Zap, Headphones, ArrowRight, Sparkles, CheckCircle2,
  Gift, TrendingUp
} from 'lucide-react';

const schema = z.object({
  name: z.string().min(2, 'Name is too short').max(60, 'Name too long'),
  email: z.string().email('Enter a valid email address'),
  phone: z
    .string()
    .regex(/^[6-9]\d{9}$/, 'Enter a valid 10-digit mobile number')
    .optional()
    .or(z.literal('')),
  password: z
    .string()
    .min(8, 'At least 8 characters')
    .regex(/[A-Z]/, 'Must include an uppercase letter')
    .regex(/[a-z]/, 'Must include a lowercase letter')
    .regex(/[0-9]/, 'Must include a number'),
  confirm: z.string(),
  agreeTerms: z.boolean().refine(v => v === true, 'You must agree to the terms'),
}).refine((d) => d.password === d.confirm, {
  path: ['confirm'],
  message: 'Passwords do not match',
});

const Register = () => {
  const { register: registerUser } = useAuth();
  const navigate = useNavigate();
  const [serverError, setServerError] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);

  const { register, handleSubmit, watch, formState: { errors, isSubmitting } } = useForm({
    resolver: zodResolver(schema),
    defaultValues: { agreeTerms: false },
  });

  const password = watch('password', '');

  // Password strength logic
  const getPasswordStrength = () => {
    if (!password) return { level: 0, label: '', color: '' };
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

  const onSubmit = async (values) => {
    setServerError('');
    try {
      const payload = { name: values.name, email: values.email, password: values.password };
      if (values.phone) payload.phone = values.phone;
      await registerUser(payload);
      navigate('/');
    } catch (e) {
      setServerError(e.response?.data?.message || 'Registration failed. Please try again.');
    }
  };

  return (
    <div className="min-h-[calc(100vh-70px)] bg-slate-50 flex">

      {/* ============ LEFT PANEL (Desktop Only) ============ */}
      <div className="hidden lg:flex lg:w-1/2 relative overflow-hidden bg-gradient-to-br from-brand-600 via-brand-700 to-brand-900">
        {/* Decorative Blobs */}
        <div className="absolute top-0 right-0 w-96 h-96 bg-white/5 rounded-full blur-3xl -mr-32 -mt-32"></div>
        <div className="absolute bottom-0 left-0 w-80 h-80 bg-amber-500/20 rounded-full blur-3xl -ml-24 -mb-24"></div>
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[500px] h-[500px] bg-brand-400/10 rounded-full blur-3xl"></div>

        <div className="relative z-10 flex flex-col justify-between p-12 w-full">
          {/* Logo */}
          <Link to="/" className="flex items-center gap-2.5 group w-fit">
            <div className="grid h-11 w-11 place-items-center rounded-xl bg-white text-brand-700 font-extrabold text-xl shadow-lg">
              E
            </div>
            <div className="flex flex-col">
              <span className="text-xl font-extrabold text-white tracking-tight leading-none">ElectroHub</span>
              <span className="text-[10px] font-semibold text-amber-300 tracking-wider uppercase mt-0.5">Premium Store</span>
            </div>
          </Link>

          {/* Main Content */}
          <div className="space-y-8">
            <div>
              <span className="inline-flex items-center gap-2 bg-amber-400/20 border border-amber-400/30 text-amber-200 text-xs font-bold px-3 py-1.5 rounded-full mb-5">
                <Gift className="h-3.5 w-3.5" /> Join 10,000+ Members
              </span>
              <h1 className="text-4xl xl:text-5xl font-extrabold text-white leading-tight tracking-tight mb-4">
                Start your <br />
                <span className="text-amber-300">shopping journey</span> today.
              </h1>
              <p className="text-brand-100 text-base leading-relaxed max-w-md">
                Create your free account and unlock exclusive benefits, wholesale pricing, and priority support.
              </p>
            </div>

            {/* Features */}
            <div className="space-y-4">
              {[
                { icon: Zap, text: 'Instant wholesale pricing on bulk orders' },
                { icon: ShieldCheck, text: '100% secure payments & buyer protection' },
                { icon: Headphones, text: '24/7 priority customer support' },
                { icon: TrendingUp, text: 'Track all orders in one place' },
              ].map((f, i) => (
                <div key={i} className="flex items-center gap-3 text-brand-50">
                  <div className="grid h-9 w-9 place-items-center rounded-lg bg-white/10 backdrop-blur-sm flex-shrink-0">
                    <f.icon className="h-4 w-4 text-amber-300" />
                  </div>
                  <p className="text-sm font-medium">{f.text}</p>
                </div>
              ))}
            </div>
          </div>

          {/* Footer */}
          <div className="flex items-center gap-2 text-brand-200 text-xs">
            <CheckCircle2 className="h-4 w-4 text-green-400" />
            Free account · No credit card required
          </div>
        </div>
      </div>

      {/* ============ RIGHT PANEL (Form) ============ */}
      <div className="flex-1 flex items-center justify-center px-4 sm:px-6 lg:px-8 py-8 sm:py-12">
        <div className="w-full max-w-md">

          {/* Mobile Logo */}
          <div className="lg:hidden flex items-center justify-center gap-2.5 mb-6">
            <div className="grid h-11 w-11 place-items-center rounded-xl bg-gradient-to-br from-brand-500 to-brand-700 text-white font-extrabold text-xl shadow-lg shadow-brand-500/30">
              E
            </div>
            <div className="flex flex-col">
              <span className="text-xl font-extrabold text-slate-900 tracking-tight leading-none">ElectroHub</span>
              <span className="text-[10px] font-semibold text-brand-600 tracking-wider uppercase mt-0.5">Premium Store</span>
            </div>
          </div>

          <div className="bg-white rounded-3xl shadow-xl border border-slate-100 p-6 sm:p-8">

            {/* Header */}
            <div className="mb-6">
              <div className="inline-flex items-center gap-2 bg-brand-50 text-brand-700 text-xs font-bold px-2.5 py-1 rounded-full mb-3">
                <Sparkles className="h-3 w-3" /> Sign Up Free
              </div>
              <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
                Create your account
              </h2>
              <p className="text-sm text-slate-500 mt-1.5">
                One account for retail and bulk purchases
              </p>
            </div>

            {/* Server Error */}
            {serverError && (
              <div className="bg-red-50 border border-red-100 text-red-700 p-3.5 rounded-xl mb-5 text-sm flex items-start gap-2 animate-fade-in-up">
                <span className="font-bold flex-shrink-0">Error:</span>
                <span>{serverError}</span>
              </div>
            )}

            <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>

              {/* Full Name */}
              <div>
                <label className="label text-slate-700">Full Name *</label>
                <div className="relative">
                  <User className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400 pointer-events-none" />
                  <input
                    className={`input pl-10 ${errors.name ? 'border-red-300 focus:border-red-500 focus:ring-red-100' : ''}`}
                    {...register('name')}
                    autoComplete="name"
                    placeholder="John Doe"
                  />
                </div>
                {errors.name && <p className="error-text mt-1.5 flex items-center gap-1">⚠️ {errors.name.message}</p>}
              </div>

              {/* Email */}
              <div>
                <label className="label text-slate-700">Email Address *</label>
                <div className="relative">
                  <Mail className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400 pointer-events-none" />
                  <input
                    className={`input pl-10 ${errors.email ? 'border-red-300 focus:border-red-500 focus:ring-red-100' : ''}`}
                    type="email"
                    {...register('email')}
                    autoComplete="email"
                    placeholder="you@example.com"
                  />
                </div>
                {errors.email && <p className="error-text mt-1.5 flex items-center gap-1">⚠️ {errors.email.message}</p>}
              </div>

              {/* Phone */}
              <div>
                <label className="label text-slate-700">
                  Phone Number <span className="text-xs font-normal text-slate-400">(optional)</span>
                </label>
                <div className="relative">
                  <Phone className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400 pointer-events-none" />
                  <input
                    className={`input pl-10 ${errors.phone ? 'border-red-300 focus:border-red-500 focus:ring-red-100' : ''}`}
                    {...register('phone')}
                    autoComplete="tel"
                    inputMode="numeric"
                    placeholder="10-digit mobile"
                    maxLength={10}
                  />
                </div>
                {errors.phone && <p className="error-text mt-1.5 flex items-center gap-1">⚠️ {errors.phone.message}</p>}
              </div>

              {/* Password */}
              <div>
                <label className="label text-slate-700">Password *</label>
                <div className="relative">
                  <Lock className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400 pointer-events-none" />
                  <input
                    className={`input pl-10 pr-10 ${errors.password ? 'border-red-300 focus:border-red-500 focus:ring-red-100' : ''}`}
                    type={showPassword ? 'text' : 'password'}
                    {...register('password')}
                    autoComplete="new-password"
                    placeholder="Create a strong password"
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

                {errors.password && <p className="error-text mt-1.5 flex items-center gap-1">⚠️ {errors.password.message}</p>}
              </div>

              {/* Confirm Password */}
              <div>
                <label className="label text-slate-700">Confirm Password *</label>
                <div className="relative">
                  <Lock className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400 pointer-events-none" />
                  <input
                    className={`input pl-10 pr-10 ${errors.confirm ? 'border-red-300 focus:border-red-500 focus:ring-red-100' : ''}`}
                    type={showConfirm ? 'text' : 'password'}
                    {...register('confirm')}
                    autoComplete="new-password"
                    placeholder="Re-enter your password"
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
                {errors.confirm && <p className="error-text mt-1.5 flex items-center gap-1">⚠️ {errors.confirm.message}</p>}
              </div>

              {/* Terms Checkbox */}
              <div>
                <label className="flex items-start gap-2 cursor-pointer group">
                  <input
                    type="checkbox"
                    {...register('agreeTerms')}
                    className="mt-0.5 h-4 w-4 rounded border-slate-300 text-brand-600 focus:ring-brand-500"
                  />
                  <span className="text-xs text-slate-600 leading-relaxed group-hover:text-slate-900 transition">
                    I agree to the{' '}
                    <Link to="/terms" className="font-semibold text-brand-600 hover:underline">Terms of Service</Link>
                    {' '}and{' '}
                    <Link to="/privacy" className="font-semibold text-brand-600 hover:underline">Privacy Policy</Link>
                  </span>
                </label>
                {errors.agreeTerms && <p className="error-text mt-1.5 flex items-center gap-1">⚠️ {errors.agreeTerms.message}</p>}
              </div>

              {/* Submit */}
              <button
                type="submit"
                disabled={isSubmitting}
                className="btn-primary w-full py-3.5 text-base flex items-center justify-center gap-2 mt-2"
              >
                {isSubmitting ? (
                  <><Loader2 className="h-5 w-5 animate-spin" /> Creating Account...</>
                ) : (
                  <><UserPlus className="h-5 w-5" /> Create Account</>
                )}
              </button>
            </form>

            {/* Divider */}
            <div className="relative my-5">
              <div className="absolute inset-0 flex items-center">
                <div className="w-full border-t border-slate-200"></div>
              </div>
              <div className="relative flex justify-center text-xs uppercase">
                <span className="bg-white px-3 text-slate-500 font-semibold">Already a member?</span>
              </div>
            </div>

            {/* Login Link */}
            <Link
              to="/login"
              className="btn-outline w-full py-3 flex items-center justify-center gap-2 text-sm font-bold"
            >
              Sign In to Your Account <ArrowRight className="h-4 w-4" />
            </Link>

            {/* Trust Badges */}
            <div className="mt-6 pt-5 border-t border-slate-100">
              <div className="grid grid-cols-3 gap-3 text-center">
                <div className="flex flex-col items-center gap-1">
                  <ShieldCheck className="h-4 w-4 text-brand-600" />
                  <p className="text-[10px] font-semibold text-slate-600">Secure Signup</p>
                </div>
                <div className="flex flex-col items-center gap-1">
                  <Zap className="h-4 w-4 text-brand-600" />
                  <p className="text-[10px] font-semibold text-slate-600">Instant Access</p>
                </div>
                <div className="flex flex-col items-center gap-1">
                  <Headphones className="h-4 w-4 text-brand-600" />
                  <p className="text-[10px] font-semibold text-slate-600">24/7 Support</p>
                </div>
              </div>
            </div>
          </div>

          {/* Footer Note */}
          <p className="text-center text-xs text-slate-500 mt-4">
            🔒 Your data is encrypted and never shared
          </p>
        </div>
      </div>
    </div>
  );
};

export default Register;