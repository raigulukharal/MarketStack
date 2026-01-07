import React, { useState, useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useForm } from 'react-hook-form';
import { FiBriefcase, FiMail, FiPhone, FiMapPin, FiFileText, FiX, FiCheck } from 'react-icons/fi';
import { toast } from 'react-hot-toast';
import { requestVendorRole, clearError, clearSuccess } from '../../store/slices/authSlice.js';

const businessTypes = [
  'Fashion & Clothing',
  'Electronics & Gadgets', 
  'Mobile Phones & Accessories',
  'Shoes & Footwear',
  'Home & Kitchen',
  'Beauty & Personal Care',
  'Sports & Fitness',
  'Books & Stationery',
  'Toys & Games',
  'Jewellery & Accessories',
  'Food & Beverages',
  'Automotive',
  'Health & Wellness',
  'Pet Supplies',
  'Other'
];

const VendorRequestForm = ({ onClose }) => {
  const dispatch = useDispatch();
  const { isLoading, error, success } = useSelector((state) => state.auth);
  const [selectedBusinessType, setSelectedBusinessType] = useState('');

  const {
    register,
    handleSubmit,
    formState: { errors },
    setValue,
    watch,
    reset,
  } = useForm({
    defaultValues: {
      businessName: '',
      businessEmail: '',
      businessPhone: '',
      businessAddress: '',
      businessType: '',
      taxId: '',
      description: '',
    },
  });

  // Business type select karne ka handler
  const handleBusinessTypeSelect = (type) => {
    setSelectedBusinessType(type);
    setValue('businessType', type, { shouldValidate: true });
    console.log('Selected business type:', type);
  };

  // Form submit handler
  const onSubmit = async (data) => {
    try {
      console.log('=== FORM SUBMISSION DEBUG ===');
      console.log('Selected business type:', selectedBusinessType);
      console.log('Form data before:', data);
      
      // Ensure businessType is included in the submitted data
      const formData = {
        ...data,
        businessType: selectedBusinessType,
      };
      
      console.log('Form data after:', formData);
      console.log('=== END DEBUG ===');
      
      await dispatch(requestVendorRole(formData)).unwrap();
      toast.success('Vendor request submitted successfully!');
      if (onClose) onClose();
    } catch (error) {
      console.error('Form submission error:', error);
      toast.error(error || 'Failed to submit vendor request');
    }
  };

  // Clear errors and success messages
  useEffect(() => {
    if (error) {
      toast.error(error);
      dispatch(clearError());
    }
    if (success) {
      toast.success(success);
      dispatch(clearSuccess());
    }
  }, [error, success, dispatch]);

  // Form reset on close
  useEffect(() => {
    return () => {
      reset();
    };
  }, [reset]);

  // Monitor businessType changes
  useEffect(() => {
    const subscription = watch((value, { name }) => {
      if (name === 'businessType') {
        console.log('Business type changed to:', value.businessType);
      }
    });
    return () => subscription.unsubscribe();
  }, [watch]);

  return (
    <div className="bg-white rounded-lg shadow-xl max-w-3xl mx-auto p-6 relative">
      {/* Close Button */}
      {onClose && (
        <button
          onClick={onClose}
          className="absolute top-4 right-4 text-gray-400 hover:text-gray-600"
          disabled={isLoading}
        >
          <FiX className="w-6 h-6" />
        </button>
      )}

      {/* Header */}
      <div className="text-center mb-8">
        <div className="w-16 h-16 bg-gradient-to-r from-primary-500 to-purple-500 rounded-full flex items-center justify-center mx-auto mb-4">
          <FiBriefcase className="w-8 h-8 text-white" />
        </div>
        <h2 className="text-2xl font-bold text-gray-900 mb-2">
          Apply as a Vendor 🚀
        </h2>
        <p className="text-gray-600">
          Start selling your products to thousands of customers
        </p>
      </div>

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
        {/* Business Name */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Store/Business Name *
          </label>
          <div className="relative">
            <FiBriefcase className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
            <input
              type="text"
              {...register('businessName', { 
                required: 'Business name is required',
                minLength: { value: 3, message: 'Minimum 3 characters required' }
              })}
              className={`w-full pl-10 pr-3 py-3 border rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500 ${
                errors.businessName ? 'border-red-500' : 'border-gray-300'
              }`}
              placeholder="e.g., Fashion Store, Electronics Hub"
              disabled={isLoading}
            />
          </div>
          {errors.businessName && (
            <p className="mt-1 text-sm text-red-600">{errors.businessName.message}</p>
          )}
        </div>

        {/* Business Type Selection */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            What do you want to sell? *
          </label>
          <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
            {businessTypes.map((type) => (
              <button
                key={type}
                type="button"
                onClick={() => handleBusinessTypeSelect(type)}
                className={`px-4 py-3 rounded-lg border text-sm font-medium transition-all flex items-center justify-center ${
                  selectedBusinessType === type
                    ? 'bg-primary-50 border-primary-500 text-primary-700'
                    : 'bg-white border-gray-300 text-gray-700 hover:bg-gray-50'
                }`}
              >
                {selectedBusinessType === type && (
                  <FiCheck className="w-4 h-4 mr-2" />
                )}
                {type}
              </button>
            ))}
          </div>
          <input
            type="hidden"
            {...register('businessType', { 
              required: 'Please select what you want to sell',
              validate: (value) => value !== '' || 'Business type is required'
            })}
          />
          {errors.businessType && (
            <p className="mt-1 text-sm text-red-600">{errors.businessType.message}</p>
          )}
          <p className="mt-2 text-sm text-gray-500">
            Currently selected: <span className="font-medium text-primary-600">{selectedBusinessType || 'None'}</span>
          </p>
        </div>

        {/* Contact Information - 2 columns */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Business Email */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Business Email *
            </label>
            <div className="relative">
              <FiMail className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
              <input
                type="email"
                {...register('businessEmail', { 
                  required: 'Business email is required',
                  pattern: {
                    value: /\S+@\S+\.\S+/,
                    message: 'Please enter a valid email address'
                  }
                })}
                className={`w-full pl-10 pr-3 py-3 border rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500 ${
                  errors.businessEmail ? 'border-red-500' : 'border-gray-300'
                }`}
                placeholder="contact@yourstore.com"
                disabled={isLoading}
              />
            </div>
            {errors.businessEmail && (
              <p className="mt-1 text-sm text-red-600">{errors.businessEmail.message}</p>
            )}
          </div>

          {/* Business Phone */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Business Phone *
            </label>
            <div className="relative">
              <FiPhone className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
              <input
                type="tel"
                {...register('businessPhone', { 
                  required: 'Phone number is required',
                  pattern: {
                    value: /^[0-9]{10,15}$/,
                    message: 'Please enter a valid phone number'
                  }
                })}
                className={`w-full pl-10 pr-3 py-3 border rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500 ${
                  errors.businessPhone ? 'border-red-500' : 'border-gray-300'
                }`}
                placeholder="9876543210"
                disabled={isLoading}
              />
            </div>
            {errors.businessPhone && (
              <p className="mt-1 text-sm text-red-600">{errors.businessPhone.message}</p>
            )}
          </div>
        </div>

        {/* Business Address */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Business Address *
          </label>
          <div className="relative">
            <FiMapPin className="absolute left-3 top-4 text-gray-400 w-5 h-5" />
            <textarea
              {...register('businessAddress', { 
                required: 'Business address is required',
                minLength: { value: 10, message: 'Please provide complete address' }
              })}
              className={`w-full pl-10 pr-3 py-3 border rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500 min-h-[100px] ${
                errors.businessAddress ? 'border-red-500' : 'border-gray-300'
              }`}
              placeholder="Complete business address with city and pincode"
              rows="3"
              disabled={isLoading}
            />
          </div>
          {errors.businessAddress && (
            <p className="mt-1 text-sm text-red-600">{errors.businessAddress.message}</p>
          )}
        </div>

        {/* Tax ID / GST */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            GST Number (Optional)
          </label>
          <div className="relative">
            <FiFileText className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
            <input
              type="text"
              {...register('taxId')}
              className="w-full pl-10 pr-3 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
              placeholder="22AAAAA0000A1Z5"
              disabled={isLoading}
            />
          </div>
          <p className="mt-1 text-sm text-gray-500">
            Required for businesses with turnover above ₹20 lakhs
          </p>
        </div>

        {/* Business Description */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Tell us about your business *
          </label>
          <textarea
            {...register('description', { 
              required: 'Business description is required',
              minLength: { value: 50, message: 'Please provide at least 50 characters' },
              maxLength: { value: 2000, message: 'Description should not exceed 2000 characters' }
            })}
            className={`w-full px-3 py-3 border rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500 min-h-[120px] ${
              errors.description ? 'border-red-500' : 'border-gray-300'
            }`}
            placeholder="Describe your products, experience, target customers, and why you want to sell on MarketStack..."
            rows="4"
            disabled={isLoading}
          />
          <div className="flex justify-between mt-1">
            {errors.description ? (
              <p className="text-sm text-red-600">{errors.description.message}</p>
            ) : (
              <p className="text-sm text-gray-500">
                Minimum 50 characters recommended
              </p>
            )}
            <p className="text-sm text-gray-500">
              {watch('description')?.length || 0} characters
            </p>
          </div>
        </div>

        {/* Terms & Conditions */}
        <div className="flex items-start">
          <input
            type="checkbox"
            id="terms"
            {...register('terms', { 
              required: 'You must agree to the terms and conditions' 
            })}
            className="h-4 w-4 text-primary-600 mt-1"
            disabled={isLoading}
          />
          <label htmlFor="terms" className="ml-3 text-sm text-gray-700">
            I agree to the{' '}
            <a href="/terms" className="text-primary-600 hover:text-primary-800">
              Terms and Conditions
            </a>{' '}
            and{' '}
            <a href="/privacy" className="text-primary-600 hover:text-primary-800">
              Privacy Policy
            </a>. I confirm that I have the right to sell the products listed.
          </label>
        </div>
        {errors.terms && (
          <p className="mt-1 text-sm text-red-600">{errors.terms.message}</p>
        )}

        {/* Form Actions */}
        <div className="flex gap-4 pt-4 border-t">
          {onClose && (
            <button
              type="button"
              onClick={onClose}
              className="flex-1 px-6 py-3 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 disabled:opacity-50"
              disabled={isLoading}
            >
              Cancel
            </button>
          )}
          <button
            type="submit"
            disabled={isLoading || !selectedBusinessType}
            className={`flex-1 px-6 py-3 text-white rounded-lg flex items-center justify-center ${
              isLoading || !selectedBusinessType
                ? 'bg-gray-400 cursor-not-allowed'
                : 'bg-gradient-to-r from-primary-600 to-purple-600 hover:from-primary-700 hover:to-purple-700'
            }`}
          >
            {isLoading ? (
              <>
                <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white mr-2"></div>
                Submitting Request...
              </>
            ) : (
              'Submit Vendor Application'
            )}
          </button>
        </div>

        {/* Help Text */}
        <div className="mt-4 p-4 bg-blue-50 rounded-lg">
          <h4 className="font-medium text-blue-800 mb-2">What happens after submission?</h4>
          <ul className="text-sm text-blue-700 space-y-1">
            <li>✅ Our team reviews applications within 24-48 hours</li>
            <li>✅ You'll receive email notification about approval status</li>
            <li>✅ Once approved, you get immediate access to vendor dashboard</li>
            <li>✅ You can start adding products and manage your store</li>
          </ul>
        </div>
      </form>
    </div>
  );
};

export default VendorRequestForm;