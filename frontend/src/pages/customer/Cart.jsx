import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useSelector, useDispatch } from 'react-redux';
import { FiShoppingBag, FiTrash2, FiArrowLeft, FiShield, FiRefreshCw } from 'react-icons/fi';
import CartItem from './CartItem';
import { getCart, clearCart } from '../../store/slices/cartSlice';
import toast from 'react-hot-toast';

const Cart = () => {
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const { cart, loading } = useSelector(state => state.cart);
  const { user, isAuthenticated } = useSelector(state => state.auth);
  const [clearing, setClearing] = useState(false);
  const [refreshing, setRefreshing] = useState(false);

  // Pakistan currency formatting function
  const formatPrice = (price) => {
    if (!price && price !== 0) return 'Rs. 0';
    return `Rs. ${price.toLocaleString('en-PK')}`;
  };

  // Pakistan currency with 2 decimal places
  const formatPriceWithDecimals = (price) => {
    if (!price && price !== 0) return 'Rs. 0.00';
    return `Rs. ${price.toFixed(2).toLocaleString('en-PK')}`;
  };

  useEffect(() => {
    if (isAuthenticated) {
      dispatch(getCart());
    }
  }, [dispatch, isAuthenticated]);

  const handleRefreshCart = () => {
    if (isAuthenticated) {
      setRefreshing(true);
      dispatch(getCart())
        .unwrap()
        .then(() => {
          toast.success('Cart refreshed');
        })
        .catch(() => {
          toast.error('Failed to refresh cart');
        })
        .finally(() => {
          setRefreshing(false);
        });
    }
  };

  const handleClearCart = async () => {
    if (window.confirm('Are you sure you want to clear your cart?')) {
      setClearing(true);
      try {
        if (isAuthenticated) {
          // Clear server cart
          await dispatch(clearCart()).unwrap();
          toast.success('Cart cleared successfully');
        } else {
          // Clear local cart
          dispatch({ type: 'cart/clearLocalCart' });
          toast.success('Cart cleared successfully');
        }
      } catch (error) {
        console.error('Clear cart error:', error);
        toast.error('Failed to clear cart');
      } finally {
        setClearing(false);
      }
    }
  };

  const handleCheckout = () => {
    if (!isAuthenticated) {
      navigate('/login', { state: { from: '/checkout' } });
      return;
    }
    
    if (cart.itemCount === 0) {
      toast.error('Your cart is empty');
      return;
    }

    navigate('/checkout');
  };

  const shipping = cart.total > 499 ? 0 : 99;
  const tax = cart.total * 0.18; // 18% GST for Pakistan
  const grandTotal = cart.total + shipping + tax;

  if (loading) {
    return (
      <div className="container mx-auto px-4 py-16">
        <div className="flex justify-center items-center h-64">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
        </div>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-8">
      {/* Header */}
      <div className="mb-8">
        <div className="flex justify-between items-center mb-2">
          <h1 className="text-3xl font-bold text-gray-900">Shopping Cart</h1>
          {isAuthenticated && cart.items.length > 0 && (
            <button
              onClick={handleRefreshCart}
              disabled={refreshing}
              className="flex items-center text-primary-600 hover:text-primary-700 disabled:opacity-50"
            >
              <FiRefreshCw className={`mr-2 ${refreshing ? 'animate-spin' : ''}`} />
              {refreshing ? 'Refreshing...' : 'Refresh Cart'}
            </button>
          )}
        </div>
        <div className="flex items-center justify-between">
          <p className="text-gray-600">
            {cart.itemCount} {cart.itemCount === 1 ? 'item' : 'items'} in your cart
            {cart._id && !cart._id.toString().startsWith('local_') && (
              <span className="ml-2 text-xs bg-green-100 text-green-800 px-2 py-1 rounded">
                Server Cart
              </span>
            )}
            {cart._id && cart._id.toString().startsWith('local_') && (
              <span className="ml-2 text-xs bg-yellow-100 text-yellow-800 px-2 py-1 rounded">
                Local Cart
              </span>
            )}
          </p>
          {cart.itemCount > 0 && (
            <button
              onClick={handleClearCart}
              disabled={clearing}
              className="flex items-center text-red-600 hover:text-red-700 disabled:opacity-50"
            >
              <FiTrash2 className="mr-1" />
              {clearing ? 'Clearing...' : 'Clear Cart'}
            </button>
          )}
        </div>
      </div>

      {cart.itemCount === 0 ? (
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-12 text-center">
          <div className="text-8xl mb-6">🛒</div>
          <h2 className="text-2xl font-bold mb-4">Your cart is empty</h2>
          <p className="text-gray-600 mb-8 max-w-md mx-auto">
            {isAuthenticated 
              ? "Looks like you haven't added any products to your cart yet. Start shopping to discover amazing products!"
              : "Please login to save your cart items and access your shopping cart across devices."}
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link
              to="/products"
              className="px-6 py-3 bg-primary-600 text-white rounded-lg hover:bg-primary-700 font-medium inline-flex items-center justify-center"
            >
              <FiShoppingBag className="mr-2" />
              Browse Products
            </Link>
            {!isAuthenticated && (
              <Link
                to="/login"
                className="px-6 py-3 bg-green-600 text-white rounded-lg hover:bg-green-700 font-medium inline-flex items-center justify-center"
              >
                Login to Save Cart
              </Link>
            )}
            <Link
              to="/"
              className="px-6 py-3 border border-gray-300 rounded-lg hover:bg-gray-50 inline-flex items-center justify-center"
            >
              <FiArrowLeft className="mr-2" />
              Back to Home
            </Link>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Cart Items */}
          <div className="lg:col-span-2">
            <div className="bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden">
              <div className="p-6 border-b">
                <h2 className="text-lg font-semibold">Cart Items</h2>
                {!isAuthenticated && (
                  <p className="text-sm text-yellow-600 mt-1">
                    ⚠️ You're using local cart. <Link to="/login" className="underline">Login</Link> to save your cart.
                  </p>
                )}
              </div>
              <div className="divide-y">
                {cart.items.map((item) => (
                  <CartItem key={item._id || item.product?._id} item={item} />
                ))}
              </div>
            </div>

            {/* Continue Shopping */}
            <div className="mt-6">
              <Link
                to="/products"
                className="inline-flex items-center text-primary-600 hover:text-primary-700"
              >
                <FiArrowLeft className="mr-2" />
                Continue Shopping
              </Link>
            </div>
          </div>

          {/* Order Summary */}
          <div className="lg:col-span-1">
            <div className="bg-white rounded-lg shadow-sm border border-gray-200 sticky top-24">
              <div className="p-6 border-b">
                <h2 className="text-lg font-semibold">Order Summary</h2>
              </div>
              
              <div className="p-6">
                {/* Price Breakdown */}
                <div className="space-y-3 mb-6">
                  <div className="flex justify-between">
                    <span className="text-gray-600">Subtotal ({cart.itemCount} items)</span>
                    <span className="font-medium">{formatPrice(cart.total)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">Shipping</span>
                    <span className={shipping === 0 ? 'text-green-600' : ''}>
                      {shipping === 0 ? 'FREE' : formatPrice(shipping)}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">Tax (GST 18%)</span>
                    <span>{formatPriceWithDecimals(tax)}</span>
                  </div>
                  
                  {cart.total < 499 && (
                    <div className="mt-2 p-3 bg-yellow-50 border border-yellow-200 rounded-lg">
                      <p className="text-sm text-yellow-700 text-center">
                        Add {formatPriceWithDecimals(499 - cart.total)} more for <strong>FREE shipping</strong>!
                      </p>
                    </div>
                  )}
                  
                  <div className="border-t pt-3 mt-3">
                    <div className="flex justify-between text-lg font-bold">
                      <span>Total</span>
                      <span>{formatPriceWithDecimals(grandTotal)}</span>
                    </div>
                  </div>
                </div>

                {/* Checkout Button */}
                <button
                  onClick={handleCheckout}
                  className="w-full py-3 bg-gray-900 text-white rounded-lg hover:bg-black font-medium mb-4"
                >
                  Proceed to Checkout
                </button>

                {/* Security & Policies */}
                <div className="space-y-4 text-sm text-gray-600">
                  <div className="flex items-start">
                    <FiShield className="w-5 h-5 text-green-600 mr-2 flex-shrink-0 mt-0.5" />
                    <span>Secure payment. Your information is protected with 256-bit SSL encryption.</span>
                  </div>
                  <div className="border-t pt-4">
                    <h4 className="font-medium mb-2">Shopping Policies</h4>
                    <ul className="space-y-1">
                      <li>• Free shipping on orders above Rs. 499</li>
                      <li>• 7-day easy returns</li>
                      <li>• 1-year warranty on all products</li>
                      <li>• 24/7 customer support</li>
                    </ul>
                  </div>
                </div>

                {/* Payment Methods */}
                <div className="mt-6 pt-6 border-t">
                  <h4 className="font-medium mb-3">We Accept</h4>
                  <div className="flex space-x-3">
                    <div className="w-12 h-8 bg-gray-100 rounded flex items-center justify-center">
                      <span className="text-xs font-bold">VISA</span>
                    </div>
                    <div className="w-12 h-8 bg-gray-100 rounded flex items-center justify-center">
                      <span className="text-xs font-bold">MC</span>
                    </div>
                    <div className="w-12 h-8 bg-gray-100 rounded flex items-center justify-center">
                      <span className="text-xs font-bold">UPI</span>
                    </div>
                    <div className="w-12 h-8 bg-gray-100 rounded flex items-center justify-center">
                      <span className="text-xs font-bold">PP</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Cart;