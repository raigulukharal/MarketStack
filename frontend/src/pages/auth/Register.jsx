import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import {
  FiUser,
  FiMail,
  FiLock,
  FiPhone,
  FiCheckCircle
} from 'react-icons/fi';
import { toast } from 'react-hot-toast';
import {
  register,
  clearError,
  clearSuccess
} from '../../store/slices/authSlice';
import { APP_MESSAGES } from '../../constants/messages';
import { ROUTES } from '../../constants/routes';

const Register = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const { isLoading, error, success, user } = useSelector(
    (state) => state.auth
  );

  const [registrationComplete, setRegistrationComplete] = useState(false);

  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    confirmPassword: '',
    phone: '',
  });

  const [errors, setErrors] = useState({});

  /* ================= ERROR HANDLING ================= */
  useEffect(() => {
    if (error) {
      if (typeof error === 'object' && error.errors) {
        toast.error(Object.values(error.errors)[0]);
      } else {
        toast.error(error);
      }
      dispatch(clearError());
    }
  }, [error, dispatch]);

  /* ================= SUCCESS HANDLING ================= */
  useEffect(() => {
    if (success && user) {
      toast.success(APP_MESSAGES.REGISTER_SUCCESS);
      setRegistrationComplete(true);
      dispatch(clearSuccess());

      setFormData({
        name: '',
        email: '',
        password: '',
        confirmPassword: '',
        phone: '',
      });
    }
  }, [success, user, dispatch]);

  /* ================= FORM HANDLERS ================= */
  const handleChange = (e) => {
    const { name, value } = e.target;

    setFormData((prev) => ({ ...prev, [name]: value }));

    if (errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: '' }));
    }
  };

  const validateForm = () => {
    const newErrors = {};

    if (!formData.name.trim()) newErrors.name = 'Name is required';

    if (!formData.email.trim())
      newErrors.email = 'Email is required';
    else if (!/\S+@\S+\.\S+/.test(formData.email))
      newErrors.email = 'Invalid email';

    if (!formData.password)
      newErrors.password = 'Password is required';
    else if (formData.password.length < 6)
      newErrors.password = 'Minimum 6 characters';

    if (formData.password !== formData.confirmPassword)
      newErrors.confirmPassword = 'Passwords do not match';

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!validateForm()) {
      toast.error(APP_MESSAGES.VALIDATION_ERROR);
      return;
    }

    const payload = {
      name: formData.name,
      email: formData.email,
      password: formData.password,
      phone: formData.phone || '',
      role: 'customer',
    };

    dispatch(register(payload));
  };

  /* ================= SUCCESS SCREEN ================= */
  if (registrationComplete) {
    return (
      <div className="min-h-[80vh] flex items-center justify-center py-12">
        <div className="max-w-md w-full card text-center">
          <div className="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-6">
            <FiCheckCircle className="w-10 h-10 text-green-600" />
          </div>

          <h1 className="text-3xl font-bold mb-3">
            🎉 Registration Successful!
          </h1>

          <p className="text-gray-600 mb-6">
            {user?.emailVerified
              ? 'Your email is verified. You can login now.'
              : 'Please verify your email to activate your account.'}
          </p>

          <div className="bg-blue-50 p-4 rounded-lg text-sm text-blue-700 mb-6">
            <p>📧 Check your inbox for verification email</p>
            <p>🔗 Click the link to verify</p>
          </div>

          <div className="space-y-4">
            <button
              onClick={() => navigate(ROUTES.LOGIN)}
              className="w-full btn-primary"
            >
              Go to Login
            </button>

            {!user?.emailVerified && (
              <button
                onClick={() => navigate('/verify-email/resend')}
                className="w-full btn-secondary"
              >
                Resend Verification Email
              </button>
            )}

            <button
              onClick={() => setRegistrationComplete(false)}
              className="text-sm text-primary-600"
            >
              Register another account
            </button>
          </div>
        </div>
      </div>
    );
  }

  /* ================= REGISTER FORM ================= */
  return (
    <div className="min-h-[80vh] flex items-center justify-center py-12">
      <div className="max-w-md w-full">
        <div className="text-center mb-6">
          <h1 className="text-3xl font-bold">Create Customer Account</h1>
          <p className="text-gray-600">
            Register as a customer. Vendor option available later.
          </p>
        </div>

        <div className="card">
          <form onSubmit={handleSubmit} className="space-y-6">
            {/* Name */}
            <Input
              label="Full Name"
              icon={<FiUser />}
              name="name"
              value={formData.name}
              onChange={handleChange}
              error={errors.name}
            />

            {/* Email */}
            <Input
              label="Email"
              icon={<FiMail />}
              name="email"
              type="email"
              value={formData.email}
              onChange={handleChange}
              error={errors.email}
            />

            {/* Phone */}
            <Input
              label="Phone (Optional)"
              icon={<FiPhone />}
              name="phone"
              value={formData.phone}
              onChange={handleChange}
            />

            {/* Password */}
            <Input
              label="Password"
              icon={<FiLock />}
              name="password"
              type="password"
              value={formData.password}
              onChange={handleChange}
              error={errors.password}
            />

            {/* Confirm Password */}
            <Input
              label="Confirm Password"
              icon={<FiLock />}
              name="confirmPassword"
              type="password"
              value={formData.confirmPassword}
              onChange={handleChange}
              error={errors.confirmPassword}
            />

            <button
              type="submit"
              disabled={isLoading}
              className="w-full btn-primary py-3"
            >
              {isLoading ? 'Creating Account...' : 'Create Account'}
            </button>

            <p className="text-center text-gray-600">
              Already have an account?{' '}
              <Link to={ROUTES.LOGIN} className="text-primary-600">
                Sign In
              </Link>
            </p>
          </form>
        </div>
      </div>
    </div>
  );
};

/* ================= REUSABLE INPUT ================= */
const Input = ({ label, icon, error, ...props }) => (
  <div>
    <label className="block text-sm font-medium mb-2">{label}</label>
    <div className="relative">
      <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400">
        {icon}
      </span>
      <input
        {...props}
        className={`input-field pl-10 ${error ? 'border-red-500' : ''}`}
      />
    </div>
    {error && <p className="text-sm text-red-600 mt-1">{error}</p>}
  </div>
);

export default Register;
