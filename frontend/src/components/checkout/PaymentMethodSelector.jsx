import React, { useState, useEffect } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { getPaymentMethods } from '../../store/slices/orderSlice.js';
import { FiCreditCard, FiSmartphone, FiPackage, FiGlobe, FiShield, FiDollarSign, FiBriefcase } from 'react-icons/fi';

const PaymentMethodSelector = ({ 
  selectedMethod, 
  onSelect, 
  currency = 'PKR', // ✅ CHANGED: Default to PKR
  testMode = false
}) => {
  const dispatch = useDispatch();
  const { paymentMethods, loading } = useSelector((state) => state.order);

  useEffect(() => {
    dispatch(getPaymentMethods(currency));
  }, [dispatch, currency]);

  // Get frontend config
  const frontendConfig = {
    enableStripe: import.meta.env.VITE_ENABLE_STRIPE === 'true',
    enableRazorpay: import.meta.env.VITE_ENABLE_RAZORPAY === 'true',
    enablePaypal: import.meta.env.VITE_ENABLE_PAYPAL === 'true',
    enableCOD: import.meta.env.VITE_ENABLE_COD === 'true',
    testMode: import.meta.env.VITE_TEST_MODE === 'true'
  };

  // ✅ FIXED: Get currency symbol
  const getCurrencySymbol = (curr) => {
    switch (curr.toUpperCase()) {
      case 'PKR':
        return 'Rs.';
      case 'INR':
        return '₹';
      case 'USD':
        return '$';
      case 'EUR':
        return '€';
      default:
        return 'Rs.';
    }
  };

  const currencySymbol = getCurrencySymbol(currency);

  const methods = [
    {
      id: 'stripe',
      name: 'Credit/Debit Card',
      icon: <FiCreditCard className="w-5 h-5" />,
      description: 'Visa, Mastercard, Amex, Discover',
      supported: frontendConfig.enableStripe,
      testMode: frontendConfig.testMode,
      iconColor: 'text-purple-600',
      bgColor: 'bg-purple-50',
      note: currency === 'PKR' ? 'International cards accepted' : ''
    },
    {
      id: 'razorpay',
      name: 'UPI & Wallets',
      icon: <FiSmartphone className="w-5 h-5" />,
      description: 'Google Pay, PhonePe, Paytm, UPI',
      // ✅ FIXED: Now support PKR and INR
      supported: frontendConfig.enableRazorpay && (currency === 'PKR' || currency === 'INR'),
      testMode: frontendConfig.testMode,
      iconColor: 'text-blue-600',
      bgColor: 'bg-blue-50',
      note: currency === 'PKR' ? 'Popular in Pakistan' : ''
    },
    {
      id: 'netbanking',
      name: 'Net Banking',
      icon: <FiBriefcase className="w-5 h-5" />,
      description: 'All major banks',
      // ✅ FIXED: Support for PKR and INR
      supported: currency === 'PKR' || currency === 'INR',
      testMode: false,
      iconColor: 'text-green-600',
      bgColor: 'bg-green-50',
      note: currency === 'PKR' ? 'Pakistani banks' : 'Indian banks'
    },
    {
      id: 'paypal',
      name: 'PayPal',
      icon: <FiGlobe className="w-5 h-5" />,
      description: 'International payments',
      // ✅ FIXED: Support for all currencies
      supported: frontendConfig.enablePaypal,
      testMode: frontendConfig.testMode,
      iconColor: 'text-blue-500',
      bgColor: 'bg-blue-50',
      note: 'Global payments'
    },
    {
      id: 'cod',
      name: 'Cash on Delivery',
      icon: <FiPackage className="w-5 h-5" />,
      description: 'Pay when you receive',
      supported: frontendConfig.enableCOD,
      testMode: false,
      // ✅ FIXED: PKR amount
      note: `Available for orders above ${currencySymbol}500`,
      iconColor: 'text-orange-600',
      bgColor: 'bg-orange-50'
    },
    {
      id: 'jazzcash',
      name: 'JazzCash',
      icon: <FiSmartphone className="w-5 h-5" />,
      description: 'Mobile wallet & OTC',
      // ✅ ADDED: Pakistan-specific payment method
      supported: currency === 'PKR' && frontendConfig.enableCOD,
      testMode: false,
      note: 'Popular in Pakistan',
      iconColor: 'text-purple-700',
      bgColor: 'bg-purple-50'
    },
    {
      id: 'easypaisa',
      name: 'EasyPaisa',
      icon: <FiSmartphone className="w-5 h-5" />,
      description: 'Mobile wallet & OTC',
      // ✅ ADDED: Pakistan-specific payment method
      supported: currency === 'PKR' && frontendConfig.enableCOD,
      testMode: false,
      note: 'Popular in Pakistan',
      iconColor: 'text-green-700',
      bgColor: 'bg-green-50'
    }
  ];

  if (loading) {
    return (
      <div className="flex justify-center items-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-lg shadow-md p-6">
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-2xl font-bold text-gray-900">Select Payment Method</h2>
        <div className="flex items-center space-x-2">
          {testMode && (
            <span className="px-3 py-1 bg-yellow-100 text-yellow-800 text-sm font-medium rounded-full">
              TEST MODE
            </span>
          )}
          <span className="px-3 py-1 bg-gray-100 text-gray-800 text-sm font-medium rounded-full">
            Currency: {currency} ({currencySymbol})
          </span>
        </div>
      </div>
      
      <div className="space-y-4">
        {methods
          .filter(method => method.supported)
          .map((method) => (
          <div
            key={method.id}
            className={`border rounded-lg p-4 cursor-pointer transition-all duration-200
              ${selectedMethod === method.id
                ? 'border-primary-600 bg-primary-50'
                : 'border-gray-200 hover:border-gray-300'
              }
            `}
            onClick={() => onSelect(method.id)}
          >
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-4">
                <div className={`w-10 h-10 rounded-full flex items-center justify-center ${method.bgColor}`}>
                  <div className={method.iconColor}>
                    {method.icon}
                  </div>
                </div>
                <div>
                  <div className="flex items-center">
                    <h3 className="font-semibold text-gray-900">{method.name}</h3>
                    {method.testMode && (
                      <span className="ml-2 px-2 py-1 bg-yellow-100 text-yellow-800 text-xs font-medium rounded">
                        TEST
                      </span>
                    )}
                  </div>
                  <p className="text-sm text-gray-600">{method.description}</p>
                  {method.note && (
                    <p className="text-xs text-gray-500 mt-1">{method.note}</p>
                  )}
                </div>
              </div>
              <div className="flex items-center">
                <div
                  className={`w-6 h-6 rounded-full border-2 flex items-center justify-center
                    ${selectedMethod === method.id
                      ? 'border-primary-600 bg-primary-600'
                      : 'border-gray-300'
                    }`}
                >
                  {selectedMethod === method.id && (
                    <div className="w-2 h-2 rounded-full bg-white"></div>
                  )}
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Security Note */}
      <div className="mt-8 p-4 bg-green-50 border border-green-200 rounded-lg">
        <div className="flex items-start">
          <FiShield className="w-5 h-5 text-green-600 mr-3 mt-0.5 flex-shrink-0" />
          <div>
            <h4 className="font-medium text-green-800">Secure Payment</h4>
            <p className="text-sm text-green-700 mt-1">
              Your payment information is encrypted and secure. We never store your card details.
            </p>
            {currency === 'PKR' && (
              <p className="text-xs text-green-600 mt-2">
                🇵🇰 Pakistan Payments: Supporting local payment methods for your convenience
              </p>
            )}
            {testMode && (
              <p className="text-xs text-green-600 mt-2">
                💳 Test Mode: Use test card numbers for payment simulation
              </p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default PaymentMethodSelector;