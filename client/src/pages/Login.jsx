import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useState } from 'react';
import { useAuth } from '../context/AuthContext.jsx';
import { 
  Mail, Lock, Eye, EyeOff, LogIn, Loader2, ShieldCheck, 
  Zap, Headphones, ArrowRight, Sparkles, CheckCircle2
} from 'lucide-react';

const schema = z.object({
  email: z.string().email('Enter a valid email address'),
  password: z.string().min(1, 'Password is required'),
});

const Login = () => {
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const from = location.state?.from || '/';
  const [serverError, setServerError] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(true);

  const { register, handleSubmit, formState: { errors, isSubmitting } } =
    useForm({ resolver: zodResolver(schema) });

  const onSubmit = async (values) => {
    setServerError('');
    try {
      await login(values.email, values.password);
      navigate(from, { replace: true });
    } catch (e) {
      setServerError(e.response?.data?.message || 'Login failed. Please check your credentials.');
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
                <Sparkles className="h-3.5 w-3.5" /> Welcome Back
              </span>
              <h1 className="text-4xl xl:text-5xl font-extrabold text-white leading-tight tracking-tight mb-4">
                Your one-stop <br />
                <span className="text-amber-300">Electronics</span> destination.
              </h1>
              <p className="text-brand-100 text-base leading-relaxed max-w-md">
                Sign in to access exclusive deals, track your orders, and enjoy quantity-based wholesale pricing.
              </p>
            </div>

            {/* Features */}
            <div className="space-y-4">
              {[
                { icon: Zap, text: 'Instant wholesale pricing on bulk orders' },
                { icon: ShieldCheck, text: '100% secure payments & buyer protection' },
                { icon: Headphones, text: '24/7 priority customer support' },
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
            Trusted by 10,000+ happy customers
          </div>
        </div>
      </div>

      {/* ============ RIGHT PANEL (Form) ============ */}
      <div className="flex-1 flex items-center justify-center px-4 sm:px-6 lg:px-8 py-12">
        <div className="w-full max-w-md">
          
          {/* Mobile Logo */}
          <div className="lg:hidden flex items-center justify-center gap-2.5 mb-8">
            <div className="grid h-11 w-11 place-items-center rounded-xl bg-gradient-to-br from-brand-500 to-brand-700 text-white font-extrabold text-xl shadow-lg shadow-brand-500/30">
              E
            </div>
            <div className="flex flex-col">
              <span className="text-xl font-extrabold text-slate-900 tracking-tight leading-none">ElectroHub</span>
              <span className="text-[10px] font-semibold text-brand-600 tracking-wider uppercase mt-0.5">Premium Store</span>
            </div>
          </div>

          <div className="bg-white rounded-3xl shadow-xl border border-slate-100 p-8 sm:p-10">
            
            {/* Header */}
            <div className="mb-8">
              <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
                Welcome back!
              </h2>
              <p className="text-sm text-slate-500 mt-1.5">
                Sign in to continue your shopping journey
              </p>
            </div>

            {/* Server Error */}
            {serverError && (
              <div className="bg-red-50 border border-red-100 text-red-700 p-3.5 rounded-xl mb-6 text-sm flex items-start gap-2 animate-fade-in-up">
                <span className="font-bold flex-shrink-0">Error:</span> 
                <span>{serverError}</span>
              </div>
            )}

            <form onSubmit={handleSubmit(onSubmit)} className="space-y-5" noValidate>
              
              {/* Email Input */}
              <div>
                <label className="label text-slate-700">Email Address</label>
                <div className="relative">
                  <Mail className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400 pointer-events-none" />
                  <input 
                    type="email" 
                    className={`input pl-10 ${errors.email ? 'border-red-300 focus:border-red-500 focus:ring-red-100' : ''}`}
                    {...register('email')} 
                    autoComplete="email"
                    placeholder="you@example.com"
                  />
                </div>
                {errors.email && (
                  <p className="error-text mt-1.5 flex items-center gap-1">
                    ⚠️ {errors.email.message}
                  </p>
                )}
              </div>

              {/* Password Input */}
              <div>
                <label className="label text-slate-700">Password</label>
                <div className="relative">
                  <Lock className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400 pointer-events-none" />
                  <input 
                    type={showPassword ? 'text' : 'password'}
                    className={`input pl-10 pr-10 ${errors.password ? 'border-red-300 focus:border-red-500 focus:ring-red-100' : ''}`}
                    {...register('password')} 
                    autoComplete="current-password"
                    placeholder="Enter your password"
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
                {errors.password && (
                  <p className="error-text mt-1.5 flex items-center gap-1">
                    ⚠️ {errors.password.message}
                  </p>
                )}
              </div>

              {/* Remember Me + Forgot Password */}
              <div className="flex items-center justify-between">
                <label className="flex items-center gap-2 cursor-pointer group">
                  <input
                    type="checkbox"
                    checked={rememberMe}
                    onChange={(e) => setRememberMe(e.target.checked)}
                    className="h-4 w-4 rounded border-slate-300 text-brand-600 focus:ring-brand-500"
                  />
                  <span className="text-sm font-medium text-slate-600 group-hover:text-slate-900 transition">
                    Remember me
                  </span>
                </label>
                <Link 
                  to="/forgot-password" 
                  className="text-sm font-semibold text-brand-600 hover:text-brand-700 hover:underline transition"
                >
                  Forgot password?
                </Link>
              </div>

              {/* Submit Button */}
              <button 
                type="submit" 
                disabled={isSubmitting} 
                className="btn-primary w-full py-3.5 text-base flex items-center justify-center gap-2 mt-2"
              >
                {isSubmitting ? (
                  <><Loader2 className="h-5 w-5 animate-spin" /> Signing in...</>
                ) : (
                  <><LogIn className="h-5 w-5" /> Sign In</>
                )}
              </button>
            </form>

            {/* Divider */}
            <div className="relative my-6">
              <div className="absolute inset-0 flex items-center">
                <div className="w-full border-t border-slate-200"></div>
              </div>
              <div className="relative flex justify-center text-xs uppercase">
                <span className="bg-white px-3 text-slate-500 font-semibold">New to ElectroHub?</span>
              </div>
            </div>

            {/* Sign Up Link */}
            <Link
              to="/register"
              className="btn-outline w-full py-3 flex items-center justify-center gap-2 text-sm font-bold"
            >
              Create an Account <ArrowRight className="h-4 w-4" />
            </Link>

            {/* Trust Badges */}
            <div className="mt-8 pt-6 border-t border-slate-100">
              <div className="grid grid-cols-3 gap-3 text-center">
                <div className="flex flex-col items-center gap-1">
                  <ShieldCheck className="h-5 w-5 text-brand-600" />
                  <p className="text-[10px] font-semibold text-slate-600">Secure Login</p>
                </div>
                <div className="flex flex-col items-center gap-1">
                  <Zap className="h-5 w-5 text-brand-600" />
                  <p className="text-[10px] font-semibold text-slate-600">Fast Checkout</p>
                </div>
                <div className="flex flex-col items-center gap-1">
                  <Headphones className="h-5 w-5 text-brand-600" />
                  <p className="text-[10px] font-semibold text-slate-600">24/7 Support</p>
                </div>
              </div>
            </div>
          </div>

          {/* Footer Note */}
          <p className="text-center text-xs text-slate-500 mt-6">
            By signing in, you agree to our{' '}
            <Link to="/terms" className="font-semibold text-brand-600 hover:underline">Terms</Link>
            {' & '}
            <Link to="/privacy" className="font-semibold text-brand-600 hover:underline">Privacy Policy</Link>
          </p>
        </div>
      </div>
    </div>
  );
};

export default Login;