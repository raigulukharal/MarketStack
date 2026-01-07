import React, { useState, useEffect } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import { toast } from 'react-hot-toast';
import { clearCart } from '../../store/slices/cartSlice.js';
import { createOrder, verifyPayment } from '../../store/slices/orderSlice.js';
import StripePaymentModal from '../../components/checkout/StripePaymentModal.jsx';
import { orderService } from '../../services/orderService.js';

const Checkout = () => {
  const navigate = useNavigate();
  const dispatch = useDispatch();
  
  const { user, isAuthenticated } = useSelector(state => state.auth);
  const { cart } = useSelector(state => state.cart);
  const { loading, paymentLoading } = useSelector(state => state.order);
  
  const [currentStep, setCurrentStep] = useState(1);
  const [shippingAddress, setShippingAddress] = useState({
    fullName: '',
    addressLine1: '',
    addressLine2: '',
    city: '',
    state: '',
    postalCode: '',
    country: 'Pakistan', // Changed to Pakistan
    phone: '',
  });
  const [billingAddress, setBillingAddress] = useState({});
  const [useSameAddress, setUseSameAddress] = useState(true);
  const [paymentMethod, setPaymentMethod] = useState('stripe');
  const [customerNotes, setCustomerNotes] = useState('');
  const [showStripeModal, setShowStripeModal] = useState(false);
  const [stripeClientSecret, setStripeClientSecret] = useState('');
  const [currentOrderId, setCurrentOrderId] = useState(null);

  // Pakistan currency formatting function
  const formatPrice = (price) => {
    if (!price && price !== 0) return 'Rs. 0';
    return `Rs. ${price.toFixed(2).toLocaleString('en-PK')}`;
  };

  // Redirect if not authenticated or cart empty
  useEffect(() => {
    if (!isAuthenticated) {
      navigate('/login', { state: { from: '/checkout' } });
      toast.error('Please login to checkout');
      return;
    }
    
    if (!cart || cart.items.length === 0) {
      navigate('/cart');
      toast.error('Your cart is empty');
    }
  }, [isAuthenticated, cart, navigate]);

  // Calculate totals
  const calculateTotals = () => {
    const subtotal = cart?.total || 0;
    const shipping = subtotal > 499 ? 0 : 99; // Free shipping above Rs. 499
    const tax = subtotal * 0.18; // 18% GST for Pakistan
    const total = subtotal + shipping + tax;
    
    return {
      subtotal: subtotal,
      shipping: shipping,
      tax: tax,
      total: total,
      freeShippingThreshold: 499,
      remainingForFreeShipping: Math.max(0, 499 - subtotal)
    };
  };

  const totals = calculateTotals();

  const handleAddressSubmit = (e) => {
    e.preventDefault();
    
    // Validate form
    if (!shippingAddress.fullName || !shippingAddress.addressLine1 || 
        !shippingAddress.city || !shippingAddress.state || 
        !shippingAddress.postalCode || !shippingAddress.phone) {
      toast.error('Please fill all required fields');
      return;
    }

    setBillingAddress(useSameAddress ? shippingAddress : {});
    setCurrentStep(2);
  };

  const handlePaymentMethodSelect = (method) => {
    setPaymentMethod(method);
  };

  const handlePlaceOrder = async () => {
    try {
      // First create the order
      const orderData = {
        shippingAddress,
        billingAddress: useSameAddress ? shippingAddress : billingAddress,
        paymentMethod,
        customerNotes,
      };

      const orderResult = await dispatch(createOrder(orderData)).unwrap();
      
      if (orderResult.success) {
        const orderId = orderResult.data._id;
        setCurrentOrderId(orderId);
        
        // Handle different payment methods
        if (paymentMethod === 'stripe') {
          await handleStripePayment(orderId);
        } else if (paymentMethod === 'cod') {
          await handleCODPayment(orderId);
        } else if (paymentMethod === 'razorpay') {
          await handleRazorpayPayment(orderId);
        }
      }
    } catch (error) {
      console.error('Order creation error:', error);
      toast.error('Failed to create order. Please try again.');
    }
  };

  const handleStripePayment = async (orderId) => {
    try {
      const response = await orderService.createStripePaymentIntent({
        orderId,
        amount: parseFloat(totals.total),
        currency: 'pkr', // Changed to PKR for Pakistan
      });

      if (response.success) {
        setStripeClientSecret(response.data.clientSecret);
        setShowStripeModal(true);
      } else {
        toast.error('Failed to initialize payment');
      }
    } catch (error) {
      console.error('Payment intent error:', error);
      // Fallback for development
      setStripeClientSecret(`mock_secret_fallback_${orderId}`);
      setShowStripeModal(true);
    }
  };

  const handleStripeSuccess = async (paymentIntent) => {
    try {
      // Verify payment with backend
      const verificationData = {
        paymentMethod: 'stripe',
        paymentIntentId: paymentIntent.id,
        orderId: currentOrderId,
      };

      const result = await dispatch(verifyPayment(verificationData)).unwrap();
      
      if (result.success) {
        // Clear cart and redirect to success page
        dispatch(clearCart());
        navigate(`/order-success/${currentOrderId}`);
      } else {
        toast.error('Payment verification failed');
      }
    } catch (error) {
      console.error('Payment verification error:', error);
      toast.error('Payment processing failed');
    }
  };

  const handleCODPayment = async (orderId) => {
    try {
      const verificationData = {
        paymentMethod: 'cod',
        orderId: orderId,
      };

      const response = await orderService.verifyStripePayment(verificationData);
      
      if (response.success) {
        dispatch(clearCart());
        navigate(`/order-success/${orderId}`);
      } else {
        toast.error('Failed to place COD order');
      }
    } catch (error) {
      console.error('COD payment error:', error);
      toast.error('Failed to place COD order');
    }
  };

  const handleRazorpayPayment = async (orderId) => {
    toast.error('Razorpay integration coming soon');
  };

  const renderStepContent = () => {
    switch (currentStep) {
      case 1:
        return (
          <div className="bg-white rounded-lg shadow-md p-6">
            <h2 className="text-xl font-bold mb-6">Shipping Address</h2>
            
            <form onSubmit={handleAddressSubmit}>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="md:col-span-2">
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Full Name *
                  </label>
                  <input
                    type="text"
                    value={shippingAddress.fullName}
                    onChange={(e) => setShippingAddress({...shippingAddress, fullName: e.target.value})}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                    required
                  />
                </div>

                <div className="md:col-span-2">
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Address Line 1 *
                  </label>
                  <input
                    type="text"
                    value={shippingAddress.addressLine1}
                    onChange={(e) => setShippingAddress({...shippingAddress, addressLine1: e.target.value})}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                    required
                  />
                </div>

                <div className="md:col-span-2">
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Address Line 2
                  </label>
                  <input
                    type="text"
                    value={shippingAddress.addressLine2}
                    onChange={(e) => setShippingAddress({...shippingAddress, addressLine2: e.target.value})}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    City *
                  </label>
                  <input
                    type="text"
                    value={shippingAddress.city}
                    onChange={(e) => setShippingAddress({...shippingAddress, city: e.target.value})}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                    required
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    State *
                  </label>
                  <input
                    type="text"
                    value={shippingAddress.state}
                    onChange={(e) => setShippingAddress({...shippingAddress, state: e.target.value})}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                    required
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Postal Code *
                  </label>
                  <input
                    type="text"
                    value={shippingAddress.postalCode}
                    onChange={(e) => setShippingAddress({...shippingAddress, postalCode: e.target.value})}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                    required
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Country
                  </label>
                  <input
                    type="text"
                    value={shippingAddress.country}
                    onChange={(e) => setShippingAddress({...shippingAddress, country: e.target.value})}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                    readOnly
                  />
                </div>

                <div className="md:col-span-2">
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Phone Number *
                  </label>
                  <input
                    type="tel"
                    value={shippingAddress.phone}
                    onChange={(e) => setShippingAddress({...shippingAddress, phone: e.target.value})}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                    required
                  />
                </div>

                <div className="md:col-span-2">
                  <label className="flex items-center">
                    <input
                      type="checkbox"
                      checked={useSameAddress}
                      onChange={(e) => setUseSameAddress(e.target.checked)}
                      className="mr-2"
                    />
                    <span className="text-sm text-gray-700">
                      Billing address same as shipping address
                    </span>
                  </label>
                </div>
              </div>

              <div className="mt-6 flex justify-between">
                <button
                  type="button"
                  onClick={() => navigate('/cart')}
                  className="px-6 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50"
                >
                  Back to Cart
                </button>
                <button
                  type="submit"
                  className="px-6 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700"
                >
                  Continue to Payment
                </button>
              </div>
            </form>
          </div>
        );

      case 2:
        return (
          <div className="bg-white rounded-lg shadow-md p-6">
            <h2 className="text-xl font-bold mb-6">Payment Method</h2>
            
            <div className="space-y-4">
              <div
                className={`p-4 border rounded-lg cursor-pointer transition-all ${
                  paymentMethod === 'stripe'
                    ? 'border-primary-600 bg-primary-50 ring-2 ring-primary-200'
                    : 'border-gray-300 hover:border-primary-400'
                }`}
                onClick={() => handlePaymentMethodSelect('stripe')}
              >
                <div className="flex items-center">
                  <div className="w-6 h-6 rounded-full border-2 border-gray-300 mr-3 flex items-center justify-center">
                    {paymentMethod === 'stripe' && (
                      <div className="w-3 h-3 rounded-full bg-primary-600"></div>
                    )}
                  </div>
                  <div className="flex-1">
                    <div className="flex justify-between">
                      <h3 className="font-medium">Credit/Debit Card</h3>
                      <div className="flex space-x-2">
                        <span className="text-xs bg-gray-100 px-2 py-1 rounded">Visa</span>
                        <span className="text-xs bg-gray-100 px-2 py-1 rounded">MasterCard</span>
                        <span className="text-xs bg-gray-100 px-2 py-1 rounded">Rupay</span>
                      </div>
                    </div>
                    <p className="text-sm text-gray-600 mt-1">
                      Pay securely with your card
                    </p>
                  </div>
                </div>
              </div>

              <div
                className={`p-4 border rounded-lg cursor-pointer transition-all ${
                  paymentMethod === 'cod'
                    ? 'border-primary-600 bg-primary-50 ring-2 ring-primary-200'
                    : 'border-gray-300 hover:border-primary-400'
                }`}
                onClick={() => handlePaymentMethodSelect('cod')}
              >
                <div className="flex items-center">
                  <div className="w-6 h-6 rounded-full border-2 border-gray-300 mr-3 flex items-center justify-center">
                    {paymentMethod === 'cod' && (
                      <div className="w-3 h-3 rounded-full bg-primary-600"></div>
                    )}
                  </div>
                  <div>
                    <h3 className="font-medium">Cash on Delivery</h3>
                    <p className="text-sm text-gray-600">
                      Pay when you receive your order
                    </p>
                  </div>
                </div>
              </div>
            </div>

            {/* Notes */}
            <div className="mt-6">
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Order Notes (Optional)
              </label>
              <textarea
                value={customerNotes}
                onChange={(e) => setCustomerNotes(e.target.value)}
                rows="3"
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                placeholder="Special instructions for delivery, etc."
              />
            </div>

            <div className="mt-6 flex justify-between">
              <button
                onClick={() => setCurrentStep(1)}
                className="px-6 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50"
              >
                Back to Address
              </button>
              <button
                onClick={handlePlaceOrder}
                disabled={loading || paymentLoading}
                className={`px-6 py-2 rounded-lg font-medium ${
                  loading || paymentLoading
                    ? 'bg-gray-300 cursor-not-allowed'
                    : 'bg-primary-600 text-white hover:bg-primary-700'
                }`}
              >
                {(loading || paymentLoading) ? 'Processing...' : 'Review Order'}
              </button>
            </div>
          </div>
        );

      default:
        return null;
    }
  };

  if (!isAuthenticated || !cart || cart.items.length === 0) {
    return (
      <div className="container mx-auto px-4 py-16">
        <div className="text-center">
          <h2 className="text-2xl font-bold text-gray-900 mb-4">
            {!isAuthenticated ? 'Please Login' : 'Your cart is empty'}
          </h2>
          <button
            onClick={() => navigate(!isAuthenticated ? '/login' : '/products')}
            className="px-6 py-3 bg-primary-600 text-white rounded-lg hover:bg-primary-700"
          >
            {!isAuthenticated ? 'Go to Login' : 'Browse Products'}
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="max-w-6xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">Checkout</h1>
          <div className="flex items-center space-x-4 text-sm text-gray-600">
            <span>Step {currentStep} of 2</span>
            <span>•</span>
            <span>{cart.itemCount} item(s)</span>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Main Content */}
          <div className="lg:col-span-2">
            {renderStepContent()}
          </div>

          {/* Order Summary */}
          <div className="lg:col-span-1">
            <div className="bg-white rounded-lg shadow-md p-6 sticky top-6">
              <h2 className="text-lg font-bold mb-4">Order Summary</h2>
              
              <div className="space-y-3 mb-4">
                {cart.items?.map((item, index) => (
                  <div key={index} className="flex items-center justify-between">
                    <div className="flex items-center">
                      <div className="w-12 h-12 bg-gray-100 rounded-lg overflow-hidden mr-3">
                        <img
                          src={item.image || item.product?.images?.[0]?.url || '/images/default-product.jpg'}
                          alt={item.name}
                          className="w-full h-full object-cover"
                        />
                      </div>
                      <div>
                        <p className="text-sm font-medium line-clamp-1">
                          {item.name || item.product?.name}
                        </p>
                        <p className="text-xs text-gray-500">
                          Qty: {item.quantity} × {formatPrice(item.price || 0)}
                        </p>
                      </div>
                    </div>
                    <p className="font-medium">
                      {formatPrice((item.price || 0) * (item.quantity || 1))}
                    </p>
                  </div>
                ))}
              </div>

              <div className="border-t pt-4 space-y-2">
                <div className="flex justify-between">
                  <span className="text-gray-600">Subtotal</span>
                  <span className="font-medium">{formatPrice(totals.subtotal)}</span>
                </div>
                
                <div className="flex justify-between">
                  <span className="text-gray-600">Shipping</span>
                  <span className={totals.shipping === 0 ? 'text-green-600 font-medium' : 'font-medium'}>
                    {totals.shipping === 0 ? 'FREE' : formatPrice(totals.shipping)}
                  </span>
                </div>
                
                <div className="flex justify-between">
                  <span className="text-gray-600">Tax (GST 18%)</span>
                  <span className="font-medium">{formatPrice(totals.tax)}</span>
                </div>
                
                {totals.remainingForFreeShipping > 0 && (
                  <div className="bg-yellow-50 p-3 rounded-lg mt-2">
                    <p className="text-sm text-yellow-800">
                      Add {formatPrice(totals.remainingForFreeShipping)} more for{' '}
                      <span className="font-bold">FREE shipping</span>!
                    </p>
                  </div>
                )}
                
                <div className="border-t pt-3">
                  <div className="flex justify-between text-lg font-bold">
                    <span>Total</span>
                    <span className="text-primary-600">{formatPrice(totals.total)}</span>
                  </div>
                  <p className="text-xs text-gray-500 mt-1">
                    Including all taxes
                  </p>
                </div>
              </div>

              {/* Security Info */}
              <div className="mt-6 pt-4 border-t border-gray-200">
                <div className="flex items-center text-sm text-gray-600 mb-2">
                  <span className="mr-2">🔒</span>
                  <span>Secure SSL encryption</span>
                </div>
                <div className="flex items-center text-sm text-gray-600 mb-2">
                  <span className="mr-2">🔄</span>
                  <span>7-day return policy</span>
                </div>
                <div className="flex items-center text-sm text-gray-600">
                  <span className="mr-2">📦</span>
                  <span>Fast delivery across Pakistan</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Stripe Payment Modal */}
      <StripePaymentModal
        isOpen={showStripeModal}
        onClose={() => setShowStripeModal(false)}
        clientSecret={stripeClientSecret}
        amount={parseFloat(totals.total)}
        currency="pkr" // Changed to PKR
        onSuccess={handleStripeSuccess}
        onError={(error) => {
          console.error('Stripe payment error:', error);
          toast.error('Payment failed. Please try again.');
          setShowStripeModal(false);
        }}
      />
    </div>
  );
};

export default Checkout;