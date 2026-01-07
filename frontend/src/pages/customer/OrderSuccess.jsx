import React, { useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { useSelector, useDispatch } from 'react-redux';
import { getOrderById } from '../../store/slices/orderSlice.js';
import { FiCheckCircle, FiPackage, FiTruck, FiHome, FiShoppingBag } from 'react-icons/fi';

const OrderSuccess = () => {
  const { orderId } = useParams();
  const navigate = useNavigate();
  const dispatch = useDispatch();
  
  const { currentOrder, loading } = useSelector((state) => state.order);
  const { user } = useSelector((state) => state.auth);

  // Pakistan currency formatting function
  const formatPrice = (price) => {
    if (!price && price !== 0) return 'Rs. 0';
    return `Rs. ${price.toFixed(2).toLocaleString('en-PK')}`;
  };

  useEffect(() => {
    if (orderId) {
      dispatch(getOrderById(orderId));
    }
  }, [orderId, dispatch]);

  if (loading) {
    return (
      <div className="container mx-auto px-4 py-16">
        <div className="flex justify-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
        </div>
      </div>
    );
  }

  if (!currentOrder) {
    return (
      <div className="container mx-auto px-4 py-16">
        <div className="text-center">
          <h2 className="text-2xl font-bold text-gray-900 mb-4">Order Not Found</h2>
          <p className="text-gray-600 mb-6">The order you're looking for doesn't exist.</p>
          <Link
            to="/orders"
            className="px-6 py-3 bg-primary-600 text-white rounded-lg hover:bg-primary-700"
          >
            View My Orders
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 py-12">
      <div className="container mx-auto px-4">
        {/* Success Header */}
        <div className="max-w-4xl mx-auto text-center mb-12">
          <div className="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-6">
            <FiCheckCircle className="w-12 h-12 text-green-600" />
          </div>
          <h1 className="text-4xl font-bold text-gray-900 mb-4">
            Thank You for Your Order!
          </h1>
          <p className="text-lg text-gray-600 mb-2">
            Your order <strong>#{currentOrder.orderNumber}</strong> has been placed successfully.
          </p>
          <p className="text-gray-500">
            A confirmation email has been sent to <strong>{user?.email}</strong>
          </p>
        </div>

        {/* Order Details Card */}
        <div className="max-w-4xl mx-auto bg-white rounded-xl shadow-lg overflow-hidden mb-8">
          <div className="p-8">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
              {/* Order Summary */}
              <div className="md:col-span-2">
                <h2 className="text-2xl font-bold text-gray-900 mb-6">Order Summary</h2>
                
                {/* Items List */}
                <div className="space-y-4 mb-8">
                  {currentOrder.items?.map((item, index) => (
                    <div key={index} className="flex items-center border-b pb-4">
                      <div className="w-20 h-20 bg-gray-100 rounded-lg overflow-hidden flex-shrink-0">
                        <img
                          src={item.image || '/images/default-product.jpg'}
                          alt={item.name}
                          className="w-full h-full object-cover"
                        />
                      </div>
                      <div className="ml-4 flex-1">
                        <h3 className="font-semibold text-gray-900">{item.name}</h3>
                        <div className="flex items-center justify-between mt-2">
                          <div className="text-gray-600">
                            Qty: {item.quantity} × {formatPrice(item.price)}
                          </div>
                          <div className="font-semibold">
                            {formatPrice(item.price * item.quantity)}
                          </div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>

                {/* Order Timeline */}
                <div className="border-t pt-6">
                  <h3 className="text-lg font-semibold text-gray-900 mb-4">Order Status</h3>
                  <div className="relative">
                    <div className="absolute left-4 top-0 bottom-0 w-0.5 bg-gray-200"></div>
                    {[
                      { 
                        icon: <FiCheckCircle className="w-5 h-5" />,
                        title: 'Order Confirmed',
                        desc: 'Order has been confirmed',
                        active: true,
                        time: new Date(currentOrder.createdAt).toLocaleDateString('en-PK')
                      },
                      { 
                        icon: <FiPackage className="w-5 h-5" />,
                        title: 'Processing',
                        desc: 'Vendors are preparing your items',
                        active: currentOrder.status !== 'pending',
                        time: 'Next step'
                      },
                      { 
                        icon: <FiTruck className="w-5 h-5" />,
                        title: 'Shipped',
                        desc: 'Items are on the way',
                        active: ['shipped', 'delivered'].includes(currentOrder.status),
                        time: currentOrder.status === 'shipped' ? 'In transit' : ''
                      },
                      { 
                        icon: <FiHome className="w-5 h-5" />,
                        title: 'Delivered',
                        desc: 'Order delivered successfully',
                        active: currentOrder.status === 'delivered',
                        time: currentOrder.deliveredAt ? new Date(currentOrder.deliveredAt).toLocaleDateString('en-PK') : ''
                      }
                    ].map((step, index) => (
                      <div key={index} className="flex items-start mb-8">
                        <div className={`w-8 h-8 rounded-full flex items-center justify-center mr-4 z-10
                          ${step.active ? 'bg-green-100 text-green-600' : 'bg-gray-100 text-gray-400'}`}>
                          {step.icon}
                        </div>
                        <div>
                          <h4 className={`font-semibold ${step.active ? 'text-gray-900' : 'text-gray-400'}`}>
                            {step.title}
                          </h4>
                          <p className="text-sm text-gray-600">{step.desc}</p>
                          {step.time && (
                            <p className="text-xs text-gray-500 mt-1">{step.time}</p>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              {/* Order Information Sidebar */}
              <div className="space-y-6">
                {/* Order Details */}
                <div className="bg-gray-50 rounded-lg p-6">
                  <h3 className="font-semibold text-gray-900 mb-4">Order Details</h3>
                  <div className="space-y-3">
                    <div className="flex justify-between">
                      <span className="text-gray-600">Order Number</span>
                      <span className="font-medium">{currentOrder.orderNumber}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-600">Order Date</span>
                      <span className="font-medium">
                        {new Date(currentOrder.createdAt).toLocaleDateString('en-PK')}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-600">Payment Method</span>
                      <span className="font-medium">
                        {currentOrder.payment?.method?.toUpperCase() || 'N/A'}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-600">Payment Status</span>
                      <span className={`font-medium ${
                        currentOrder.payment?.status === 'completed' ? 'text-green-600' : 
                        currentOrder.payment?.status === 'pending' ? 'text-yellow-600' : 'text-red-600'
                      }`}>
                        {currentOrder.payment?.status?.toUpperCase() || 'PENDING'}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Shipping Address */}
                <div className="bg-gray-50 rounded-lg p-6">
                  <h3 className="font-semibold text-gray-900 mb-4">Shipping Address</h3>
                  <div className="space-y-1 text-sm">
                    <p className="font-medium">{currentOrder.shippingAddress?.fullName}</p>
                    <p>{currentOrder.shippingAddress?.addressLine1}</p>
                    {currentOrder.shippingAddress?.addressLine2 && (
                      <p>{currentOrder.shippingAddress.addressLine2}</p>
                    )}
                    <p>
                      {currentOrder.shippingAddress?.city}, {currentOrder.shippingAddress?.state}
                    </p>
                    <p>
                      {currentOrder.shippingAddress?.postalCode}, {currentOrder.shippingAddress?.country}
                    </p>
                    <p className="mt-2">📞 {currentOrder.shippingAddress?.phone}</p>
                  </div>
                </div>

                {/* Total Amount */}
                <div className="bg-primary-50 border border-primary-200 rounded-lg p-6">
                  <h3 className="font-semibold text-gray-900 mb-4">Total Amount</h3>
                  <div className="space-y-2">
                    <div className="flex justify-between">
                      <span>Subtotal</span>
                      <span>{formatPrice(currentOrder.subtotal)}</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Shipping</span>
                      <span>
                        {currentOrder.shippingFee === 0 ? 'FREE' : formatPrice(currentOrder.shippingFee)}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span>Tax</span>
                      <span>{formatPrice(currentOrder.taxAmount)}</span>
                    </div>
                    <div className="border-t pt-2 mt-2">
                      <div className="flex justify-between text-lg font-bold">
                        <span>Total</span>
                        <span className="text-primary-600">
                          {formatPrice(currentOrder.totalAmount)}
                        </span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="max-w-4xl mx-auto flex flex-col sm:flex-row gap-4 justify-center">
          <Link
            to="/orders"
            className="px-8 py-3 border-2 border-primary-600 text-primary-600 rounded-lg hover:bg-primary-50 transition-colors text-center font-semibold"
          >
            View All Orders
          </Link>
          <Link
            to="/products"
            className="px-8 py-3 bg-primary-600 text-white rounded-lg hover:bg-primary-700 transition-colors text-center font-semibold flex items-center justify-center"
          >
            <FiShoppingBag className="mr-2" />
            Continue Shopping
          </Link>
          {currentOrder.invoiceUrl && (
            <a
              href={currentOrder.invoiceUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="px-8 py-3 border-2 border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors text-center font-semibold"
            >
              Download Invoice
            </a>
          )}
        </div>

        {/* Support Note */}
        <div className="max-w-4xl mx-auto mt-12 text-center">
          <p className="text-gray-600">
            Need help with your order?{' '}
            <Link to="/contact" className="text-primary-600 hover:underline font-medium">
              Contact our customer support
            </Link>
          </p>
          <p className="text-sm text-gray-500 mt-2">
            We're available 24/7 to assist you with any questions or concerns.
          </p>
        </div>
      </div>
    </div>
  );
};

export default OrderSuccess;