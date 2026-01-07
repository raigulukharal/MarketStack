import React from 'react';
import { useSelector } from 'react-redux';

const OrderSummary = ({ 
  items = [], 
  subtotal = 0, 
  shippingFee = 0, 
  taxAmount = 0, 
  totalAmount = 0,
  showCheckoutButton = false,
  onCheckout,
  loading = false
}) => {
  const { cart } = useSelector((state) => state.cart);

  const displayItems = items.length > 0 ? items : (cart?.items || []);

  const calculateTotals = () => {
    if (items.length > 0) {
      return { subtotal, shippingFee, taxAmount, totalAmount };
    }
    
    const cartSubtotal = cart?.total || 0;
    const cartShipping = cartSubtotal > 100 ? 0 : 10;
    const cartTax = cartSubtotal * 0.1;
    const cartTotal = cartSubtotal + cartShipping + cartTax;
    
    return {
      subtotal: cartSubtotal,
      shippingFee: cartShipping,
      taxAmount: cartTax,
      totalAmount: cartTotal
    };
  };

  const totals = calculateTotals();

  return (
    <div className="bg-white rounded-lg shadow-md p-6 sticky top-6">
      <h2 className="text-2xl font-bold text-gray-900 mb-6">Order Summary</h2>
      
      {/* Items List */}
      <div className="mb-6 max-h-96 overflow-y-auto">
        {displayItems.length === 0 ? (
          <p className="text-gray-500 text-center py-4">No items in cart</p>
        ) : (
          displayItems.map((item, index) => (
            <div key={index} className="flex items-center py-3 border-b">
              <div className="w-16 h-16 bg-gray-100 rounded-lg overflow-hidden flex-shrink-0">
                <img
                  src={item.product?.images?.[0] || item.image || '/images/default-product.jpg'}
                  alt={item.name}
                  className="w-full h-full object-cover"
                />
              </div>
              <div className="ml-4 flex-1">
                <h4 className="font-medium text-gray-900 line-clamp-2">
                  {item.name || item.product?.name}
                </h4>
                <div className="flex items-center justify-between mt-1">
                  <span className="text-gray-600">
                    Qty: {item.quantity || 1}
                  </span>
                  <span className="font-semibold">
                    ${((item.price || item.product?.price || 0) * (item.quantity || 1)).toFixed(2)}
                  </span>
                </div>
              </div>
            </div>
          ))
        )}
      </div>

      {/* Totals */}
      <div className="space-y-3 border-t pt-4">
        <div className="flex justify-between">
          <span className="text-gray-600">Subtotal</span>
          <span className="font-medium">${totals.subtotal.toFixed(2)}</span>
        </div>
        
        <div className="flex justify-between">
          <span className="text-gray-600">Shipping</span>
          <span className="font-medium">
            {totals.shippingFee === 0 ? 'FREE' : `$${totals.shippingFee.toFixed(2)}`}
          </span>
        </div>
        
        <div className="flex justify-between">
          <span className="text-gray-600">Tax</span>
          <span className="font-medium">${totals.taxAmount.toFixed(2)}</span>
        </div>
        
        <div className="flex justify-between border-t pt-3">
          <span className="text-lg font-bold text-gray-900">Total</span>
          <span className="text-lg font-bold text-primary-600">
            ${totals.totalAmount.toFixed(2)}
          </span>
        </div>
      </div>

      {/* Shipping Info */}
      {totals.shippingFee === 0 && totals.subtotal > 0 && (
        <div className="mt-4 p-3 bg-green-50 border border-green-200 rounded-lg">
          <p className="text-sm text-green-700">
            🎉 You've qualified for <strong>FREE Shipping</strong>!
          </p>
        </div>
      )}

      {/* Checkout Button */}
      {showCheckoutButton && (
        <button
          onClick={onCheckout}
          disabled={loading || displayItems.length === 0}
          className={`w-full mt-6 py-3 rounded-lg font-semibold transition-colors
            ${loading || displayItems.length === 0
              ? 'bg-gray-300 cursor-not-allowed'
              : 'bg-primary-600 hover:bg-primary-700 text-white'
            }`}
        >
          {loading ? (
            <div className="flex items-center justify-center">
              <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white mr-2"></div>
              Processing...
            </div>
          ) : (
            `Proceed to Pay $${totals.totalAmount.toFixed(2)}`
          )}
        </button>
      )}

      {/* Secure Payment Note */}
      <div className="mt-4 text-center">
        <p className="text-xs text-gray-500">
          🔒 Secure payment • 256-bit SSL encryption
        </p>
      </div>
    </div>
  );
};

export default OrderSummary;