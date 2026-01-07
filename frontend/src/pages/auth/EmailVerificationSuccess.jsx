import React, { useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { FiCheckCircle, FiMail, FiLogIn } from 'react-icons/fi';
import { useSelector } from 'react-redux';

const EmailVerificationSuccess = () => {
  const navigate = useNavigate();
  const { user } = useSelector((state) => state.auth);

  useEffect(() => {
    // Auto-redirect to dashboard after 5 seconds
    const timer = setTimeout(() => {
      navigate('/');
    }, 5000);

    return () => clearTimeout(timer);
  }, [navigate]);

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 py-12 px-4">
      <div className="max-w-md w-full">
        <div className="text-center mb-8">
          <div className="w-24 h-24 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-6">
            <FiCheckCircle className="w-12 h-12 text-green-600" />
          </div>
          
          <h1 className="text-4xl font-bold text-gray-900 mb-4">
            ✅ Email Verified!
          </h1>
          
          <p className="text-lg text-gray-600 mb-2">
            Congratulations, {user?.name || 'User'}!
          </p>
          <p className="text-gray-500">
            Your email has been successfully verified.
          </p>
        </div>

        <div className="card mb-8">
          <div className="space-y-6">
            <div className="flex items-start space-x-4">
              <div className="w-10 h-10 bg-blue-100 rounded-full flex items-center justify-center flex-shrink-0">
                <FiCheckCircle className="w-5 h-5 text-blue-600" />
              </div>
              <div>
                <h3 className="font-semibold text-gray-900">Account Fully Activated</h3>
                <p className="text-gray-600 text-sm mt-1">
                  You now have access to all MarketStack features.
                </p>
              </div>
            </div>

            <div className="flex items-start space-x-4">
              <div className="w-10 h-10 bg-green-100 rounded-full flex items-center justify-center flex-shrink-0">
                <FiMail className="w-5 h-5 text-green-600" />
              </div>
              <div>
                <h3 className="font-semibold text-gray-900">Secure Account</h3>
                <p className="text-gray-600 text-sm mt-1">
                  Your account is more secure with verified email.
                </p>
              </div>
            </div>

            <div className="flex items-start space-x-4">
              <div className="w-10 h-10 bg-purple-100 rounded-full flex items-center justify-center flex-shrink-0">
                <FiLogIn className="w-5 h-5 text-purple-600" />
              </div>
              <div>
                <h3 className="font-semibold text-gray-900">Ready to Explore</h3>
                <p className="text-gray-600 text-sm mt-1">
                  Start shopping or set up your vendor store.
                </p>
              </div>
            </div>
          </div>
        </div>

        <div className="space-y-4">
          <button
            onClick={() => navigate('/')}
            className="w-full btn-primary py-3 text-lg"
          >
            Go to Dashboard
          </button>
          
          <button
            onClick={() => navigate('/profile')}
            className="w-full btn-secondary py-3"
          >
            Complete Your Profile
          </button>
          
          <div className="text-center mt-6">
            <p className="text-sm text-gray-500">
              Redirecting to dashboard in <span className="font-bold">5 seconds</span>...
            </p>
            <Link
              to="/login"
              className="inline-block mt-2 text-primary-600 hover:text-primary-700 text-sm"
            >
              Or go to Login
            </Link>
          </div>
        </div>

        <div className="mt-8 text-center">
          <p className="text-sm text-gray-500">
            Need help? <Link to="/support" className="text-primary-600 hover:underline">Contact Support</Link>
          </p>
        </div>
      </div>
    </div>
  );
};

export default EmailVerificationSuccess;