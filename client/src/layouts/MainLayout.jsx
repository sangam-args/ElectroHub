import { Outlet, Link, useNavigate, useLocation } from 'react-router-dom';
import { 
  Mail, Phone, MapPin, ShieldCheck, Truck, 
  RotateCcw, Headphones, Send, CreditCard, ArrowLeft
} from 'lucide-react';
import Navbar from '../components/Navbar.jsx';

// Custom SVG Icons for Social Media
const FacebookIcon = (props) => (
  <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...props}><path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z"></path></svg>
);
const InstagramIcon = (props) => (
  <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...props}><rect x="2" y="2" width="20" height="20" rx="5" ry="5"></rect><path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z"></path><line x1="17.5" y1="6.5" x2="17.51" y2="6.5"></line></svg>
);
const TwitterIcon = (props) => (
  <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...props}><path d="M22 4s-.7 2.1-2 3.4c1.6 10-9.4 17.3-18 11.6 2.2.1 4.4-.6 6-2C3 15.5.5 9.6 3 5c2.2 2.6 5.6 4.1 9 4-.9-4.2 4-6.6 7-3.8 1.1 0 3-1.2 3-1.2z"></path></svg>
);
const YoutubeIcon = (props) => (
  <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...props}><path d="M22.54 6.42a2.78 2.78 0 0 0-1.94-2C18.88 4 12 4 12 4s-6.88 0-8.6.46a2.78 2.78 0 0 0-1.94 2A29 29 0 0 0 1 11.75a29 29 0 0 0 .46 5.33A2.78 2.78 0 0 0 3.4 19c1.72.46 8.6.46 8.6.46s6.88 0 8.6-.46a2.78 2.78 0 0 0 1.94-2 29 29 0 0 0 .46-5.25 29 29 0 0 0-.46-5.33z"></path><polygon points="9.75 15.02 15.5 11.75 9.75 8.48 9.75 15.02"></polygon></svg>
);

// NAYA: Global Back Button Component
const BackButton = () => {
  const navigate = useNavigate();
  const location = useLocation();

  // Home page pe back button nahi dikhana
  if (location.pathname === '/') return null;

  return (
    <div className="hidden md:block max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-6">
      <button
        onClick={() => navigate(-1)}
        className="inline-flex items-center gap-2 rounded-lg bg-white px-4 py-2 text-sm font-semibold text-slate-600 shadow-sm ring-1 ring-slate-200 transition hover:bg-slate-50 hover:text-brand-600 hover:ring-brand-300"
      >
        <ArrowLeft className="h-4 w-4" />
        Back
      </button>
    </div>
  );
};

const MainLayout = () => (
  <div className="flex min-h-screen flex-col bg-slate-50">
    <Navbar />
    
    {/* MAIN CONTENT AREA WITH BACK BUTTON */}
    <main className="flex-1">
      <BackButton />
      <Outlet />
    </main>

    {/* ============ TRUST BADGES STRIP ============ */}
    <section className="bg-white border-t border-slate-200 mt-10">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 sm:gap-6">
          <div className="flex items-center gap-3">
            <div className="bg-brand-50 p-3 rounded-xl flex-shrink-0"><Truck className="h-5 w-5 text-brand-600" /></div>
            <div><p className="font-bold text-slate-900 text-sm">Free Delivery</p><p className="text-xs text-slate-500">Orders above ₹5,000</p></div>
          </div>
          <div className="flex items-center gap-3">
            <div className="bg-brand-50 p-3 rounded-xl flex-shrink-0"><RotateCcw className="h-5 w-5 text-brand-600" /></div>
            <div><p className="font-bold text-slate-900 text-sm">Easy Returns</p><p className="text-xs text-slate-500">7-day return policy</p></div>
          </div>
          <div className="flex items-center gap-3">
            <div className="bg-brand-50 p-3 rounded-xl flex-shrink-0"><ShieldCheck className="h-5 w-5 text-brand-600" /></div>
            <div><p className="font-bold text-slate-900 text-sm">Secure Payments</p><p className="text-xs text-slate-500">100% protected</p></div>
          </div>
          <div className="flex items-center gap-3">
            <div className="bg-brand-50 p-3 rounded-xl flex-shrink-0"><Headphones className="h-5 w-5 text-brand-600" /></div>
            <div><p className="font-bold text-slate-900 text-sm">24/7 Support</p><p className="text-xs text-slate-500">Always here to help</p></div>
          </div>
        </div>
      </div>
    </section>

    

    {/* ============ PREMIUM FOOTER ============ */}
    <footer className="bg-slate-900 text-slate-300">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-14">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10 lg:gap-8">
          <div className="lg:col-span-1">
            <Link to="/" className="flex items-center gap-2.5 mb-5">
              <div className="grid h-10 w-10 place-items-center rounded-xl bg-gradient-to-br from-brand-500 to-brand-700 text-white font-extrabold text-lg shadow-lg shadow-brand-500/30">E</div>
              <div className="flex flex-col">
                <span className="text-xl font-extrabold text-white tracking-tight leading-none">ElectroHub</span>
                <span className="text-[10px] font-semibold text-brand-400 tracking-wider uppercase mt-0.5">Premium Store</span>
              </div>
            </Link>
            <p className="text-sm text-slate-400 leading-relaxed mb-5">Your trusted electronics store for homes, shops, and businesses. Quality products with transparent, quantity-based pricing.</p>
            <div className="flex items-center gap-2">
              {[
                { Icon: FacebookIcon, href: '#', label: 'Facebook', hover: 'hover:bg-blue-600' },
                { Icon: InstagramIcon, href: '#', label: 'Instagram', hover: 'hover:bg-pink-600' },
                { Icon: TwitterIcon, href: '#', label: 'Twitter', hover: 'hover:bg-sky-500' },
                { Icon: YoutubeIcon, href: '#', label: 'YouTube', hover: 'hover:bg-red-600' },
              ].map(({ Icon, href, label, hover }) => (
                <a key={label} href={href} aria-label={label} className={`grid h-9 w-9 place-items-center rounded-lg bg-slate-800 text-slate-400 transition-all ${hover} hover:text-white`}>
                  <Icon className="h-4 w-4" />
                </a>
              ))}
            </div>
          </div>

          <div>
            <h4 className="text-white font-bold mb-4 text-sm uppercase tracking-wider">Company</h4>
            <ul className="space-y-2.5 text-sm">
              <li><Link to="/about" className="text-slate-400 hover:text-brand-400 hover:pl-1 transition-all">About Us</Link></li>
              <li><Link to="/contact" className="text-slate-400 hover:text-brand-400 hover:pl-1 transition-all">Contact Us</Link></li>
              <li><Link to="/products" className="text-slate-400 hover:text-brand-400 hover:pl-1 transition-all">All Products</Link></li>
              <li><Link to="/used-products" className="text-slate-400 hover:text-brand-400 hover:pl-1 transition-all">Second-Hand Devices</Link></li>
            </ul>
          </div>

          <div>
            <h4 className="text-white font-bold mb-4 text-sm uppercase tracking-wider">Policies</h4>
            <ul className="space-y-2.5 text-sm">
              <li><Link to="/privacy" className="text-slate-400 hover:text-brand-400 hover:pl-1 transition-all">Privacy Policy</Link></li>
              <li><Link to="/terms" className="text-slate-400 hover:text-brand-400 hover:pl-1 transition-all">Terms & Conditions</Link></li>
              <li><Link to="/return-policy" className="text-slate-400 hover:text-brand-400 hover:pl-1 transition-all">Return & Refund</Link></li>
              <li><Link to="/contact" className="text-slate-400 hover:text-brand-400 hover:pl-1 transition-all">Support</Link></li>
            </ul>
          </div>
 
          <div>
            <h4 className="text-white font-bold mb-4 text-sm uppercase tracking-wider">Get in Touch</h4>
            <ul className="space-y-3 text-sm">
              <li className="flex items-start gap-2.5 text-slate-400">
                <MapPin className="h-4 w-4 text-brand-400 flex-shrink-0 mt-0.5" />
                <span>Sangam EclectroHub,<br />Kapilvastu, Taulihawa </span>
              </li>
              <li className="flex items-center gap-2.5 text-slate-400">
                <Phone className="h-4 w-4 text-brand-400 flex-shrink-0" />
                <a href="tel:+919876543210" className="hover:text-brand-400 transition">+977 9817433145 </a>
              </li>
              <li className="flex items-center gap-2.5 text-slate-400">
                <Mail className="h-4 w-4 text-brand-400 flex-shrink-0" />
                <a href="mailto:support@electrohub.com" className="hover:text-brand-400 transition">support@electrohub.com</a>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-10 pt-6 border-t border-slate-800 flex flex-col md:flex-row items-center justify-between gap-4">
          <p className="text-xs text-slate-500 text-center md:text-left">
            © {new Date().getFullYear()} <span className="font-semibold text-slate-400">ElectroHub</span>. All rights reserved.
          </p>
          <div className="flex items-center gap-2">
            <CreditCard className="h-4 w-4 text-slate-500" />
            <span className="text-xs text-slate-500 font-medium">Secure Payments:</span>
            <div className="flex gap-1.5">
              <span className="px-2 py-1 bg-slate-800 rounded text-[10px] font-bold text-slate-300">VISA</span>
              <span className="px-2 py-1 bg-slate-800 rounded text-[10px] font-bold text-slate-300">eSewa</span>
              <span className="px-2 py-1 bg-slate-800 rounded text-[10px] font-bold text-slate-300">Khalti</span>
            </div>
          </div>
        </div>
      </div>
    </footer>
  </div>
);

export default MainLayout;