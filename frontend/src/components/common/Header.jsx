import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useSelector, useDispatch } from 'react-redux';
import {
  FiShoppingCart,
  FiUser,
  FiLogOut,
  FiMenu,
  FiX,
  FiBriefcase,
  FiPackage,
  FiShoppingBag,
  FiHome,
  FiShoppingCart as FiCart,
  FiSettings
} from 'react-icons/fi';
import { MdDashboard, MdStore } from 'react-icons/md';
import { FaBoxOpen } from 'react-icons/fa';
import { logout } from '../../store/slices/authSlice.js';
import CartSidebar from '../../pages/customer/CartSidebar.jsx'; 

const Header = () => {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [showCartSidebar, setShowCartSidebar] = useState(false);
  const [showProfileDropdown, setShowProfileDropdown] = useState(false);

  const { user, isAuthenticated } = useSelector((state) => state.auth);
  const { cart } = useSelector((state) => state.cart);

  const dispatch = useDispatch();
  const navigate = useNavigate();

  const handleLogout = async () => {
    await dispatch(logout());
    navigate('/login');
    setShowProfileDropdown(false);
  };

  const getDashboardLink = () => {
    if (!user) return '/';
    switch (user.role) {
      case 'admin':
        return '/admin/dashboard';
      case 'vendor':
        return '/vendor/dashboard';
      default:
        return '/';
    }
  };

  const getOrdersLink = () => {
    if (!user) return '/login';
    switch (user.role) {
      case 'vendor':
        return '/vendor/orders';
      case 'admin':
        return '/admin/orders';
      default:
        return '/orders';
    }
  };

  const getOrdersLabel = () => {
    if (!user) return 'Orders';
    switch (user.role) {
      case 'vendor':
        return 'Vendor Orders';
      case 'admin':
        return 'Manage Orders';
      default:
        return 'My Orders';
    }
  };

  return (
    <header className="bg-white shadow-sm border-b sticky top-0 z-40">
      <nav className="container mx-auto px-4 py-4">
        <div className="flex items-center justify-between">
          {/* Logo */}
          <Link to="/" className="flex items-center space-x-2">
            <div className="w-10 h-10 bg-gradient-to-r from-primary-600 to-purple-600 rounded-lg flex items-center justify-center">
              <span className="text-white font-bold text-xl">MS</span>
            </div>
            <span className="text-2xl font-bold text-gray-900 hidden sm:inline">
              Market<span className="text-primary-600">Stack</span>
            </span>
          </Link>

          {/* Desktop Navigation */}
          <div className="hidden md:flex items-center space-x-6">
            {/* Home Link */}
            <Link
              to="/"
              className="flex items-center space-x-2 text-gray-700 hover:text-primary-600 transition-colors"
            >
              <FiHome className="w-5 h-5" />
              <span>Home</span>
            </Link>

            {/* Products Link - Show for everyone except admin */}
            {user?.role !== 'admin' && (
              <Link
                to="/products"
                className="flex items-center space-x-2 text-gray-700 hover:text-primary-600 transition-colors"
              >
                <FaBoxOpen className="w-5 h-5" />
                <span>Products</span>
              </Link>
            )}

            {isAuthenticated ? (
              <>
                {/* Dashboard Link */}
                {user?.role !== 'customer' && (
                  <Link
                    to={getDashboardLink()}
                    className="flex items-center space-x-2 text-gray-700 hover:text-primary-600 transition-colors"
                  >
                    <MdDashboard className="w-5 h-5" />
                    <span>Dashboard</span>
                  </Link>
                )}

                {/* Vendor Specific Links */}
                {user?.role === 'vendor' && (
                  <>
                    <Link
                      to="/vendor/products"
                      className="flex items-center space-x-2 text-gray-700 hover:text-primary-600 transition-colors"
                    >
                      <FiPackage className="w-5 h-5" />
                      <span>Products</span>
                    </Link>
                    <Link
                      to="/vendor/products/new"
                      className="flex items-center space-x-2 text-gray-700 hover:text-primary-600 transition-colors"
                    >
                      <MdStore className="w-5 h-5" />
                      <span>Add Product</span>
                    </Link>
                  </>
                )}

                {/* Customer Vendor Request */}
                {user?.role === 'customer' && (
                  <Link
                    to="/vendor-request"
                    className="flex items-center space-x-2 text-gray-700 hover:text-primary-600 transition-colors"
                  >
                    <FiBriefcase className="w-5 h-5" />
                    <span>Become Vendor</span>
                  </Link>
                )}

                {/* Orders Link - Shows for all authenticated users */}
                <Link
                  to={getOrdersLink()}
                  className="flex items-center space-x-2 text-gray-700 hover:text-primary-600 transition-colors"
                >
                  <FiShoppingBag className="w-5 h-5" />
                  <span>{getOrdersLabel()}</span>
                </Link>

                {/* 🛒 Cart Icon with Badge - Only show for customers (not admin) */}
                {user?.role === 'customer' && (
                  <button
                    onClick={() => setShowCartSidebar(true)}
                    className="relative p-2 hover:bg-gray-100 rounded-full transition-colors"
                    title="Cart"
                  >
                    <FiShoppingCart className="w-6 h-6 text-gray-700 hover:text-primary-600" />
                    {cart?.itemCount > 0 && (
                      <span className="absolute -top-1 -right-1 bg-primary-600 text-white text-xs font-bold w-5 h-5 rounded-full flex items-center justify-center">
                        {cart.itemCount > 9 ? '9+' : cart.itemCount}
                      </span>
                    )}
                  </button>
                )}

                {/* Profile Dropdown */}
                <div className="relative">
                  <button 
                    onClick={() => setShowProfileDropdown(!showProfileDropdown)}
                    className="flex items-center space-x-2 text-gray-700 hover:text-primary-600 transition-colors"
                  >
                    <div className="w-8 h-8 bg-primary-100 rounded-full flex items-center justify-center">
                      <FiUser className="w-4 h-4 text-primary-600" />
                    </div>
                    <span className="hidden lg:inline">{user?.name?.split(' ')[0] || 'Profile'}</span>
                  </button>

                  {showProfileDropdown && (
                    <div className="absolute right-0 mt-2 w-48 bg-white rounded-lg shadow-lg border py-2 z-50">
                      <div className="px-4 py-2 border-b">
                        <p className="font-medium text-gray-900">{user?.name}</p>
                        <p className="text-xs text-gray-500">{user?.email}</p>
                        <p className="text-xs text-gray-500 capitalize">{user?.role}</p>
                      </div>
                      
                      <Link
                        to="/profile"
                        className="flex items-center px-4 py-2 text-gray-700 hover:bg-gray-100"
                        onClick={() => setShowProfileDropdown(false)}
                      >
                        <FiUser className="w-4 h-4 mr-2" />
                        Profile
                      </Link>
                      
                      <Link
                        to={getOrdersLink()}
                        className="flex items-center px-4 py-2 text-gray-700 hover:bg-gray-100"
                        onClick={() => setShowProfileDropdown(false)}
                      >
                        <FiShoppingBag className="w-4 h-4 mr-2" />
                        {getOrdersLabel()}
                      </Link>
                      
                      {/* Admin/Vendor Settings Links */}
                      {user?.role === 'admin' ? (
                        <Link
                          to="/admin/dashboard"
                          className="flex items-center px-4 py-2 text-gray-700 hover:bg-gray-100"
                          onClick={() => setShowProfileDropdown(false)}
                        >
                          <FiSettings className="w-4 h-4 mr-2" />
                          Admin Panel
                        </Link>
                      ) : user?.role === 'vendor' ? (
                        <Link
                          to="/vendor/dashboard"
                          className="flex items-center px-4 py-2 text-gray-700 hover:bg-gray-100"
                          onClick={() => setShowProfileDropdown(false)}
                        >
                          <FiSettings className="w-4 h-4 mr-2" />
                          Vendor Panel
                        </Link>
                      ) : (
                        <Link
                          to="/settings"
                          className="flex items-center px-4 py-2 text-gray-700 hover:bg-gray-100"
                          onClick={() => setShowProfileDropdown(false)}
                        >
                          <FiSettings className="w-4 h-4 mr-2" />
                          Settings
                        </Link>
                      )}
                      
                      <button
                        onClick={handleLogout}
                        className="w-full text-left flex items-center px-4 py-2 text-red-600 hover:bg-gray-100"
                      >
                        <FiLogOut className="w-4 h-4 mr-2" />
                        <span>Logout</span>
                      </button>
                    </div>
                  )}
                </div>
              </>
            ) : (
              <>
                <Link to="/login" className="text-gray-700 hover:text-primary-600 transition-colors">
                  Login
                </Link>
                <Link to="/register" className="btn-primary">
                  Register
                </Link>
              </>
            )}
          </div>

          {/* Mobile Menu Button */}
          <div className="flex items-center space-x-4 md:hidden">
            {/* Cart Icon for mobile - Only show for customers (not admin) */}
            {user?.role === 'customer' && (
              <button
                onClick={() => setShowCartSidebar(true)}
                className="relative p-2"
              >
                <FiCart className="w-6 h-6 text-gray-700" />
                {cart?.itemCount > 0 && (
                  <span className="absolute -top-1 -right-1 bg-primary-600 text-white text-xs font-bold w-5 h-5 rounded-full flex items-center justify-center">
                    {cart.itemCount}
                  </span>
                )}
              </button>
            )}

            <button
              className="text-gray-700"
              onClick={() => setIsMenuOpen(!isMenuOpen)}
            >
              {isMenuOpen ? <FiX className="w-6 h-6" /> : <FiMenu className="w-6 h-6" />}
            </button>
          </div>
        </div>

        {/* Mobile Navigation */}
        {isMenuOpen && (
          <div className="md:hidden mt-4 pb-4 border-t pt-4 animate-slideDown">
            <div className="space-y-3">
              <Link
                to="/"
                className="flex items-center space-x-3 p-2 text-gray-700 hover:bg-gray-100 rounded-lg"
                onClick={() => setIsMenuOpen(false)}
              >
                <FiHome className="w-5 h-5" />
                <span>Home</span>
              </Link>

              {/* Products Link - Show for everyone except admin */}
              {user?.role !== 'admin' && (
                <Link
                  to="/products"
                  className="flex items-center space-x-3 p-2 text-gray-700 hover:bg-gray-100 rounded-lg"
                  onClick={() => setIsMenuOpen(false)}
                >
                  <FaBoxOpen className="w-5 h-5" />
                  <span>Products</span>
                </Link>
              )}

              {isAuthenticated ? (
                <>
                  {user?.role !== 'customer' && (
                    <Link
                      to={getDashboardLink()}
                      className="flex items-center space-x-3 p-2 text-gray-700 hover:bg-gray-100 rounded-lg"
                      onClick={() => setIsMenuOpen(false)}
                    >
                      <MdDashboard className="w-5 h-5" />
                      <span>Dashboard</span>
                    </Link>
                  )}

                  {user?.role === 'vendor' && (
                    <>
                      <Link
                        to="/vendor/products"
                        className="flex items-center space-x-3 p-2 text-gray-700 hover:bg-gray-100 rounded-lg"
                        onClick={() => setIsMenuOpen(false)}
                      >
                        <FiPackage className="w-5 h-5" />
                        <span>My Products</span>
                      </Link>
                      <Link
                        to="/vendor/products/new"
                        className="flex items-center space-x-3 p-2 text-gray-700 hover:bg-gray-100 rounded-lg"
                        onClick={() => setIsMenuOpen(false)}
                      >
                        <MdStore className="w-5 h-5" />
                        <span>Add Product</span>
                      </Link>
                    </>
                  )}

                  {user?.role === 'customer' && (
                    <>
                      <Link
                        to="/vendor-request"
                        className="flex items-center space-x-3 p-2 text-gray-700 hover:bg-gray-100 rounded-lg"
                        onClick={() => setIsMenuOpen(false)}
                      >
                        <FiBriefcase className="w-5 h-5" />
                        <span>Become Vendor</span>
                      </Link>
                      
                      {/* Cart button in mobile menu for customers */}
                      <button
                        onClick={() => {
                          setShowCartSidebar(true);
                          setIsMenuOpen(false);
                        }}
                        className="flex items-center space-x-3 p-2 text-gray-700 hover:bg-gray-100 rounded-lg w-full text-left"
                      >
                        <FiCart className="w-5 h-5" />
                        <span>Cart</span>
                        {cart?.itemCount > 0 && (
                          <span className="ml-auto bg-primary-600 text-white text-xs font-bold w-6 h-6 rounded-full flex items-center justify-center">
                            {cart.itemCount}
                          </span>
                        )}
                      </button>
                    </>
                  )}

                  <Link
                    to={getOrdersLink()}
                    className="flex items-center space-x-3 p-2 text-gray-700 hover:bg-gray-100 rounded-lg"
                    onClick={() => setIsMenuOpen(false)}
                  >
                    <FiShoppingBag className="w-5 h-5" />
                    <span>{getOrdersLabel()}</span>
                  </Link>

                  <Link
                    to="/profile"
                    className="flex items-center space-x-3 p-2 text-gray-700 hover:bg-gray-100 rounded-lg"
                    onClick={() => setIsMenuOpen(false)}
                  >
                    <FiUser className="w-5 h-5" />
                    <span>Profile</span>
                  </Link>

                  <button
                    onClick={() => {
                      handleLogout();
                      setIsMenuOpen(false);
                    }}
                    className="w-full flex items-center space-x-3 p-2 text-red-600 hover:bg-red-50 rounded-lg"
                  >
                    <FiLogOut className="w-5 h-5" />
                    <span>Logout</span>
                  </button>
                </>
              ) : (
                <>
                  <Link
                    to="/login"
                    className="flex items-center space-x-3 p-2 text-gray-700 hover:bg-gray-100 rounded-lg"
                    onClick={() => setIsMenuOpen(false)}
                  >
                    <span>Login</span>
                  </Link>
                  <Link
                    to="/register"
                    className="flex items-center space-x-3 p-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700"
                    onClick={() => setIsMenuOpen(false)}
                  >
                    <span>Register</span>
                  </Link>
                </>
              )}
            </div>
          </div>
        )}
      </nav>

      {/* 🛒 Cart Sidebar - Only show for customers (not admin) */}
      {user?.role === 'customer' && (
        <CartSidebar
          isOpen={showCartSidebar}
          onClose={() => setShowCartSidebar(false)}
        />
      )}

      {/* Close dropdown when clicking outside */}
      {showProfileDropdown && (
        <div 
          className="fixed inset-0 z-30" 
          onClick={() => setShowProfileDropdown(false)}
        />
      )}
    </header>
  );
};

export default Header;