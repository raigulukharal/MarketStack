import React, { useState } from 'react';
import { FiX, FiCreditCard, FiLock, FiCheckCircle, FiAlertCircle } from 'react-icons/fi';

const StripePaymentModal = ({
  isOpen,
  onClose,
  clientSecret,
  amount,
  currency = 'pkr', // ✅ CHANGED: Default to PKR
  onSuccess,
  onError,
  orderId
}) => {
  const [loading, setLoading] = useState(false);
  const [paymentStatus, setPaymentStatus] = useState(null);
  const [cardNumber, setCardNumber] = useState('');
  const [expiry, setExpiry] = useState('');
  const [cvc, setCvc] = useState('');
  const [error, setError] = useState('');

  // Test card data
  const testCards = {
    success: '4242424242424242',
    decline: '4000000000000002',
    auth_required: '4000002760003184',
    insufficient_funds: '4000000000009995'
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    // Validate inputs
    if (!cardNumber.trim()) {
      setError('Please enter card number');
      return;
    }
    
    if (!expiry.trim()) {
      setError('Please enter expiry date');
      return;
    }
    
    if (!cvc.trim()) {
      setError('Please enter CVC');
      return;
    }

    setLoading(true);
    setError('');

    // Simulate payment processing
    setTimeout(() => {
      const cleanedCard = cardNumber.replace(/\s/g, '');
      
      // Check which test card was used
      if (cleanedCard === testCards.success) {
        // Success
        const mockPaymentIntent = {
          id: `pi_test_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
          status: 'succeeded',
          amount: Math.round(amount * 100),
          currency: currency.toLowerCase(),
          client_secret: clientSecret || `pi_test_secret_${Math.random().toString(36).substr(2, 20)}`,
          payment_method: `pm_test_${Math.random().toString(36).substr(2, 9)}`,
          created: Math.floor(Date.now() / 1000)
        };
        
        setPaymentStatus('success');
        setLoading(false);
        
        // Call success callback after 1.5 seconds
        setTimeout(() => {
          onSuccess?.(mockPaymentIntent);
          onClose();
        }, 1500);
        
      } else if (cleanedCard === testCards.decline) {
        // Card declined
        setError('Your card was declined. Please try another card.');
        setLoading(false);
        onError?.('Card declined');
        
      } else if (cleanedCard === testCards.auth_required) {
        // 3D Secure required
        setError('This card requires 3D Secure authentication. Please use card 4242 4242 4242 4242 for testing.');
        setLoading(false);
        onError?.('3D Secure required');
        
      } else if (cleanedCard === testCards.insufficient_funds) {
        // Insufficient funds
        setError('Your card has insufficient funds. Please use card 4242 4242 4242 4242 for testing.');
        setLoading(false);
        onError?.('Insufficient funds');
        
      } else {
        // Invalid card
        setError('Invalid card number. Please use test card: 4242 4242 4242 4242');
        setLoading(false);
        onError?.('Invalid card');
      }
    }, 1500);
  };

  const handleCardNumberChange = (e) => {
    let value = e.target.value.replace(/\D/g, '');
    if (value.length > 16) value = value.slice(0, 16);
    
    // Add space after every 4 digits
    const formatted = value.replace(/(\d{4})(?=\d)/g, '$1 ');
    setCardNumber(formatted.trim());
    setError('');
  };

  const handleExpiryChange = (e) => {
    let value = e.target.value.replace(/\D/g, '');
    if (value.length > 4) value = value.slice(0, 4);
    
    // Add slash after MM
    if (value.length >= 2) {
      value = value.slice(0, 2) + '/' + value.slice(2);
    }
    setExpiry(value);
    setError('');
  };

  const handleCvcChange = (e) => {
    let value = e.target.value.replace(/\D/g, '');
    if (value.length > 3) value = value.slice(0, 3);
    setCvc(value);
    setError('');
  };

  const fillTestCard = (cardType) => {
    setCardNumber(testCards[cardType]);
    setExpiry('12/34');
    setCvc('123');
    setError('');
  };

  const formatCardNumber = (number) => {
    return number.replace(/(\d{4})/g, '$1 ').trim();
  };

  // ✅ FIXED: Get currency symbol and name
  const getCurrencyInfo = (curr) => {
    switch (curr.toLowerCase()) {
      case 'pkr':
        return { symbol: 'Rs.', name: 'PKR' };
      case 'inr':
        return { symbol: '₹', name: 'INR' };
      case 'usd':
        return { symbol: '$', name: 'USD' };
      default:
        return { symbol: 'Rs.', name: 'PKR' };
    }
  };

  const currencyInfo = getCurrencyInfo(currency);

  if (!isOpen) return null;

  return (
    <>
      {/* Overlay */}
      <div
        className="fixed inset-0 bg-black bg-opacity-50 z-50 transition-opacity"
        onClick={paymentStatus === 'success' ? null : onClose}
      />

      {/* Modal */}
      <div className="fixed inset-0 z-50 overflow-y-auto">
        <div className="flex min-h-full items-center justify-center p-4">
          <div className="relative bg-white rounded-2xl shadow-xl w-full max-w-md">
            {/* Header */}
            <div className="flex items-center justify-between p-6 border-b border-gray-200">
              <div className="flex items-center">
                <FiCreditCard className="w-6 h-6 text-primary-600 mr-3" />
                <h2 className="text-xl font-bold text-gray-900">
                  Secure Payment
                </h2>
              </div>
              <button
                onClick={onClose}
                className="p-2 hover:bg-gray-100 rounded-full transition-colors"
                disabled={paymentStatus === 'success' || loading}
              >
                <FiX className="w-5 h-5 text-gray-500" />
              </button>
            </div>

            {/* Content */}
            <div className="p-6">
              {paymentStatus === 'success' ? (
                <div className="text-center py-8">
                  <div className="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
                    <FiCheckCircle className="w-10 h-10 text-green-600" />
                  </div>
                  <h3 className="text-xl font-bold text-gray-900 mb-2">
                    Payment Successful!
                  </h3>
                  <p className="text-gray-600">
                    Your payment of {currencyInfo.symbol}{amount.toFixed(2)} has been processed.
                  </p>
                  <div className="mt-4 text-sm text-gray-500">
                    <p>Processing your order...</p>
                  </div>
                </div>
              ) : (
                <form onSubmit={handleSubmit} className="space-y-6">
                  {/* Amount Display */}
                  <div className="bg-gray-50 p-4 rounded-lg text-center">
                    <p className="text-sm text-gray-600">Total Amount</p>
                    {/* ✅ FIXED: PKR symbol */}
                    <p className="text-2xl font-bold text-gray-900">
                      {currencyInfo.symbol}{amount.toFixed(2)}
                    </p>
                    <p className="text-xs text-gray-500 mt-1">
                      Currency: {currencyInfo.name}
                    </p>
                    {orderId && (
                      <p className="text-xs text-gray-500 mt-1">
                        Order: #{orderId.slice(-8)}
                      </p>
                    )}
                  </div>

                  {/* Card Number */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Card Number
                    </label>
                    <input
                      type="text"
                      value={cardNumber}
                      onChange={handleCardNumberChange}
                      placeholder="4242 4242 4242 4242"
                      className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                      maxLength={19}
                      disabled={loading}
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    {/* Expiry */}
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Expiry (MM/YY)
                      </label>
                      <input
                        type="text"
                        value={expiry}
                        onChange={handleExpiryChange}
                        placeholder="12/34"
                        className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                        maxLength={5}
                        disabled={loading}
                      />
                    </div>

                    {/* CVC */}
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        CVC
                      </label>
                      <input
                        type="text"
                        value={cvc}
                        onChange={handleCvcChange}
                        placeholder="123"
                        className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                        maxLength={3}
                        disabled={loading}
                      />
                    </div>
                  </div>

                  {/* Test Card Buttons */}
                  <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
                    <p className="text-sm font-medium text-yellow-800 mb-2">
                      💳 Test Cards (Click to Auto-Fill)
                    </p>
                    <div className="grid grid-cols-1 gap-2">
                      <button
                        type="button"
                        onClick={() => fillTestCard('success')}
                        className="text-left p-2 bg-white border border-yellow-200 rounded hover:bg-yellow-50 transition-colors disabled:opacity-50"
                        disabled={loading}
                      >
                        <div className="flex items-center">
                          <div className="w-3 h-3 rounded-full bg-green-500 mr-2"></div>
                          <div>
                            <p className="text-sm font-medium">Success Card</p>
                            <p className="text-xs text-gray-600">4242 4242 4242 4242</p>
                          </div>
                        </div>
                      </button>
                      <button
                        type="button"
                        onClick={() => fillTestCard('decline')}
                        className="text-left p-2 bg-white border border-yellow-200 rounded hover:bg-yellow-50 transition-colors disabled:opacity-50"
                        disabled={loading}
                      >
                        <div className="flex items-center">
                          <div className="w-3 h-3 rounded-full bg-red-500 mr-2"></div>
                          <div>
                            <p className="text-sm font-medium">Decline Card</p>
                            <p className="text-xs text-gray-600">4000 0000 0000 0002</p>
                          </div>
                        </div>
                      </button>
                    </div>
                    <p className="text-xs text-yellow-700 mt-2">
                      Use <strong>12/34</strong> for expiry and <strong>123</strong> for CVC
                    </p>
                  </div>

                  {/* Error Message */}
                  {error && (
                    <div className="flex items-start text-sm text-red-600 bg-red-50 p-3 rounded-lg">
                      <FiAlertCircle className="w-5 h-5 mr-2 mt-0.5 flex-shrink-0" />
                      <span>{error}</span>
                    </div>
                  )}

                  {/* Security Info */}
                  <div className="flex items-center text-sm text-gray-600 bg-blue-50 p-3 rounded-lg">
                    <FiLock className="w-4 h-4 mr-2 text-blue-500 flex-shrink-0" />
                    <span>Your payment is secured with 256-bit SSL encryption</span>
                  </div>

                  {/* Action Buttons */}
                  <div className="flex space-x-3">
                    <button
                      type="button"
                      onClick={onClose}
                      className="flex-1 py-3 px-4 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50 transition-colors font-medium disabled:opacity-50 disabled:cursor-not-allowed"
                      disabled={loading}
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      disabled={loading || !cardNumber || !expiry || !cvc}
                      className="flex-1 py-3 px-4 bg-primary-600 text-white rounded-lg hover:bg-primary-700 transition-colors font-medium flex items-center justify-center disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      {loading ? (
                        <>
                          <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white mr-3"></div>
                          Processing...
                        </>
                      ) : (
                        <>
                          <FiCreditCard className="mr-2" />
                          Pay {currencyInfo.symbol}{amount.toFixed(2)}
                        </>
                      )}
                    </button>
                  </div>
                </form>
              )}
            </div>

            {/* Footer */}
            <div className="px-6 py-4 bg-gray-50 border-t border-gray-200 rounded-b-2xl">
              <div className="flex items-center justify-center text-xs text-gray-500 mb-2">
                <FiLock className="w-3 h-3 mr-1" />
                <span>Mock Payment Gateway</span>
              </div>
              <p className="text-center text-xs text-gray-500">
                ⚠️ Test Mode: No real charges will be made
              </p>
              <p className="text-center text-xs text-gray-500 mt-1">
                Currency: {currencyInfo.name} ({currencyInfo.symbol})
              </p>
            </div>
          </div>
        </div>
      </div>
    </>
  );
};

export default StripePaymentModal;