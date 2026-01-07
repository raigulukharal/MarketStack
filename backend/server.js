import express from 'express';
import dotenv from 'dotenv';
import cors from 'cors';
import connectDB from './src/config/database.js';
import authRoutes from './src/routes/authRoutes.js';
import adminRoutes from './src/routes/adminRoutes.js';
import emailVerificationRoutes from './src/routes/emailVerificationRoutes.js';
import passwordResetRoutes from './src/routes/passwordResetRoutes.js';
import profileRoutes from './src/routes/profileRoutes.js';
import errorHandler from './src/middleware/errorMiddleware.js';
import categoryRoutes from './src/routes/categoryRoutes.js';
import productRoutes from './src/routes/productRoutes.js';
import vendorRoutes from './src/routes/vendorRoutes.js';
import cartRoutes from './src/routes/cartRoutes.js';
import orderRoutes from './src/routes/orderRoutes.js';
import paymentRoutes from './src//routes/paymentRoutes.js';

dotenv.config();

const app = express();

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Connect to MongoDB
connectDB();

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/auth', emailVerificationRoutes);
app.use('/api/auth', passwordResetRoutes);
app.use('/api/profile', profileRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api/categories', categoryRoutes);
app.use('/api/products', productRoutes);
app.use('/api/vendor', vendorRoutes);
app.use('/api/cart', cartRoutes);
app.use('/api/orders', orderRoutes);
app.use('/api/payments', paymentRoutes);



app.use('/api/payments/webhook/razorpay', express.raw({ type: 'application/json' }));
app.use('/api/payments/webhook/stripe', express.raw({ type: 'application/json' }));

// Welcome route
app.get('/', (req, res) => {
  res.json({ 
    message: 'MarketStack API is running',
    version: '2.0.0',
    features: {
      authentication: 'Registration, Login, Logout',
      email_verification: 'Email verification system',
      password_reset: 'Forgot password & reset',
      profile_management: 'Complete profile system',
      vendor_request: 'Customers can request vendor role',
      admin_approval: 'Admin approves vendor requests'
    }
  });
});

// Error handling middleware
app.use(errorHandler);

const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
  console.log(`✅ Server running on port ${PORT}`);
  console.log(`📝 Enhanced Features: Email Verification, Password Reset, Profile Management`);
});