import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { FiShoppingCart, FiX, FiArrowRight, FiTrash2, FiRefreshCw } from 'react-icons/fi';
import { useSelector, useDispatch } from 'react-redux';
import CartItem from './CartItem.jsx';
import { clearCart, getCart } from '../../store/slices/cartSlice';
import toast from 'react-hot-toast';

const CartSidebar = ({ isOpen, onClose }) => {
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const { cart } = useSelector(state => state.cart);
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

  const handleRefreshCart = () => {
    if (isAuthenticated) {
      setRefreshing(true);
      dispatch(getCart())
        .unwrap()
        .then(() => {
          toast.success('Cart refreshed');
        })
        .finally(() => {
          setRefreshing(false);
        });
    }
  };

  const handleCheckout = () => {
    onClose();
    if (!isAuthenticated) {
      navigate('/login', { state: { from: '/cart' } });
      toast('Please login to checkout');
    } else {
      navigate('/checkout');
    }
  };

  const handleClearCart = async () => {
    if (cart.items.length === 0) {
      toast('Cart is already empty');
      return;
    }
    
    if (window.confirm('Are you sure you want to clear your cart?')) {
      setClearing(true);
      console.log('Clearing cart...');
      
      try {
        if (isAuthenticated) {
          await dispatch(clearCart()).unwrap();
          toast.success('Cart cleared successfully!');
        } else {
          dispatch({ type: 'cart/clearLocalCart' });
          toast.success('Cart cleared successfully!');
        }
      } catch (error) {
        toast.error('Failed to clear cart');
      } finally {
        setClearing(false);
      }
    }
  };

  // Calculate shipping based on Pakistan context
  const shipping = cart.total > 499 ? 0 : 99; // You can adjust this amount
  const tax = cart.total * 0.18; // 18% GST for Pakistan
  const grandTotal = cart.total + shipping + tax;

  if (!isOpen) return null;

  return (
    <>
      {/* Overlay */}
      <div 
        className="fixed inset-0 bg-black bg-opacity-50 z-40 transition-opacity"
        onClick={onClose}
      />

      {/* Sidebar */}
      <div className="fixed inset-y-0 right-0 w-full sm:w-96 bg-white z-50 shadow-2xl flex flex-col transform transition-transform duration-300 ease-in-out">
        {/* Header */}
        <div className="flex items-center justify-between p-4 border-b border-gray-200">
          <div className="flex items-center">
            <FiShoppingCart className="w-6 h-6 text-primary-600 mr-2" />
            <h2 className="text-xl font-bold text-gray-900">Your Cart</h2>
            {cart.itemCount > 0 && (
              <span className="ml-2 bg-primary-600 text-white text-xs font-bold px-2 py-1 rounded-full min-w-6 h-6 flex items-center justify-center">
                {cart.itemCount > 9 ? '9+' : cart.itemCount}
              </span>
            )}
          </div>
          <div className="flex items-center space-x-2">
            {isAuthenticated && cart.itemCount > 0 && (
              <button
                onClick={handleRefreshCart}
                disabled={refreshing}
                className="p-1 hover:bg-gray-100 rounded transition-colors"
                title="Refresh cart"
              >
                <FiRefreshCw className={`w-4 h-4 ${refreshing ? 'animate-spin' : ''}`} />
              </button>
            )}
            <button
              onClick={onClose}
              className="p-2 hover:bg-gray-100 rounded-full transition-colors"
              aria-label="Close cart"
            >
              <FiX className="w-5 h-5 text-gray-600" />
            </button>
          </div>
        </div>

        {/* Cart Items */}
        <div className="flex-1 overflow-y-auto p-4">
          {cart.itemCount === 0 ? (
            <div className="text-center py-12">
              <div className="text-6xl mb-4 text-gray-300">🛒</div>
              <h3 className="text-lg font-semibold text-gray-900 mb-2">Your cart is empty</h3>
              <p className="text-gray-600 mb-6 max-w-xs mx-auto">
                Looks like you haven't added any products to your cart yet.
              </p>
              <button
                onClick={() => {
                  onClose();
                  navigate('/products');
                }}
                className="px-6 py-3 bg-primary-600 text-white rounded-lg hover:bg-primary-700 transition-colors font-medium"
              >
                Browse Products
              </button>
            </div>
          ) : (
            <>
              <div className="space-y-3">
                {cart.items.map((item, index) => (
                  <CartItem 
                    key={item._id || item.product?._id || `item-${index}`} 
                    item={item} 
                  />
                ))}
              </div>

              {/* Clear Cart Button */}
              <div className="mt-6 pt-4 border-t border-gray-200">
                <button
                  onClick={handleClearCart}
                  disabled={clearing || cart.items.length === 0}
                  className={`flex items-center justify-center w-full py-2 px-4 rounded-lg border transition-colors ${
                    clearing || cart.items.length === 0
                      ? 'bg-gray-100 text-gray-400 cursor-not-allowed'
                      : 'bg-red-50 text-red-600 hover:bg-red-100 hover:text-red-700 border-red-200'
                  }`}
                >
                  <FiTrash2 className="mr-2" />
                  {clearing ? 'Clearing...' : 'Clear Cart'}
                </button>
              </div>
            </>
          )}
        </div>

        {/* Footer - Checkout Section */}
        {cart.itemCount > 0 && (
          <div className="border-t border-gray-200 p-4 bg-gray-50">
            {/* Price Summary */}
            <div className="space-y-2 mb-6">
              <div className="flex justify-between">
                <span className="text-gray-600">Subtotal</span>
                <span className="font-medium text-gray-900">
                  {formatPrice(cart.total)}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">Shipping</span>
                <span className={shipping === 0 ? 'text-green-600 font-medium' : 'text-gray-900'}>
                  {shipping === 0 ? 'FREE' : formatPrice(shipping)}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">Tax (GST 18%)</span>
                <span className="text-gray-900">{formatPriceWithDecimals(tax)}</span>
              </div>
              <div className="border-t border-gray-300 pt-2 mt-2">
                <div className="flex justify-between text-lg font-bold">
                  <span className="text-gray-900">Total</span>
                  <span className="text-gray-900">{formatPriceWithDecimals(grandTotal)}</span>
                </div>
              </div>
              
              {cart.total < 499 && cart.total > 0 && (
                <div className="mt-2 text-sm text-green-600 bg-green-50 p-2 rounded-lg">
                  Add {formatPriceWithDecimals(499 - cart.total)} more for <strong>FREE shipping</strong>!
                </div>
              )}
            </div>

            {/* Checkout Button */}
            <button
              onClick={handleCheckout}
              className="w-full py-3 bg-gray-900 text-white rounded-lg hover:bg-black font-medium flex items-center justify-center mb-3 transition-colors shadow-md"
            >
              Proceed to Checkout
              <FiArrowRight className="ml-2" />
            </button>

            {/* Continue Shopping */}
            <button
              onClick={() => {
                onClose();
                navigate('/products');
              }}
              className="w-full py-2 border border-gray-300 rounded-lg hover:bg-gray-100 transition-colors text-gray-700"
            >
              Continue Shopping
            </button>

            {/* Login Prompt for Guest */}
            {!isAuthenticated && (
              <div className="mt-4 p-3 bg-yellow-50 border border-yellow-200 rounded-lg">
                <p className="text-sm text-yellow-800 text-center">
                  <Link 
                    to="/login" 
                    className="font-medium underline hover:text-yellow-900 transition-colors"
                    onClick={onClose}
                  >
                    Login
                  </Link>{' '}
                  to save your cart and access faster checkout
                </p>
              </div>
            )}

            {/* Security & Payment Info */}
            <div className="mt-4 pt-4 border-t border-gray-200 text-center">
              <div className="flex justify-center space-x-4 mb-2 text-xs text-gray-500">
                <span className="flex items-center">
                  <span className="mr-1">🔒</span> Secure
                </span>
                <span className="flex items-center">
                  <span className="mr-1">🔄</span> Returns
                </span>
                <span className="flex items-center">
                  <span className="mr-1">✓</span> Warranty
                </span>
              </div>
              <p className="text-xs text-gray-500">
                All prices include GST. Free shipping on orders above Rs. 499.
              </p>
            </div>
          </div>
        )}
      </div>
    </>
  );
};

export default CartSidebar;