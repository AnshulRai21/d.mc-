const express = require('express');
const cors = require('cors');
const path = require('path');
const dotenv = require('dotenv');
const helmet = require('helmet');
const rateLimit = require('express-rate-limit');

// Load env vars
dotenv.config(); // Load root .env if exists
dotenv.config({ path: path.join(__dirname, 'backend', '.env') }); // Load backend .env if exists


const connectDB = require('./backend/config/db');
const requestLogger = require('./backend/middlewares/logger.middleware');
const errorMiddleware = require('./backend/middlewares/error.middleware');

// Routes imports
const authRoutes = require('./backend/routes/auth.routes');
const productRoutes = require('./backend/routes/product.routes');
const orderRoutes = require('./backend/routes/order.routes');
const walletRoutes = require('./backend/routes/wallet.routes');
const chatbotRoutes = require('./backend/routes/chatbot.routes');
const ticketRoutes = require('./backend/routes/ticket.routes');
const couponRoutes = require('./backend/routes/coupon.routes');
const libraryRoutes = require('./backend/routes/library.routes');
const wishlistRoutes = require('./backend/routes/wishlist.routes');
const userRoutes = require('./backend/routes/user.routes');
const vendorRoutes = require('./backend/routes/vendor.routes');
const adminRoutes = require('./backend/routes/admin.routes');
const addressRoutes = require('./backend/routes/address.routes');

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.set('trust proxy', 1);

  // Initialize DB Memory Sandbox
  await connectDB();
  const seedAdmin = require('./backend/services/admin.service');
  await seedAdmin();

  // Express Config middlewares
  app.use(requestLogger);
  
  // Stripe & Razorpay WebHooks must be defined BEFORE app.use(express.json()) 
  // if we need raw body for signature validation (Stripe does, Razorpay can)
  const stripeRoutes = require('./backend/routes/stripe.routes');
  const razorpayRoutes = require('./backend/routes/razorpay.routes');
  
  // These routers contain BOTH webhooks and API. 
  // We mount the specific webhook paths first with their own parsers.
  app.use('/api/webhooks/stripe', stripeRoutes);
  app.use('/api/webhooks/razorpay', razorpayRoutes);

  app.use(helmet({ contentSecurityPolicy: false })); // Disabled CSP for vite dev
  app.use(cors());
  app.use(express.json());

  // Mount payment routes again under /api/payments for regular API calls
  // (the middleware verifyToken inside will now have access to express.json() results)
  app.use('/api/payments/stripe', stripeRoutes);
  app.use('/api/payments/razorpay', razorpayRoutes);

  // Rate limiting for auth
  const authLimiter = rateLimit({
    windowMs: 15 * 60 * 1000, // 15 minutes
    max: 100, // limit each IP to 100 requests per windowMs
    message: 'Too many requests from this IP, please try again later.',
    validate: { xForwardedForHeader: false, default: false }
  });

  // API Endpoints Mapping
  app.use('/api/auth', authLimiter, authRoutes);
  app.use('/api/products', productRoutes);
  app.use('/api/orders', orderRoutes);
  app.use('/api/wallets', walletRoutes);
  app.use('/api/chatbot', chatbotRoutes);
  app.use('/api/tickets', ticketRoutes);
  app.use('/api/coupons', couponRoutes);
  app.use('/api/library', libraryRoutes);
  app.use('/api/wishlist', wishlistRoutes);
  app.use('/api/users', userRoutes);
  app.use('/api/vendors', vendorRoutes);
  app.use('/api/admin', adminRoutes);
  app.use('/api/addresses', addressRoutes);

  // Vite Integration for development / production
  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = require('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  // Global Error Interceptor
  app.use(errorMiddleware);

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`====================================================`);
    console.log(`⭐ Elite Gaming SaaS Server Online at port: ${PORT} ⭐`);
    console.log(`====================================================`);
  });
}

startServer();
