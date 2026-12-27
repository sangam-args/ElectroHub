import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';
import cookieParser from 'cookie-parser';
import compression from 'compression';
import path from 'path'; // <-- NEW
import { fileURLToPath } from 'url'; // <-- NEW

import { env } from './config/env.js';
import { notFound, errorHandler } from './middleware/errorHandler.js';
import authRoutes from './routes/auth.routes.js';
import { globalLimiter } from './middleware/rateLimiter.js';
import categoryRoutes from './routes/category.routes.js';
import brandRoutes from './routes/brand.routes.js';
import productRoutes from './routes/product.routes.js';
import cartRoutes from './routes/cart.routes.js';
import orderRoutes from './routes/order.routes.js';
import adminRoutes from './routes/admin.routes.js';
import settingRoutes from './routes/setting.routes.js';
import usedProductRoutes from './routes/usedProduct.routes.js';
import wishlistRoutes from './routes/wishlist.routes.js';
import couponRoutes from './routes/coupon.routes.js';
import reviewRoutes from './routes/review.routes.js';
import bannerRoutes from './routes/banner.routes.js';
import contactRoutes from './routes/contact.routes.js';
import paymentRoutes from './routes/payment.routes.js';


// ES Module mein __dirname nikalne ka tarika
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();

// Trust reverse-proxy (Render, Railway, Vercel etc.)
app.set('trust proxy', 1);

// --- Security middleware ---
app.use(helmet({
  crossOriginResourcePolicy: { policy: "cross-origin" } // <-- NEW: Images ko frontend pe load hone dega
}));
app.use(compression());
app.use(cors({
  origin: env.CLIENT_URL,
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE'],
}));

// --- Body parsers (with limits to prevent payload bloat) ---
app.use(express.json({ limit: '1mb' }));
app.use(express.urlencoded({ extended: true, limit: '1mb' }));
app.use(cookieParser());

// --- Serve Uploaded Images Statically ---
// Frontend ab http://localhost:5000/uploads/filename.jpg se image access kar sakta hai
app.use('/uploads', express.static(path.join(__dirname, '../uploads'))); // <-- NEW

// --- Request logger (dev only) ---
if (env.NODE_ENV === 'development') {
  app.use(morgan('dev'));
}

// --- Health check ---
app.get('/api/health', (req, res) =>
  res.json({ status: 'ok', uptime: process.uptime(), env: env.NODE_ENV })
);

// --- API Routes ---
app.use('/api', globalLimiter);
app.use('/api/auth', authRoutes);
app.use('/api/categories', categoryRoutes);
app.use('/api/brands', brandRoutes);
app.use('/api/products', productRoutes);
app.use('/api/cart', cartRoutes);
app.use('/api/orders', orderRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api/settings', settingRoutes);
app.use('/api/used-products', usedProductRoutes);
app.use('/api/wishlist', wishlistRoutes);
app.use('/api/coupons', couponRoutes);
app.use('/api/reviews', reviewRoutes);
app.use('/api/banners', bannerRoutes);
app.use('/api/contact', contactRoutes);
app.use('/api/payments', paymentRoutes);

// --- 404 + global error handling (must be LAST) ---
app.use(notFound);
app.use(errorHandler);

export default app;