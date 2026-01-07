import React, { useEffect, useRef } from 'react'
import { Routes, Route, Navigate } from 'react-router-dom'
import { useDispatch, useSelector } from 'react-redux'
import Layout from './components/common/Layout.jsx'
import ProtectedRoute from './components/common/ProtectedRoute.jsx'
import Login from './pages/auth/Login.jsx'
import Register from './pages/auth/Register.jsx'
import VendorRequest from './pages/customer/VendorRequest.jsx'
import { getCurrentUser } from './store/slices/authSlice.js'
import ForgotPassword from './pages/auth/ForgotPassword.jsx';
import ResetPassword from './pages/auth/ResetPassword.jsx';
import VerifyEmail from './pages/auth/VerifyEmail.jsx';
import Profile from './pages/profile/Profile.jsx';
import EmailVerificationSuccess from './pages/auth/EmailVerificationSuccess.jsx';
import ResendVerification from './pages/auth/ResendVerification.jsx'

// Phase 2 - Vendor Dashboard Pages
import VendorDashboard from './pages/vendor/VendorDashboardPage.jsx'
import ProductsList from './pages/vendor/ProductsList.jsx'
import AddProduct from './pages/vendor/AddProduct.jsx'
import EditProduct from './pages/vendor/EditProduct.jsx'
import VendorOrders from './pages/vendor/VendorOrders.jsx'

// Phase 3 - Customer Marketplace Pages
import Products from './pages/customer/Products.jsx'
import ProductDetails from './pages/customer/ProductDetails.jsx'
import Cart from './pages/customer/Cart.jsx'
import CategoryProducts from './pages/customer/CategoryProducts.jsx'

// Phase 4 - Checkout & Order Pages
import Checkout from './pages/customer/Checkout.jsx'
import OrderSuccess from './pages/customer/OrderSuccess.jsx'
import Orders from './pages/customer/Orders.jsx'
import OrderDetails from './pages/customer/OrderDetails.jsx'

// Phase 5 - Admin Pages
import AdminDashboard from './pages/admin/AdminDashboard.jsx'
import VendorRequests from './pages/admin/VendorRequests.jsx'
import Users from './pages/admin/Users.jsx'
import AdminOrders from './pages/admin/AdminOrders.jsx'
import AdminProducts from './pages/admin/AdminProducts.jsx'
import Analytics from './pages/admin/Analytics.jsx'

// Import cart actions
import { 
  syncCartAfterLogin, 
  getCart,
  loadCartFromStorage 
} from './store/slices/cartSlice.js'

// Temporary Home Page
const Home = () => (
  <div className="text-center py-16">
    <h1 className="text-4xl font-bold text-gray-900 mb-4">
      Welcome to <span className="text-primary-600">MarketStack</span>
    </h1>
    <p className="text-xl text-gray-600 mb-8">
      Your Multi-Vendor eCommerce Platform
    </p>
    <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mt-12">
      <div className="card">
        <div className="text-4xl mb-4">👤</div>
        <h3 className="text-xl font-semibold mb-2">For Customers</h3>
        <p className="text-gray-600">
          Shop from thousands of products across multiple vendors with secure checkout and fast delivery.
        </p>
        <div className="mt-4">
          <a 
            href="/products" 
            className="inline-block px-4 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700"
          >
            Browse Products
          </a>
        </div>
      </div>
      <div className="card">
        <div className="text-4xl mb-4">🏪</div>
        <h3 className="text-xl font-semibold mb-2">For Vendors</h3>
        <p className="text-gray-600">
          Start your online store, manage products, process orders, and grow your business with our platform.
        </p>
        <div className="mt-4">
          <a 
            href="/vendor-request" 
            className="inline-block px-4 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700"
          >
            Become a Vendor
          </a>
        </div>
      </div>
      <div className="card">
        <div className="text-4xl mb-4">⚡</div>
        <h3 className="text-xl font-semibold mb-2">For Admins</h3>
        <p className="text-gray-600">
          Manage the entire platform, monitor activities, and ensure smooth operations for all users.
        </p>
      </div>
    </div>
  </div>
)

function App() {
  const dispatch = useDispatch()
  const { user, isAuthenticated, loading: authLoading } = useSelector(state => state.auth)
  const syncAttempted = useRef(false)

  // ✅ 1. Load user and cart on app initialization
  useEffect(() => {
    console.log('App initializing...');
    
    const token = localStorage.getItem('token')
    if (token) {
      console.log('Token found, fetching user...');
      dispatch(getCurrentUser())
        .unwrap()
        .then(() => {
          console.log('User fetched successfully');
        })
        .catch(error => {
          console.error('Failed to fetch user:', error);
          localStorage.removeItem('token');
        });
    } else {
      console.log('No token found, loading guest cart from localStorage');
      // Load guest cart from localStorage
      dispatch(loadCartFromStorage());
    }
  }, [dispatch])

  // ✅ 2. Handle cart synchronization when authentication state changes
  useEffect(() => {
    const handleCartSync = async () => {
      if (authLoading) {
        console.log('Auth still loading, waiting...');
        return;
      }

      if (isAuthenticated && user) {
        if (syncAttempted.current) {
          console.log('Cart sync already attempted, skipping...');
          return;
        }
        
        console.log('User is authenticated, syncing cart...');
        syncAttempted.current = true;
        
        try {
          await dispatch(syncCartAfterLogin()).unwrap();
          console.log('Cart sync completed successfully');
        } catch (error) {
          console.warn('Cart sync failed, trying to get server cart:', error);
          try {
            await dispatch(getCart()).unwrap();
            console.log('Got server cart successfully');
          } catch (getCartError) {
            console.error('Failed to get server cart:', getCartError);
          }
        }
      } else if (!isAuthenticated && !authLoading) {
        console.log('User is not authenticated, using local cart');
        syncAttempted.current = false;
        dispatch(loadCartFromStorage());
      }
    }

    handleCartSync();
  }, [isAuthenticated, authLoading, user, dispatch])

  // ✅ 3. Save cart to localStorage on page unload (for guest users)
  useEffect(() => {
    const handleBeforeUnload = (e) => {
      if (!isAuthenticated) {
        console.log('Saving guest cart to localStorage before unload...');
        const cartState = JSON.parse(localStorage.getItem('reduxState') || '{}');
        if (cartState.cart) {
          localStorage.setItem('cart', JSON.stringify(cartState.cart.cart));
        }
      }
    };

    window.addEventListener('beforeunload', handleBeforeUnload);
    
    return () => {
      window.removeEventListener('beforeunload', handleBeforeUnload);
    };
  }, [isAuthenticated]);

  // ✅ 4. Auto-save cart to localStorage periodically for guest users
  useEffect(() => {
    if (!isAuthenticated) {
      const saveInterval = setInterval(() => {
        const state = JSON.parse(localStorage.getItem('reduxState') || '{}');
        if (state.cart && state.cart.cart) {
          localStorage.setItem('cart', JSON.stringify(state.cart.cart));
        }
      }, 30000);

      return () => clearInterval(saveInterval);
    }
  }, [isAuthenticated]);

  // Show loading while auth is being checked
  if (authLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">Loading application...</p>
        </div>
      </div>
    );
  }

  return (
    <Layout>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path="/forgot-password" element={<ForgotPassword />} />
        <Route path="/reset-password/:token" element={<ResetPassword />} />
        <Route path="/verify-email/:token" element={<VerifyEmail />} />
        <Route path="/email-verification-success" element={<EmailVerificationSuccess />} />
        <Route path="/resend-verification" element={<ResendVerification />} />
        <Route path="/products" element={<Products />} />
        <Route path="/products/:id" element={<ProductDetails />} />
        <Route path="/cart" element={<Cart />} />
        <Route path="/categories/:id/products" element={<CategoryProducts />} />
        <Route
          path="/checkout"
          element={
            <ProtectedRoute>
              <Checkout />
            </ProtectedRoute>
          }
        />
        <Route
          path="/order-success/:orderId"
          element={
            <ProtectedRoute>
              <OrderSuccess />
            </ProtectedRoute>
          }
        />
        <Route
          path="/orders"
          element={
            <ProtectedRoute>
              <Orders />
            </ProtectedRoute>
          }
        />
        <Route
          path="/orders/:orderId"
          element={
            <ProtectedRoute>
              <OrderDetails />
            </ProtectedRoute>
          }
        />
        <Route
          path="/vendor-request"
          element={
            <ProtectedRoute>
              <VendorRequest />
            </ProtectedRoute>
          }
        />

        <Route
          path="/profile"
          element={
            <ProtectedRoute>
              <Profile />
            </ProtectedRoute>
          }
        />
        <Route
          path="/vendor/dashboard"
          element={
            <ProtectedRoute allowedRoles={['vendor', 'admin']}>
              <VendorDashboard />
            </ProtectedRoute>
          }
        />

        <Route
          path="/vendor/products"
          element={
            <ProtectedRoute allowedRoles={['vendor', 'admin']}>
              <ProductsList />
            </ProtectedRoute>
          }
        />

        <Route
          path="/vendor/products/new"
          element={
            <ProtectedRoute allowedRoles={['vendor', 'admin']}>
              <AddProduct />
            </ProtectedRoute>
          }
        />

        <Route
          path="/vendor/products/edit/:id"
          element={
            <ProtectedRoute allowedRoles={['vendor', 'admin']}>
              <EditProduct />
            </ProtectedRoute>
          }
        />
        <Route
          path="/vendor/orders"
          element={
            <ProtectedRoute allowedRoles={['vendor', 'admin']}>
              <VendorOrders />
            </ProtectedRoute>
          }
        />
        <Route
          path="/admin/dashboard"
          element={
            <ProtectedRoute allowedRoles={['admin']}>
              <AdminDashboard />
            </ProtectedRoute>
          }
        />

        <Route
          path="/admin/vendor-requests"
          element={
            <ProtectedRoute allowedRoles={['admin']}>
              <VendorRequests />
            </ProtectedRoute>
          }
        />

        <Route
          path="/admin/users"
          element={
            <ProtectedRoute allowedRoles={['admin']}>
              <Users />
            </ProtectedRoute>
          }
        />

        <Route
          path="/admin/orders"
          element={
            <ProtectedRoute allowedRoles={['admin']}>
              <AdminOrders />
            </ProtectedRoute>
          }
        />

        <Route
          path="/admin/products"
          element={
            <ProtectedRoute allowedRoles={['admin']}>
              <AdminProducts />
            </ProtectedRoute>
          }
        />

        <Route
          path="/admin/analytics"
          element={
            <ProtectedRoute allowedRoles={['admin']}>
              <Analytics />
            </ProtectedRoute>
          }
        />

        {/* Fallback route */}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </Layout>
  )
}

export default App