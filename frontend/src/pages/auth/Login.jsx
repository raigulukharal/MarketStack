import React, { useState, useEffect } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { FiMail, FiLock } from 'react-icons/fi';
import { toast } from 'react-hot-toast';
import { login, clearError, clearSuccess } from '../../store/slices/authSlice.js';
import { APP_MESSAGES } from '../../constants/messages.js';
import { ROUTES } from '../../constants/routes.js';

const Login = () => {
  const [formData, setFormData] = useState({
    email: '',
    password: '',
    rememberMe: false,
  });

  const [errors, setErrors] = useState({});

  const dispatch = useDispatch();
  const navigate = useNavigate();
  const location = useLocation();
  const { isLoading, error, success } = useSelector((state) => state.auth);

  const from = location.state?.from?.pathname || ROUTES.HOME;

  useEffect(() => {
    if (error) {
      toast.error(error);
      dispatch(clearError());
    }
  }, [error, dispatch]);

  useEffect(() => {
    if (success) {
      toast.success(APP_MESSAGES.LOGIN_SUCCESS);
      dispatch(clearSuccess());
      navigate(from, { replace: true });
    }
  }, [success, dispatch, navigate, from]);

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value,
    }));
    
    if (errors[name]) {
      setErrors((prev) => ({
        ...prev,
        [name]: '',
      }));
    }
  };

  const validateForm = () => {
    const newErrors = {};

    if (!formData.email.trim()) {
      newErrors.email = 'Email is required';
    } else if (!/\S+@\S+\.\S+/.test(formData.email)) {
      newErrors.email = 'Email is invalid';
    }

    if (!formData.password) {
      newErrors.password = 'Password is required';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!validateForm()) {
      toast.error(APP_MESSAGES.VALIDATION_ERROR);
      return;
    }

    await dispatch(login(formData));
  };

  return (
    <div className="min-h-[80vh] flex items-center justify-center py-12">
      <div className="max-w-md w-full">
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">
            Welcome Back
          </h1>
          <p className="text-gray-600">
            Sign in to your MarketStack account
          </p>
        </div>

        <div className="card">
          <form onSubmit={handleSubmit} className="space-y-6">
            {/* Email */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                {APP_MESSAGES.EMAIL_LABEL}
              </label>
              <div className="relative">
                <FiMail className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
                <input
                  type="email"
                  name="email"
                  value={formData.email}
                  onChange={handleChange}
                  className={`input-field pl-10 ${errors.email ? 'border-red-500' : ''}`}
                  placeholder="john@example.com"
                />
              </div>
              {errors.email && (
                <p className="mt-1 text-sm text-red-600">{errors.email}</p>
              )}
            </div>

            {/* Password */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                {APP_MESSAGES.PASSWORD_LABEL}
              </label>
              <div className="relative">
                <FiLock className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
                <input
                  type="password"
                  name="password"
                  value={formData.password}
                  onChange={handleChange}
                  className={`input-field pl-10 ${errors.password ? 'border-red-500' : ''}`}
                  placeholder="••••••••"
                />
              </div>
              {errors.password && (
                <p className="mt-1 text-sm text-red-600">{errors.password}</p>
              )}
            </div>

            {/* Remember Me & Forgot Password */}
            <div className="flex items-center justify-between">
              <div className="flex items-center">
                <input
                  type="checkbox"
                  name="rememberMe"
                  checked={formData.rememberMe}
                  onChange={handleChange}
                  className="h-4 w-4 text-primary-600 focus:ring-primary-500 border-gray-300 rounded"
                />
                <label className="ml-2 block text-sm text-gray-700">
                  {APP_MESSAGES.REMEMBER_ME_LABEL}
                </label>
              </div>
              <Link
                to="/forgot-password"
                className="text-sm text-primary-600 hover:text-primary-700"
              >
                Forgot password?
              </Link>
            </div>

            {/* Submit Button */}
            <button
              type="submit"
              disabled={isLoading}
              className="w-full btn-primary py-3 flex items-center justify-center"
            >
              {isLoading ? (
                <>
                  <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white mr-2"></div>
                  Signing In...
                </>
              ) : (
                'Sign In'
              )}
            </button>

            {/* Register Link */}
            <div className="text-center">
              <p className="text-gray-600">
                Don't have an account?{' '}
                <Link
                  to={ROUTES.REGISTER}
                  className="text-primary-600 hover:text-primary-700 font-medium"
                >
                  Create Account
                </Link>
              </p>
            </div>

            {/* Role Demo Info */}
            <div className="pt-6 border-t">
              <p className="text-sm text-gray-600 mb-3">
                <strong>Demo Accounts:</strong>
              </p>
              <div className="text-xs text-gray-500 space-y-1">
                <p>• Customer: customer@example.com / password</p>
                <p>• Vendor: vendor@example.com / password</p>
                <p>• Admin: admin@example.com / password</p>
              </div>
            </div>
          </form>
        </div>

        {/* Features Highlight */}
        <div className="mt-8 grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="card text-center">
            <div className="text-2xl mb-2">🛍️</div>
            <h4 className="font-semibold text-gray-900">Shop Smart</h4>
            <p className="text-sm text-gray-600 mt-1">
              Browse products from multiple vendors
            </p>
          </div>
          <div className="card text-center">
            <div className="text-2xl mb-2">⚡</div>
            <h4 className="font-semibold text-gray-900">Fast Delivery</h4>
            <p className="text-sm text-gray-600 mt-1">
              Quick shipping and real-time tracking
            </p>
          </div>
          <div className="card text-center">
            <div className="text-2xl mb-2">🔒</div>
            <h4 className="font-semibold text-gray-900">Secure Payments</h4>
            <p className="text-sm text-gray-600 mt-1">
              Your data is protected and secure
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Login;