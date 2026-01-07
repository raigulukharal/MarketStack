import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { FiMail, FiCheckCircle } from 'react-icons/fi';
import { toast } from 'react-hot-toast';
import axiosInstance from '../../services/api/axiosConfig.js';
import { API_ENDPOINTS } from '../../services/api/endpoints.js';

const ResendVerification = () => {
  const navigate = useNavigate();
  const [isLoading, setIsLoading] = useState(false);
  const [emailSent, setEmailSent] = useState(false);

  const handleResend = async () => {
    setIsLoading(true);
    try {
      const response = await axiosInstance.post(API_ENDPOINTS.AUTH.SEND_VERIFICATION);
      
      if (response.data.success) {
        setEmailSent(true);
        toast.success('Verification email sent! Check your inbox.');
      } else {
        toast.error('Failed to send verification email');
      }
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to send verification email');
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
              📧 Email Sent!
            </h1>
            <p className="text-gray-600">
              Verification email has been sent to your inbox.
            </p>
          </div>

          <div className="card">
            <div className="space-y-4">
              <p className="text-gray-700">
                Please check your email and click the verification link.
              </p>
              
              <button
                onClick={() => navigate('/profile')}
                className="w-full btn-primary py-3"
              >
                Go to Profile
              </button>
              
              <button
                onClick={() => setEmailSent(false)}
                className="w-full btn-secondary py-3"
              >
                Send Again
              </button>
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
          <div className="w-20 h-20 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-6">
            <FiMail className="w-10 h-10 text-blue-600" />
          </div>
          <h1 className="text-3xl font-bold text-gray-900 mb-4">
            Resend Verification Email
          </h1>
          <p className="text-gray-600">
            Need another verification email? We'll send it to you.
          </p>
        </div>

        <div className="card">
          <div className="space-y-6">
            <p className="text-gray-700">
              Click the button below to resend the verification email to your registered email address.
            </p>
            
            <button
              onClick={handleResend}
              disabled={isLoading}
              className="w-full btn-primary py-3 flex items-center justify-center"
            >
              {isLoading ? (
                <>
                  <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white mr-2"></div>
                  Sending...
                </>
              ) : (
                'Resend Verification Email'
              )}
            </button>
            
            <div className="text-center">
              <button
                onClick={() => navigate('/profile')}
                className="text-primary-600 hover:text-primary-700"
              >
                Back to Profile
              </button>
            </div>
          </div>
        </div>

        <div className="mt-8 card bg-blue-50">
          <h3 className="font-semibold text-blue-800 mb-3">📧 Email Tips</h3>
          <ul className="text-blue-700 text-sm space-y-2">
            <li>• Check your spam or junk folder</li>
            <li>• Make sure you're checking the correct email</li>
            <li>• Wait a few minutes for the email to arrive</li>
            <li>• Contact support if you continue having issues</li>
          </ul>
        </div>
      </div>
    </div>
  );
};

export default ResendVerification;