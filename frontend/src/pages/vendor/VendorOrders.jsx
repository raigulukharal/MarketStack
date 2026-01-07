import React, { useEffect, useState } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { getVendorOrders, updateOrderStatus } from '../../store/slices/orderSlice.js';
import { toast } from 'react-hot-toast';
import { 
  FiPackage, 
  FiTruck, 
  FiCheckCircle, 
  FiClock, 
  FiFilter,
  FiDownload,
  FiSearch,
  FiXCircle,
  FiEye,
  FiCalendar,
  FiChevronDown,
  FiChevronUp,
  FiMessageSquare,
  FiRefreshCw
} from 'react-icons/fi';
import { MdCancel, MdExpandMore, MdExpandLess } from 'react-icons/md';

// ❌ REMOVE EXCHANGE_RATE - We only use PKR
// const EXCHANGE_RATE = 280; // DELETE THIS LINE

const VendorOrders = () => {
  const dispatch = useDispatch();
  const { vendorOrders, loading } = useSelector((state) => state.order);
  const { user } = useSelector((state) => state.auth);
  
  const [filter, setFilter] = useState('all');
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [statusUpdate, setStatusUpdate] = useState({
    status: '',
    trackingNumber: '',
    carrier: '',
    adminNotes: ''
  });
  const [expandedOrders, setExpandedOrders] = useState({});
  const [isRefreshing, setIsRefreshing] = useState(false);

  // ✅ FIXED: Format PKR directly (no conversion needed)
  const formatToPKR = (pkrAmount) => {
    const amount = parseFloat(pkrAmount) || 0;
    return `Rs. ${amount.toLocaleString('en-PK', {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2
    })}`;
  };

  // ✅ FIXED: Short format for PKR
  const formatToPKRShort = (pkrAmount) => {
    const amount = parseFloat(pkrAmount) || 0;
    return `Rs. ${amount.toLocaleString('en-PK')}`;
  };

  useEffect(() => {
    fetchVendorOrders();
  }, [dispatch]);

  const fetchVendorOrders = async () => {
    try {
      await dispatch(getVendorOrders()).unwrap();
    } catch (error) {
      console.error('Failed to fetch vendor orders:', error);
      toast.error('Failed to load orders');
    }
  };

  const handleRefresh = async () => {
    setIsRefreshing(true);
    await fetchVendorOrders();
    setIsRefreshing(false);
    toast.success('Orders refreshed');
  };

  const getVendorItems = (order) => {
    if (!user || !order.items) return [];
    return order.items.filter(item => 
      item.vendor?.toString() === user._id.toString()
    );
  };

  const toggleOrderExpansion = (orderId) => {
    setExpandedOrders(prev => ({
      ...prev,
      [orderId]: !prev[orderId]
    }));
  };

  const filteredOrders = vendorOrders?.filter(order => {
    if (filter !== 'all' && order.status !== filter) return false;
    
    if (searchTerm) {
      const searchLower = searchTerm.toLowerCase();
      return (
        order.orderNumber?.toLowerCase().includes(searchLower) ||
        order.customer?.name?.toLowerCase().includes(searchLower) ||
        order.customer?.email?.toLowerCase().includes(searchLower) ||
        order._id?.toLowerCase().includes(searchLower)
      );
    }
    
    return true;
  }) || [];

  const handleStatusUpdate = async () => {
    if (!selectedOrder) {
      toast.error('Please select an order');
      return;
    }

    if (!statusUpdate.status && !statusUpdate.trackingNumber && !statusUpdate.carrier && !statusUpdate.adminNotes) {
      toast.error('Please make some changes');
      return;
    }

    if (statusUpdate.status === selectedOrder.status && 
        !statusUpdate.trackingNumber && 
        !statusUpdate.carrier && 
        !statusUpdate.adminNotes) {
      toast.error('No changes to update');
      return;
    }

    try {
      const updateData = {
        orderId: selectedOrder._id,
        status: statusUpdate.status || selectedOrder.status
      };

      if (statusUpdate.trackingNumber) {
        updateData.trackingNumber = statusUpdate.trackingNumber;
      }
      
      if (statusUpdate.carrier) {
        updateData.carrier = statusUpdate.carrier;
      }
      
      if (statusUpdate.adminNotes) {
        updateData.adminNotes = statusUpdate.adminNotes;
      }

      console.log('Sending update data:', updateData);
      await dispatch(updateOrderStatus(updateData)).unwrap();
      
      toast.success('Order updated successfully');
      setSelectedOrder(null);
      setStatusUpdate({ 
        status: '', 
        trackingNumber: '', 
        carrier: '',
        adminNotes: '' 
      });
    } catch (error) {
      console.error('Update error:', error);
      toast.error(error.message || 'Failed to update order');
    }
  };

  const formatDate = (dateString) => {
    if (!dateString) return 'N/A';
    const date = new Date(dateString);
    return date.toLocaleDateString('en-IN', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'pending':
        return 'bg-yellow-100 text-yellow-800 border border-yellow-200';
      case 'confirmed':
        return 'bg-blue-100 text-blue-800 border border-blue-200';
      case 'processing':
        return 'bg-purple-100 text-purple-800 border border-purple-200';
      case 'shipped':
        return 'bg-orange-100 text-orange-800 border border-orange-200';
      case 'delivered':
        return 'bg-green-100 text-green-800 border border-green-200';
      case 'cancelled':
        return 'bg-red-100 text-red-800 border border-red-200';
      case 'refunded':
        return 'bg-gray-100 text-gray-800 border border-gray-200';
      default:
        return 'bg-gray-100 text-gray-800 border border-gray-200';
    }
  };

  const getStatusOptions = (currentStatus, userRole) => {
    const baseOptions = [];
    
    switch (currentStatus) {
      case 'pending':
        baseOptions.push(
          { value: 'confirmed', label: 'Confirmed' },
          { value: 'processing', label: 'Processing' },
          { value: 'cancelled', label: 'Cancel Order' }
        );
        break;
      case 'confirmed':
        baseOptions.push(
          { value: 'processing', label: 'Processing' },
          { value: 'shipped', label: 'Shipped' },
          { value: 'cancelled', label: 'Cancel Order' }
        );
        break;
      case 'processing':
        baseOptions.push(
          { value: 'shipped', label: 'Shipped' },
          { value: 'cancelled', label: 'Cancel Order' }
        );
        break;
      case 'shipped':
        baseOptions.push(
          { value: 'delivered', label: 'Delivered' },
          { value: 'cancelled', label: 'Cancel Order' }
        );
        break;
      case 'delivered':
        if (userRole === 'admin') {
          baseOptions.push(
            { value: 'cancelled', label: 'Cancel Order' }
          );
        }
        break;
      case 'cancelled':
        if (userRole === 'admin') {
          baseOptions.push(
            { value: 'processing', label: 'Processing (Admin Override)' },
            { value: 'shipped', label: 'Shipped (Admin Override)' },
            { value: 'delivered', label: 'Delivered (Admin Override)' }
          );
        }
        break;
      default:
        break;
    }
    
    return baseOptions;
  };

  const calculateVendorTotal = (order) => {
    const vendorItems = getVendorItems(order);
    return vendorItems.reduce((total, item) => {
      return total + (item.price * item.quantity);
    }, 0);
  };

  const stats = {
    totalOrders: vendorOrders?.length || 0,
    pendingOrders: vendorOrders?.filter(o => o.status === 'pending').length || 0,
    confirmedOrders: vendorOrders?.filter(o => o.status === 'confirmed').length || 0,
    processingOrders: vendorOrders?.filter(o => o.status === 'processing').length || 0,
    shippedOrders: vendorOrders?.filter(o => o.status === 'shipped').length || 0,
    deliveredOrders: vendorOrders?.filter(o => o.status === 'delivered').length || 0,
    cancelledOrders: vendorOrders?.filter(o => o.status === 'cancelled').length || 0,
    totalRevenue: vendorOrders?.reduce((sum, order) => sum + calculateVendorTotal(order), 0) || 0
  };

  if (loading && !isRefreshing) {
    return (
      <div className="container mx-auto px-4 py-16">
        <div className="flex flex-col items-center justify-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
          <p className="mt-4 text-gray-600">Loading vendor orders...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="max-w-7xl mx-auto">
        <div className="flex flex-col md:flex-row md:items-center justify-between mb-8">
          <div>
            <h1 className="text-3xl font-bold text-gray-900 mb-2">Vendor Orders</h1>
            <p className="text-gray-600">Manage and track all orders for your products</p>
          </div>
          <button
            onClick={handleRefresh}
            disabled={isRefreshing}
            className="mt-4 md:mt-0 px-4 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700 transition-colors flex items-center disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <FiRefreshCw className={`w-4 h-4 mr-2 ${isRefreshing ? 'animate-spin' : ''}`} />
            {isRefreshing ? 'Refreshing...' : 'Refresh Orders'}
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
          <div className="bg-white rounded-lg shadow p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">Total Orders</p>
                <p className="text-xl font-bold text-gray-900">{stats.totalOrders}</p>
              </div>
              <div className="p-2 bg-blue-50 rounded-lg">
                <FiPackage className="w-5 h-5 text-blue-600" />
              </div>
            </div>
          </div>

          <div className="bg-white rounded-lg shadow p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">In Progress</p>
                <p className="text-xl font-bold text-blue-600">
                  {stats.confirmedOrders + stats.processingOrders + stats.shippedOrders}
                </p>
              </div>
              <div className="p-2 bg-green-50 rounded-lg">
                <FiClock className="w-5 h-5 text-green-600" />
              </div>
            </div>
          </div>

          <div className="bg-white rounded-lg shadow p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">Delivered</p>
                <p className="text-xl font-bold text-green-600">{stats.deliveredOrders}</p>
              </div>
              <div className="p-2 bg-green-50 rounded-lg">
                <FiCheckCircle className="w-5 h-5 text-green-600" />
              </div>
            </div>
          </div>

          <div className="bg-white rounded-lg shadow p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">Total Revenue</p>
                <p className="text-xl font-bold text-primary-600">
                  {/* ✅ FIXED: Direct PKR display */}
                  Rs. {(parseFloat(stats.totalRevenue) || 0).toLocaleString('en-PK')}
                </p>
              </div>
              <div className="p-2 bg-purple-50 rounded-lg">
                <span className="text-purple-600 font-bold text-lg">Rs</span>
              </div>
            </div>
          </div>
        </div>

        <div className="mb-6">
          <div className="flex flex-wrap gap-2">
            {[
              { value: 'all', label: 'All Orders', count: stats.totalOrders, color: 'bg-gray-100 text-gray-800' },
              { value: 'pending', label: 'Pending', count: stats.pendingOrders, color: 'bg-yellow-100 text-yellow-800' },
              { value: 'confirmed', label: 'Confirmed', count: stats.confirmedOrders, color: 'bg-blue-100 text-blue-800' },
              { value: 'processing', label: 'Processing', count: stats.processingOrders, color: 'bg-purple-100 text-purple-800' },
              { value: 'shipped', label: 'Shipped', count: stats.shippedOrders, color: 'bg-orange-100 text-orange-800' },
              { value: 'delivered', label: 'Delivered', count: stats.deliveredOrders, color: 'bg-green-100 text-green-800' },
              { value: 'cancelled', label: 'Cancelled', count: stats.cancelledOrders, color: 'bg-red-100 text-red-800' }
            ].map((item) => (
              <button
                key={item.value}
                onClick={() => setFilter(item.value)}
                className={`px-4 py-2 rounded-full text-sm font-medium flex items-center transition-all ${filter === item.value ? item.color + ' ring-2 ring-offset-1 ring-opacity-50' : 'bg-gray-100 text-gray-700 hover:bg-gray-200'}`}
              >
                <span>{item.label}</span>
                <span className={`ml-2 px-1.5 py-0.5 rounded-full text-xs ${filter === item.value ? 'bg-white' : 'bg-gray-200'}`}>
                  {item.count}
                </span>
              </button>
            ))}
          </div>
        </div>

        <div className="mb-8 bg-white rounded-lg shadow p-4">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="md:col-span-2">
              <div className="relative">
                <FiSearch className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
                <input
                  type="text"
                  placeholder="Search by order number, customer name or email..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full pl-10 pr-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                />
              </div>
            </div>

            <div>
              <div className="relative">
                <FiFilter className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 z-10" />
                <select
                  value={filter}
                  onChange={(e) => setFilter(e.target.value)}
                  className="w-full pl-10 pr-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent appearance-none bg-white"
                >
                  <option value="all">All Statuses</option>
                  <option value="pending">Pending</option>
                  <option value="confirmed">Confirmed</option>
                  <option value="processing">Processing</option>
                  <option value="shipped">Shipped</option>
                  <option value="delivered">Delivered</option>
                  <option value="cancelled">Cancelled</option>
                </select>
                <FiChevronDown className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
              </div>
            </div>
          </div>
        </div>

        {filteredOrders.length === 0 ? (
          <div className="bg-white rounded-lg shadow p-8 text-center">
            <div className="w-20 h-20 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <FiPackage className="w-10 h-10 text-gray-400" />
            </div>
            <h3 className="text-xl font-semibold text-gray-900 mb-2">No orders found</h3>
            <p className="text-gray-600">
              {searchTerm
                ? "No orders match your search criteria."
                : "You haven't received any orders yet."
              }
            </p>
          </div>
        ) : (
          <div className="space-y-4">
            {filteredOrders.map((order) => {
              const vendorItems = getVendorItems(order);
              const vendorTotal = calculateVendorTotal(order);
              const isExpanded = expandedOrders[order._id];

              return (
                <div key={order._id} className="bg-white rounded-lg shadow overflow-hidden hover:shadow-md transition-shadow">
                  <div 
                    className="p-4 border-b cursor-pointer hover:bg-gray-50"
                    onClick={() => toggleOrderExpansion(order._id)}
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex-1">
                        <div className="flex items-center space-x-2 mb-2">
                          <span className={`px-3 py-1 rounded-full text-xs font-medium ${getStatusColor(order.status)}`}>
                            {order.status.toUpperCase()}
                          </span>
                          {!order.viewedByVendors?.some(v => v.vendor?.toString() === user?._id) && (
                            <span className="px-2 py-1 bg-red-100 text-red-800 rounded-full text-xs font-medium border border-red-200">
                              NEW
                            </span>
                          )}
                          {order.payment?.status === 'refunded' && (
                            <span className="px-2 py-1 bg-gray-100 text-gray-800 rounded-full text-xs font-medium border border-gray-200">
                              REFUNDED
                            </span>
                          )}
                        </div>
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                          <div>
                            <h3 className="text-lg font-semibold text-gray-900">
                              Order #{order.orderNumber}
                            </h3>
                            <div className="text-sm text-gray-600 mt-1 space-y-1">
                              <p className="flex items-center">
                                <FiCalendar className="w-3 h-3 mr-1" />
                                {formatDate(order.createdAt)}
                              </p>
                              <p className="truncate">Customer: {order.customer?.name || 'N/A'}</p>
                            </div>
                          </div>
                          <div>
                            <p className="text-sm text-gray-600">Payment Method</p>
                            <p className="font-medium">{order.payment?.method?.toUpperCase() || 'N/A'}</p>
                            <p className="text-sm text-gray-600 mt-1">Payment Status</p>
                            <p className={`font-medium ${order.payment?.status === 'completed' ? 'text-green-600' : 'text-yellow-600'}`}>
                              {order.payment?.status?.toUpperCase() || 'N/A'}
                            </p>
                          </div>
                          <div className="text-right">
                            {/* ✅ FIXED: Direct PKR display */}
                            <div className="text-xl font-bold text-primary-600">
                              Rs. {(parseFloat(vendorTotal) || 0).toLocaleString('en-PK')}
                            </div>
                            <p className="text-sm text-gray-600">
                              Your items: {vendorItems.length} item(s)
                            </p>
                            <div className="mt-1">
                              <button className="text-sm text-primary-600 hover:text-primary-700 flex items-center justify-end w-full">
                                {isExpanded ? 'Show Less' : 'Show Details'}
                                {isExpanded ? <MdExpandLess className="ml-1" /> : <MdExpandMore className="ml-1" />}
                              </button>
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>

                  {isExpanded && (
                    <div className="border-b">
                      <div className="p-4 bg-gray-50">
                        <h4 className="font-semibold text-gray-900 mb-2 flex items-center">
                          <FiMessageSquare className="w-4 h-4 mr-2" />
                          Customer Details
                        </h4>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                          <div>
                            <p className="text-sm text-gray-600">Name</p>
                            <p className="font-medium">{order.customer?.name || 'N/A'}</p>
                          </div>
                          <div>
                            <p className="text-sm text-gray-600">Email</p>
                            <p className="font-medium">{order.customer?.email || 'N/A'}</p>
                          </div>
                          <div>
                            <p className="text-sm text-gray-600">Phone</p>
                            <p className="font-medium">{order.customer?.phone || 'N/A'}</p>
                          </div>
                        </div>
                      </div>

                      <div className="p-4">
                        <h4 className="font-semibold text-gray-900 mb-2">Shipping Address</h4>
                        {order.shippingAddress ? (
                          <div className="text-sm text-gray-600">
                            <p>{order.shippingAddress.street}</p>
                            <p>{order.shippingAddress.city}, {order.shippingAddress.state}</p>
                            <p>{order.shippingAddress.country} - {order.shippingAddress.zipCode}</p>
                          </div>
                        ) : (
                          <p className="text-sm text-gray-500">No shipping address provided</p>
                        )}
                      </div>

                      <div className="p-4 bg-gray-50">
                        <h4 className="font-semibold text-gray-900 mb-4 flex items-center">
                          <FiPackage className="w-4 h-4 mr-2" />
                          Your Products in this Order
                        </h4>
                        <div className="space-y-3">
                          {vendorItems.map((item, index) => (
                            <div key={index} className="flex items-center border-b pb-3 last:border-0 last:pb-0">
                              <div className="w-12 h-12 bg-gray-100 rounded-lg overflow-hidden flex-shrink-0">
                                <img
                                  src={item.image || '/images/default-product.jpg'}
                                  alt={item.name}
                                  className="w-full h-full object-cover"
                                  onError={(e) => {
                                    e.target.src = '/images/default-product.jpg';
                                  }}
                                />
                              </div>
                              <div className="ml-4 flex-1">
                                <div className="flex justify-between items-start">
                                  <div>
                                    <h5 className="font-medium text-gray-900">{item.name}</h5>
                                    <div className="text-gray-600 text-sm mt-1 space-y-1">
                                      <p>Quantity: <span className="font-medium">{item.quantity}</span></p>
                                      {/* ✅ FIXED: Direct PKR display */}
                                      <p>Price per unit: <span className="font-medium">Rs. {(parseFloat(item.price) || 0).toLocaleString('en-PK')}</span></p>
                                    </div>
                                  </div>
                                  <div className="text-right">
                                    {/* ✅ FIXED: Direct PKR display */}
                                    <div className="font-semibold text-lg">
                                      Rs. {(parseFloat(item.price) * parseFloat(item.quantity) || 0).toLocaleString('en-PK')}
                                    </div>
                                    <div className="text-sm text-gray-500">
                                      Item total
                                    </div>
                                  </div>
                                </div>
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>

                      <div className="p-4">
                        <div className="flex flex-col sm:flex-row sm:items-center justify-between">
                          <div className="mb-4 sm:mb-0">
                            <h5 className="font-medium text-gray-900 mb-1">Shipping Info</h5>
                            {order.trackingNumber ? (
                              <div className="text-sm text-gray-600">
                                <p><span className="font-medium">Tracking:</span> {order.trackingNumber}</p>
                                {order.carrier && <p><span className="font-medium">Carrier:</span> {order.carrier}</p>}
                                <p className="text-xs text-gray-500 mt-1">
                                  Last updated: {formatDate(order.updatedAt)}
                                </p>
                              </div>
                            ) : (
                              <p className="text-sm text-gray-500">No tracking information available</p>
                            )}
                          </div>
                          <div className="flex flex-wrap gap-2">
                            <button
                              onClick={(e) => {
                                e.stopPropagation();
                                setSelectedOrder(order);
                                setStatusUpdate({
                                  status: order.status,
                                  trackingNumber: order.trackingNumber || '',
                                  carrier: order.carrier || '',
                                  adminNotes: ''
                                });
                              }}
                              className="px-4 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700 transition-colors text-sm font-medium flex items-center"
                            >
                              <FiEye className="w-4 h-4 mr-1" />
                              Update Status
                            </button>
                            {order.status !== 'cancelled' && order.status !== 'delivered' && (
                              <button
                                onClick={(e) => {
                                  e.stopPropagation();
                                  setSelectedOrder(order);
                                  setStatusUpdate({
                                    status: 'cancelled',
                                    trackingNumber: '',
                                    carrier: '',
                                    adminNotes: ''
                                  });
                                }}
                                className="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors text-sm font-medium flex items-center"
                              >
                                <MdCancel className="w-4 h-4 mr-1" />
                                Cancel Order
                              </button>
                            )}
                          </div>
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}

        {selectedOrder && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
            <div className="bg-white rounded-lg shadow-xl max-w-md w-full max-h-[90vh] overflow-y-auto">
              <div className="p-6">
                <div className="flex justify-between items-center mb-4">
                  <h3 className="text-lg font-semibold text-gray-900">
                    Update Order #{selectedOrder.orderNumber}
                  </h3>
                  <button
                    onClick={() => {
                      setSelectedOrder(null);
                      setStatusUpdate({ status: '', trackingNumber: '', carrier: '', adminNotes: '' });
                    }}
                    className="text-gray-400 hover:text-gray-500"
                  >
                    <FiXCircle className="w-5 h-5" />
                  </button>
                </div>
                
                <div className="mb-6 p-3 bg-gray-50 rounded-lg">
                  <div className="flex justify-between items-center">
                    <div>
                      <p className="text-sm text-gray-600">Current Status</p>
                      <span className={`px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(selectedOrder.status)}`}>
                        {selectedOrder.status.toUpperCase()}
                      </span>
                    </div>
                    <div>
                      <p className="text-sm text-gray-600">Customer</p>
                      <p className="font-medium">{selectedOrder.customer?.name || 'N/A'}</p>
                    </div>
                  </div>
                </div>
                
                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Update Status
                    </label>
                    <select
                      value={statusUpdate.status}
                      onChange={(e) => setStatusUpdate(prev => ({ ...prev, status: e.target.value }))}
                      className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                    >
                      <option value="">Keep current status</option>
                      {getStatusOptions(selectedOrder.status, user?.role).map(option => (
                        <option key={option.value} value={option.value}>
                          {option.label}
                        </option>
                      ))}
                    </select>
                    <p className="text-xs text-gray-500 mt-1">
                      {selectedOrder.status === 'cancelled' && user?.role !== 'admin' 
                        ? "Cancelled orders cannot be changed. Contact admin for assistance."
                        : "Select a new status or leave unchanged"}
                    </p>
                  </div>

                  {(statusUpdate.status === 'shipped' || statusUpdate.status === 'delivered' || 
                    selectedOrder.status === 'shipped' || selectedOrder.status === 'delivered') && (
                    <>
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">
                          Tracking Number
                        </label>
                        <input
                          type="text"
                          value={statusUpdate.trackingNumber}
                          onChange={(e) => setStatusUpdate(prev => ({ ...prev, trackingNumber: e.target.value }))}
                          className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                          placeholder={selectedOrder.trackingNumber || "Enter tracking number"}
                        />
                      </div>

                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">
                          Carrier
                        </label>
                        <input
                          type="text"
                          value={statusUpdate.carrier}
                          onChange={(e) => setStatusUpdate(prev => ({ ...prev, carrier: e.target.value }))}
                          className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                          placeholder={selectedOrder.carrier || "e.g., FedEx, UPS, DHL"}
                        />
                      </div>
                    </>
                  )}

                  {(statusUpdate.status === 'cancelled' || statusUpdate.adminNotes) && (
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        {statusUpdate.status === 'cancelled' ? 'Cancellation Reason' : 'Notes'}
                        <span className="text-red-500">*</span>
                      </label>
                      <textarea
                        value={statusUpdate.adminNotes}
                        onChange={(e) => setStatusUpdate(prev => ({ ...prev, adminNotes: e.target.value }))}
                        className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                        rows="3"
                        placeholder={statusUpdate.status === 'cancelled' 
                          ? 'Please provide reason for cancellation...' 
                          : 'Add any notes for the customer...'
                        }
                        required={statusUpdate.status === 'cancelled'}
                      />
                      <p className="text-xs text-gray-500 mt-1">
                        {statusUpdate.status === 'cancelled' 
                          ? 'This reason will be shared with the customer'
                          : 'Optional notes for internal reference'
                        }
                      </p>
                    </div>
                  )}

                  <div className="flex justify-end space-x-3 pt-4 border-t">
                    <button
                      onClick={() => {
                        setSelectedOrder(null);
                        setStatusUpdate({ status: '', trackingNumber: '', carrier: '', adminNotes: '' });
                      }}
                      className="px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors"
                    >
                      Cancel
                    </button>
                    <button
                      onClick={handleStatusUpdate}
                      disabled={statusUpdate.status === 'cancelled' && !statusUpdate.adminNotes}
                      className={`px-4 py-2 text-white rounded-lg transition-colors flex items-center ${
                        statusUpdate.status === 'cancelled' 
                          ? 'bg-red-600 hover:bg-red-700 disabled:bg-red-300' 
                          : 'bg-primary-600 hover:bg-primary-700 disabled:bg-primary-300'
                      }`}
                    >
                      {statusUpdate.status === 'cancelled' ? 'Cancel Order' : 'Update Order'}
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {filteredOrders.length > 0 && (
          <div className="mt-8 pt-6 border-t">
            <div className="flex flex-col md:flex-row md:items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">
                  Showing {filteredOrders.length} of {vendorOrders?.length || 0} orders
                </p>
                <p className="text-xs text-gray-500 mt-1">
                  {filter !== 'all' && `Filtered by: ${filter}`}
                </p>
              </div>
              <div className="mt-4 md:mt-0">
                <button
                  onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
                  className="px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors text-sm"
                >
                  Back to Top
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default VendorOrders;