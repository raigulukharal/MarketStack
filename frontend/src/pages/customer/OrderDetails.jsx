import React, { useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { useSelector, useDispatch } from 'react-redux';
import { getOrderById, cancelOrder } from '../../store/slices/orderSlice.js';
import { toast } from 'react-hot-toast';
import { 
  FiPackage, 
  FiTruck, 
  FiCheckCircle, 
  FiClock, 
  FiXCircle, 
  FiHome,
  FiCreditCard,
  FiDownload,
  FiMessageSquare
} from 'react-icons/fi';

const OrderDetails = () => {
  const { orderId } = useParams();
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

  const handleCancelOrder = async () => {
    if (window.confirm('Are you sure you want to cancel this order?')) {
      try {
        await dispatch(cancelOrder(orderId)).unwrap();
        toast.success('Order cancelled successfully');
      } catch (error) {
        toast.error('Failed to cancel order');
      }
    }
  };

  const formatDate = (dateString) => {
    if (!dateString) return 'N/A';
    const date = new Date(dateString);
    return date.toLocaleDateString('en-PK', {
      day: 'numeric',
      month: 'long',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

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

  const isCancellable = ['pending', 'confirmed'].includes(currentOrder.status);

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="max-w-6xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <div className="flex flex-col md:flex-row md:items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold text-gray-900 mb-2">
                Order #{currentOrder.orderNumber}
              </h1>
              <p className="text-gray-600">
                Placed on {formatDate(currentOrder.createdAt)}
              </p>
            </div>
            <div className="mt-4 md:mt-0">
              <div className="flex items-center space-x-4">
                {isCancellable && (
                  <button
                    onClick={handleCancelOrder}
                    className="px-4 py-2 border border-red-600 text-red-600 rounded-lg hover:bg-red-50 transition-colors"
                  >
                    Cancel Order
                  </button>
                )}
                {currentOrder.invoiceUrl && (
                  <a
                    href={currentOrder.invoiceUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="px-4 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700 transition-colors flex items-center"
                  >
                    <FiDownload className="mr-2" />
                    Invoice
                  </a>
                )}
              </div>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Left Column - Order Timeline & Details */}
          <div className="lg:col-span-2 space-y-8">
            {/* Order Timeline */}
            <div className="bg-white rounded-lg shadow p-6">
              <h2 className="text-xl font-bold text-gray-900 mb-6">Order Status</h2>
              
              <div className="relative">
                <div className="absolute left-4 top-0 bottom-0 w-0.5 bg-gray-200"></div>
                
                {[
                  {
                    icon: <FiCheckCircle className="w-5 h-5" />,
                    title: 'Order Placed',
                    description: 'Order has been confirmed',
                    active: true,
                    time: formatDate(currentOrder.createdAt)
                  },
                  {
                    icon: <FiPackage className="w-5 h-5" />,
                    title: 'Processing',
                    description: 'Vendors are preparing your items',
                    active: ['processing', 'shipped', 'delivered'].includes(currentOrder.status),
                    time: currentOrder.status === 'processing' ? 'In progress' : ''
                  },
                  {
                    icon: <FiTruck className="w-5 h-5" />,
                    title: 'Shipped',
                    description: 'Items are on the way',
                    active: ['shipped', 'delivered'].includes(currentOrder.status),
                    time: currentOrder.trackingNumber ? 'Tracking available' : ''
                  },
                  {
                    icon: <FiHome className="w-5 h-5" />,
                    title: 'Delivered',
                    description: 'Order delivered successfully',
                    active: currentOrder.status === 'delivered',
                    time: formatDate(currentOrder.deliveredAt)
                  }
                ].map((step, index) => (
                  <div key={index} className="flex items-start mb-8">
                    <div className={`w-8 h-8 rounded-full flex items-center justify-center mr-4 z-10
                      ${step.active ? 'bg-green-100 text-green-600' : 'bg-gray-100 text-gray-400'}`}>
                      {step.icon}
                    </div>
                    <div className="flex-1">
                      <div className="flex flex-col md:flex-row md:items-center justify-between">
                        <div>
                          <h4 className={`font-semibold ${step.active ? 'text-gray-900' : 'text-gray-400'}`}>
                            {step.title}
                          </h4>
                          <p className="text-sm text-gray-600">{step.description}</p>
                        </div>
                        {step.time && (
                          <span className="text-sm text-gray-500 mt-1 md:mt-0">{step.time}</span>
                        )}
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              {/* Tracking Info */}
              {currentOrder.trackingNumber && (
                <div className="mt-8 p-4 bg-blue-50 border border-blue-200 rounded-lg">
                  <h4 className="font-semibold text-blue-900 mb-2">Tracking Information</h4>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <p className="text-sm text-blue-700">Tracking Number</p>
                      <p className="font-medium">{currentOrder.trackingNumber}</p>
                    </div>
                    {currentOrder.carrier && (
                      <div>
                        <p className="text-sm text-blue-700">Carrier</p>
                        <p className="font-medium">{currentOrder.carrier}</p>
                      </div>
                    )}
                  </div>
                </div>
              )}
            </div>

            {/* Order Items */}
            <div className="bg-white rounded-lg shadow p-6">
              <h2 className="text-xl font-bold text-gray-900 mb-6">Order Items</h2>
              
              <div className="space-y-6">
                {currentOrder.items?.map((item, index) => (
                  <div key={index} className="flex items-start border-b pb-6 last:border-0 last:pb-0">
                    <div className="w-20 h-20 bg-gray-100 rounded-lg overflow-hidden flex-shrink-0">
                      <img
                        src={item.image || '/images/default-product.jpg'}
                        alt={item.name}
                        className="w-full h-full object-cover"
                      />
                    </div>
                    <div className="ml-4 flex-1">
                      <div className="flex flex-col md:flex-row md:items-start justify-between">
                        <div>
                          <h3 className="font-semibold text-gray-900">{item.name}</h3>
                          <div className="mt-2 text-sm text-gray-600">
                            <p>Quantity: {item.quantity}</p>
                            <p>Price: {formatPrice(item.price)} each</p>
                          </div>
                        </div>
                        <div className="mt-4 md:mt-0 md:text-right">
                          <p className="text-lg font-semibold text-gray-900">
                            {formatPrice(item.price * item.quantity)}
                          </p>
                          {item.status === 'delivered' && (
                            <button className="mt-2 text-sm text-primary-600 hover:text-primary-700">
                              Leave Review
                            </button>
                          )}
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Right Column - Order Information */}
          <div className="space-y-6">
            {/* Order Summary */}
            <div className="bg-white rounded-lg shadow p-6">
              <h2 className="text-xl font-bold text-gray-900 mb-4">Order Summary</h2>
              
              <div className="space-y-3">
                <div className="flex justify-between">
                  <span className="text-gray-600">Subtotal</span>
                  <span className="font-medium">
                    {formatPrice(currentOrder.subtotal)}
                  </span>
                </div>
                
                <div className="flex justify-between">
                  <span className="text-gray-600">Shipping</span>
                  <span className="font-medium">
                    {currentOrder.shippingFee === 0 ? 'FREE' : formatPrice(currentOrder.shippingFee)}
                  </span>
                </div>
                
                <div className="flex justify-between">
                  <span className="text-gray-600">Tax</span>
                  <span className="font-medium">
                    {formatPrice(currentOrder.taxAmount)}
                  </span>
                </div>
                
                <div className="border-t pt-3">
                  <div className="flex justify-between text-lg font-bold">
                    <span>Total</span>
                    <span className="text-primary-600">
                      {formatPrice(currentOrder.totalAmount)}
                    </span>
                  </div>
                </div>
              </div>
            </div>

            {/* Payment Information */}
            <div className="bg-white rounded-lg shadow p-6">
              <h2 className="text-xl font-bold text-gray-900 mb-4 flex items-center">
                <FiCreditCard className="mr-2" />
                Payment Information
              </h2>
              
              <div className="space-y-3">
                <div>
                  <p className="text-sm text-gray-600">Payment Method</p>
                  <p className="font-medium">{currentOrder.payment?.method?.toUpperCase() || 'N/A'}</p>
                </div>
                
                <div>
                  <p className="text-sm text-gray-600">Payment Status</p>
                  <p className={`font-medium ${
                    currentOrder.payment?.status === 'completed' ? 'text-green-600' :
                    currentOrder.payment?.status === 'pending' ? 'text-yellow-600' :
                    'text-red-600'
                  }`}>
                    {currentOrder.payment?.status?.toUpperCase() || 'PENDING'}
                  </p>
                </div>
                
                {currentOrder.payment?.transactionId && (
                  <div>
                    <p className="text-sm text-gray-600">Transaction ID</p>
                    <p className="text-sm font-medium">{currentOrder.payment.transactionId}</p>
                  </div>
                )}
              </div>
            </div>

            {/* Shipping Address */}
            <div className="bg-white rounded-lg shadow p-6">
              <h2 className="text-xl font-bold text-gray-900 mb-4">Shipping Address</h2>
              
              <div className="space-y-1">
                <p className="font-medium">{currentOrder.shippingAddress?.fullName}</p>
                <p className="text-gray-600">{currentOrder.shippingAddress?.addressLine1}</p>
                {currentOrder.shippingAddress?.addressLine2 && (
                  <p className="text-gray-600">{currentOrder.shippingAddress.addressLine2}</p>
                )}
                <p className="text-gray-600">
                  {currentOrder.shippingAddress?.city}, {currentOrder.shippingAddress?.state}
                </p>
                <p className="text-gray-600">
                  {currentOrder.shippingAddress?.postalCode}, {currentOrder.shippingAddress?.country}
                </p>
                <p className="text-gray-600 mt-2">📞 {currentOrder.shippingAddress?.phone}</p>
              </div>
            </div>

            {/* Customer Support */}
            <div className="bg-blue-50 border border-blue-200 rounded-lg p-6">
              <h3 className="font-semibold text-blue-900 mb-3 flex items-center">
                <FiMessageSquare className="mr-2" />
                Need Help?
              </h3>
              <p className="text-sm text-blue-700 mb-4">
                Have questions about your order? Our support team is here to help.
              </p>
              <div className="space-y-2">
                <p className="text-sm text-blue-900">📧 support@marketstack.com</p>
                <p className="text-sm text-blue-900">📞 +923021199258</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default OrderDetails;