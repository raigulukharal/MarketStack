import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { FiCheckCircle, FiAlertCircle, FiMail } from 'react-icons/fi';
import { toast } from 'react-hot-toast';
import { useDispatch } from 'react-redux';
import { getCurrentUser } from '../../store/slices/authSlice.js';
import axiosInstance from '../../services/api/axiosConfig.js';
import { API_ENDPOINTS } from '../../services/api/endpoints.js';

const VerifyEmail = () => {
  const { token } = useParams();
  const navigate = useNavigate();
  const dispatch = useDispatch();

  const [isVerifying, setIsVerifying] = useState(true);
  const [verificationSuccess, setVerificationSuccess] = useState(false);
  const [userEmail, setUserEmail] = useState('');

  useEffect(() => {
    const verifyEmail = async () => {
      try {
        const response = await axiosInstance.get(
          API_ENDPOINTS.AUTH.VERIFY_EMAIL.replace(':token', token)
        );

        if (response.data.success) {
          setVerificationSuccess(true);
          setUserEmail(response.data.user.email);
          toast.success('Email verified successfully');

          // Refresh redux user
          dispatch(getCurrentUser());

          // Redirect after success
          setTimeout(() => {
            navigate('/login');
          }, 4000);
        } else {
          toast.error(response.data.message || 'Verification failed');
        }
      } catch (error) {
        toast.error(
          error.response?.data?.message || 'Invalid or expired verification link'
        );
      } finally {
        setIsVerifying(false);
      }
    };

    if (token) verifyEmail();
    else setIsVerifying(false);
  }, [token, navigate, dispatch]);

  const handleResendVerification = async () => {
    try {
      const res = await axiosInstance.post(
        API_ENDPOINTS.AUTH.SEND_VERIFICATION
      );
      if (res.data.success) {
        toast.success('Verification email sent');
      }
    } catch {
      toast.error('Please login to resend verification email');
      navigate('/login');
    }
  };

  /* ---------------- LOADING ---------------- */
  if (isVerifying) {
    return (
      <div className="min-h-[80vh] flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin h-12 w-12 border-b-2 border-primary-600 rounded-full mx-auto" />
          <p className="mt-4 text-gray-600">Verifying your email...</p>
        </div>
      </div>
    );
  }

  /* ---------------- SUCCESS ---------------- */
  if (verificationSuccess) {
    return (
      <div className="min-h-[80vh] flex items-center justify-center py-12">
        <div className="max-w-md w-full text-center">
          <div className="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-6">
            <FiCheckCircle className="w-10 h-10 text-green-600" />
          </div>

          <h1 className="text-3xl font-bold mb-4">Email Verified ✅</h1>
          <p className="text-gray-600 mb-2">
            Your account has been activated
          </p>
          <p className="text-sm text-gray-500 mb-6">
            {userEmail}
          </p>

          <p className="text-sm text-gray-500 mb-6">
            Redirecting to login in 4 seconds...
          </p>

          <Link to="/login" className="btn-primary block py-3">
            Go to Login Now
          </Link>
        </div>
      </div>
    );
  }

  /* ---------------- FAILED ---------------- */
  return (
    <div className="min-h-[80vh] flex items-center justify-center py-12">
      <div className="max-w-md w-full">
        <div className="text-center mb-8">
          <FiAlertCircle className="w-16 h-16 text-red-600 mx-auto mb-4" />
          <h1 className="text-3xl font-bold mb-3">Verification Failed</h1>
          <p className="text-gray-600">
            This verification link is invalid or expired
          </p>
        </div>

        <div className="space-y-4">
          <button
            onClick={handleResendVerification}
            className="w-full btn-primary py-3"
          >
            Resend Verification Email
          </button>

          <Link
            to="/login"
            className="block w-full btn-secondary py-3 text-center"
          >
            Go to Login
          </Link>
        </div>
      </div>
    </div>
  );
};

export default VerifyEmail;
