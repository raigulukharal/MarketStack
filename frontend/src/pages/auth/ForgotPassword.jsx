import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { FiMail, FiCheckCircle, FiAlertCircle } from 'react-icons/fi';
import { toast } from 'react-hot-toast';
import axiosInstance from '../../services/api/axiosConfig.js';
import { API_ENDPOINTS } from '../../services/api/endpoints.js';

const ForgotPassword = () => {
  const [email, setEmail] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [emailSent, setEmailSent] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!email) {
      toast.error('Please enter your email address');
      return;
    }
    
    if (!/\S+@\S+\.\S+/.test(email)) {
      toast.error('Please enter a valid email address');
      return;
    }
    
    setIsLoading(true);
    setError('');
    
    try {
      const response = await axiosInstance.post(
        API_ENDPOINTS.AUTH.FORGOT_PASSWORD,
        { email }
      );
      
      if (response.data.success) {
        setEmailSent(true);
        toast.success('Password reset email sent! Check your inbox.');
      } else {
        setError(response.data.message);
        toast.error(response.data.message);
      }
    } catch (error) {
      const message = error.response?.data?.message || 'Failed to send reset email';
      setError(message);
      toast.error(message);
    } finally {
      setIsLoading(false);
    }
  };

  if (emailSent) {
    return (
      <div className="min-h-[80vh] flex items-center justify-center py-12">
        <div className="max-w-md w-full">
          <div className="text-center mb-8">
            <div className="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-6">
              <FiCheckCircle className="w-10 h-10 text-green-600" />
            </div>
            <h1 className="text-3xl font-bold text-gray-900 mb-4">
              📧 Check Your Email
            </h1>
            <p className="text-gray-600 mb-6">
              We've sent password reset instructions to:
            </p>
            <p className="text-lg font-semibold text-primary-600">{email}</p>
          </div>

          <div className="card">
            <div className="space-y-4">
              <div className="flex items-start space-x-3">
                <div className="w-6 h-6 rounded-full bg-blue-100 flex items-center justify-center flex-shrink-0 mt-1">
                  <span className="text-blue-600 text-sm">1</span>
                </div>
                <div>
                  <p className="font-medium text-gray-900">Check your inbox</p>
                  <p className="text-gray-600 text-sm">
                    Look for an email from MarketStack with subject "Reset Your Password"
                  </p>
                </div>
              </div>
              
              <div className="flex items-start space-x-3">
                <div className="w-6 h-6 rounded-full bg-blue-100 flex items-center justify-center flex-shrink-0 mt-1">
                  <span className="text-blue-600 text-sm">2</span>
                </div>
                <div>
                  <p className="font-medium text-gray-900">Click the reset link</p>
                  <p className="text-gray-600 text-sm">
                    The link will expire in 1 hour for security
                  </p>
                </div>
              </div>
              
              <div className="flex items-start space-x-3">
                <div className="w-6 h-6 rounded-full bg-blue-100 flex items-center justify-center flex-shrink-0 mt-1">
                  <span className="text-blue-600 text-sm">3</span>
                </div>
                <div>
                  <p className="font-medium text-gray-900">Create new password</p>
                  <p className="text-gray-600 text-sm">
                    Choose a strong password you haven't used before
                  </p>
                </div>
              </div>
            </div>
            
            <div className="mt-8 pt-6 border-t">
              <p className="text-sm text-gray-600 mb-4">
                Didn't receive the email? Check your spam folder or try again.
              </p>
              
              <div className="flex gap-4">
                <button
                  onClick={() => setEmailSent(false)}
                  className="flex-1 btn-secondary py-3"
                >
                  Try Another Email
                </button>
                <button
                  onClick={handleSubmit}
                  disabled={isLoading}
                  className="flex-1 btn-primary py-3"
                >
                  {isLoading ? 'Resending...' : 'Resend Email'}
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-[80vh] flex items-center justify-center py-12">
      <div className="max-w-md w-full">
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">
            Forgot Password?
          </h1>
          <p className="text-gray-600">
            Enter your email to reset your password
          </p>
        </div>

        <div className="card">
          <form onSubmit={handleSubmit} className="space-y-6">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Email Address
              </label>
              <div className="relative">
                <FiMail className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="input-field pl-10"
                  placeholder="your@email.com"
                />
              </div>
            </div>

            {error && (
              <div className="bg-red-50 p-4 rounded-lg flex items-start space-x-3">
                <FiAlertCircle className="w-5 h-5 text-red-600 flex-shrink-0 mt-0.5" />
                <p className="text-red-700 text-sm">{error}</p>
              </div>
            )}

            <button
              type="submit"
              disabled={isLoading}
              className="w-full btn-primary py-3 flex items-center justify-center"
            >
              {isLoading ? (
                <>
                  <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white mr-2"></div>
                  Sending Reset Link...
                </>
              ) : (
                'Send Reset Link'
              )}
            </button>

            <div className="text-center">
              <Link
                to="/login"
                className="text-primary-600 hover:text-primary-700 font-medium"
              >
                Back to Login
              </Link>
            </div>
          </form>
        </div>

        <div className="mt-8 card bg-blue-50">
          <h3 className="font-semibold text-blue-800 mb-3">🔒 Password Reset Process</h3>
          <ul className="text-blue-700 text-sm space-y-2">
            <li>• You'll receive an email with a reset link</li>
            <li>• The link expires in 1 hour for security</li>
            <li>• Create a strong, unique password</li>
            <li>• You'll be logged out of all devices after reset</li>
          </ul>
        </div>
      </div>
    </div>
  );
};

export default ForgotPassword;