import React, { useEffect, useState } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { Link } from 'react-router-dom';
import {
  FiPackage,
  FiEye,
  FiEyeOff,
  FiTrendingUp,
  FiShoppingCart,
  FiUsers,
  FiAlertCircle,
  FiGrid,
} from 'react-icons/fi';
import {
  LineChart,
  Line,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
} from 'recharts';
import { fetchVendorDashboardStats } from '../../store/slices/vendorSlice.js';

// ❌ REMOVE EXCHANGE_RATE - We only use PKR
// const EXCHANGE_RATE = 280; // DELETE THIS LINE

const VendorDashboard = () => {
  const dispatch = useDispatch();
  const { dashboardStats, loading } = useSelector((state) => state.vendor);
  const { vendorProducts } = useSelector((state) => state.products);
  
  const [timeRange, setTimeRange] = useState('30days');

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
    dispatch(fetchVendorDashboardStats());
  }, [dispatch]);

  if (loading || !dashboardStats) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="text-center py-12">
          <div className="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-primary-600"></div>
          <p className="mt-2 text-sm text-gray-500">Loading dashboard...</p>
        </div>
      </div>
    );
  }

  const stats = dashboardStats.products;
  const recentProducts = dashboardStats.recentProducts || [];
  const lowStockProducts = dashboardStats.lowStockProducts || [];
  const salesTrend = dashboardStats.salesTrend || [];
  const categoryDistribution = dashboardStats.categoryDistribution || [];

  // ✅ FIXED: Direct PKR in sales data (no conversion)
  const salesData = salesTrend.map(day => ({
    date: new Date(day.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
    sales: day.sales,
    revenue: parseFloat(day.revenue) || 0, // Direct PKR value
  }));

  // ✅ FIXED: Direct PKR in category data (no conversion)
  const categoryData = categoryDistribution.map(cat => ({
    name: cat.category,
    value: cat.count,
    revenue: parseFloat(cat.totalValue) || 0, // Direct PKR value
  }));

  const COLORS = ['#0088FE', '#00C49F', '#FFBB28', '#FF8042', '#8884D8'];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="md:flex md:items-center md:justify-between mb-8">
        <div className="flex-1 min-w-0">
          <h2 className="text-2xl font-bold leading-7 text-gray-900 sm:text-3xl sm:truncate">
            Vendor Dashboard
          </h2>
          <p className="mt-1 text-sm text-gray-500">
            Welcome back! Here's what's happening with your store today.
          </p>
        </div>
        <div className="mt-4 flex md:mt-0 space-x-3">
          <select
            value={timeRange}
            onChange={(e) => setTimeRange(e.target.value)}
            className="block w-40 pl-3 pr-10 py-2 text-base border border-gray-300 focus:outline-none focus:ring-primary-500 focus:border-primary-500 rounded-md sm:text-sm"
          >
            <option value="7days">Last 7 days</option>
            <option value="30days">Last 30 days</option>
            <option value="90days">Last 90 days</option>
            <option value="1year">Last year</option>
          </select>
          <Link
            to="/vendor/products/new"
            className="inline-flex items-center px-4 py-2 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-primary-600 hover:bg-primary-700"
          >
            <FiGrid className="w-4 h-4 mr-2" />
            Add Product
          </Link>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4 mb-8">
        <div className="bg-white overflow-hidden shadow rounded-lg">
          <div className="p-5">
            <div className="flex items-center">
              <div className="flex-shrink-0">
                <FiPackage className="h-6 w-6 text-gray-400" />
              </div>
              <div className="ml-5 w-0 flex-1">
                <dl>
                  <dt className="text-sm font-medium text-gray-500 truncate">
                    Total Products
                  </dt>
                  <dd className="text-lg font-medium text-gray-900">
                    {stats.totalProducts}
                  </dd>
                </dl>
              </div>
            </div>
            <div className="mt-4">
              <div className="text-sm text-gray-500">
                <span className="text-green-600 font-medium">
                  {stats.totalPublished}
                </span>{' '}
                published •{' '}
                <span className="text-blue-600 font-medium">
                  {stats.totalPublished}
                </span>{' '}
                draft
              </div>
            </div>
          </div>
          <div className="bg-gray-50 px-5 py-3">
            <div className="text-sm">
              <Link
                to="/vendor/products"
                className="font-medium text-primary-700 hover:text-primary-900"
              >
                View all products
              </Link>
            </div>
          </div>
        </div>

        <div className="bg-white overflow-hidden shadow rounded-lg">
          <div className="p-5">
            <div className="flex items-center">
              <div className="flex-shrink-0">
                <span className="text-green-400 font-bold text-lg">Rs</span>
              </div>
              <div className="ml-5 w-0 flex-1">
                <dl>
                  <dt className="text-sm font-medium text-gray-500 truncate">
                    Inventory Value
                  </dt>
                  {/* ✅ FIXED: Direct PKR display */}
                  <dd className="text-lg font-medium text-gray-900">
                    {formatToPKRShort(stats.totalValue || 0)}
                  </dd>
                </dl>
              </div>
            </div>
            <div className="mt-4">
              <div className="text-sm text-gray-500">
                Estimated profit:{' '}
                <span className="text-green-600 font-medium">
                  {/* ✅ FIXED: Direct PKR display */}
                  {formatToPKRShort(dashboardStats.estimatedProfit || 0)}
                </span>
              </div>
            </div>
          </div>
          <div className="bg-gray-50 px-5 py-3">
            <div className="text-sm">
              <span className="font-medium text-gray-700">
                {/* ✅ FIXED: Direct PKR display */}
                Cost: {formatToPKRShort(stats.totalCostValue || 0)}
              </span>
            </div>
          </div>
        </div>

        <div className="bg-white overflow-hidden shadow rounded-lg">
          <div className="p-5">
            <div className="flex items-center">
              <div className="flex-shrink-0">
                <FiTrendingUp className="h-6 w-6 text-blue-400" />
              </div>
              <div className="ml-5 w-0 flex-1">
                <dl>
                  <dt className="text-sm font-medium text-gray-500 truncate">
                    Total Views
                  </dt>
                  <dd className="text-lg font-medium text-gray-900">
                    {stats.totalViews}
                  </dd>
                </dl>
              </div>
            </div>
            <div className="mt-4">
              <div className="text-sm text-gray-500">
                <span className="font-medium">
                  {stats.totalSold} units sold
                </span>
              </div>
            </div>
          </div>
          <div className="bg-gray-50 px-5 py-3">
            <div className="text-sm">
              <div className="flex items-center">
                <FiShoppingCart className="w-4 h-4 text-gray-400 mr-1" />
                <span className="font-medium text-gray-700">
                  {stats.totalSold} total sales
                </span>
              </div>
            </div>
          </div>
        </div>

        <div className="bg-white overflow-hidden shadow rounded-lg">
          <div className="p-5">
            <div className="flex items-center">
              <div className="flex-shrink-0">
                <FiAlertCircle className="h-6 w-6 text-yellow-400" />
              </div>
              <div className="ml-5 w-0 flex-1">
                <dl>
                  <dt className="text-sm font-medium text-gray-500 truncate">
                    Stock Alerts
                  </dt>
                  <dd className="text-lg font-medium text-gray-900">
                    {stats.totalOutOfStock + stats.totalLowStock}
                  </dd>
                </dl>
              </div>
            </div>
            <div className="mt-4">
              <div className="text-sm text-gray-500">
                <span className="text-red-600 font-medium">
                  {stats.totalOutOfStock}
                </span>{' '}
                out of stock •{' '}
                <span className="text-yellow-600 font-medium">
                  {stats.totalLowStock}
                </span>{' '}
                low stock
              </div>
            </div>
          </div>
          <div className="bg-gray-50 px-5 py-3">
            <div className="text-sm">
              <Link
                to="/vendor/products?stockStatus=low-stock"
                className="font-medium text-primary-700 hover:text-primary-900"
              >
                View stock alerts
              </Link>
            </div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-8">
        <div className="bg-white shadow rounded-lg p-6">
          <h3 className="text-lg font-medium text-gray-900 mb-4">Sales Trend</h3>
          <div className="h-80">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={salesData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                <XAxis dataKey="date" stroke="#666" />
                <YAxis stroke="#666" />
                <Tooltip
                  contentStyle={{
                    backgroundColor: 'white',
                    border: '1px solid #e5e7eb',
                    borderRadius: '0.375rem',
                  }}
                  formatter={(value, name) => {
                    if (name === 'revenue') return [`Rs. ${value.toFixed(2)}`, 'Revenue'];
                    return [value, name];
                  }}
                />
                <Legend />
                <Line
                  type="monotone"
                  dataKey="sales"
                  stroke="#3B82F6"
                  strokeWidth={2}
                  dot={{ r: 4 }}
                  activeDot={{ r: 6 }}
                  name="Units Sold"
                />
                <Line
                  type="monotone"
                  dataKey="revenue"
                  stroke="#10B981"
                  strokeWidth={2}
                  dot={{ r: 4 }}
                  activeDot={{ r: 6 }}
                  name="Revenue (Rs)"
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="bg-white shadow rounded-lg p-6">
          <h3 className="text-lg font-medium text-gray-900 mb-4">Category Distribution</h3>
          <div className="h-80">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={categoryData}
                  cx="50%"
                  cy="50%"
                  labelLine={false}
                  label={({ name, percent }) => `${name}: ${(percent * 100).toFixed(0)}%`}
                  outerRadius={80}
                  fill="#8884d8"
                  dataKey="value"
                >
                  {categoryData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip
                  formatter={(value, name) => {
                    if (name === 'value') return [`${value} products`, 'Count'];
                    if (name === 'revenue') return [`Rs. ${value.toFixed(2)}`, 'Revenue'];
                    return [value, name];
                  }}
                />
                <Legend />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <div className="bg-white shadow rounded-lg">
          <div className="px-4 py-5 sm:px-6 border-b border-gray-200">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-medium text-gray-900">Recent Products</h3>
              <Link
                to="/vendor/products"
                className="text-sm text-primary-600 hover:text-primary-900"
              >
                View all
              </Link>
            </div>
          </div>
          <div className="px-4 py-5 sm:p-6">
            <div className="flow-root">
              <ul className="-mb-8">
                {recentProducts.map((product, idx) => (
                  <li key={product._id}>
                    <div className="relative pb-8">
                      {idx !== recentProducts.length - 1 && (
                        <span
                          className="absolute top-4 left-4 -ml-px h-full w-0.5 bg-gray-200"
                          aria-hidden="true"
                        />
                      )}
                      <div className="relative flex space-x-3">
                        <div>
                          <span className="h-8 w-8 rounded-full bg-gray-100 flex items-center justify-center ring-8 ring-white">
                            <FiPackage className="h-4 w-4 text-gray-500" />
                          </span>
                        </div>
                        <div className="min-w-0 flex-1 pt-1.5 flex justify-between space-x-4">
                          <div>
                            <p className="text-sm text-gray-900">
                              {product.name}
                            </p>
                            <p className="text-sm text-gray-500">
                              Added {new Date(product.createdAt).toLocaleDateString()}
                            </p>
                          </div>
                          <div className="text-right text-sm whitespace-nowrap text-gray-500">
                            {/* ✅ FIXED: Direct PKR display */}
                            <span className="font-medium text-gray-900">
                              Rs. {(parseFloat(product.price) || 0).toLocaleString('en-PK')}
                            </span>
                            <span className={`ml-2 inline-flex items-center px-2 py-0.5 rounded text-xs font-medium ${
                              product.isPublished
                                ? 'bg-green-100 text-green-800'
                                : 'bg-gray-100 text-gray-800'
                            }`}>
                              {product.isPublished ? 'Published' : 'Draft'}
                            </span>
                          </div>
                        </div>
                      </div>
                    </div>
                  </li>
                ))}
              </ul>
            </div>
            {recentProducts.length === 0 && (
              <div className="text-center py-4">
                <p className="text-sm text-gray-500">No recent products</p>
              </div>
            )}
          </div>
        </div>

        <div className="bg-white shadow rounded-lg">
          <div className="px-4 py-5 sm:px-6 border-b border-gray-200">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-medium text-gray-900">Low Stock Alerts</h3>
              <Link
                to="/vendor/products?stockStatus=low-stock"
                className="text-sm text-primary-600 hover:text-primary-900"
              >
                View all
              </Link>
            </div>
          </div>
          <div className="px-4 py-5 sm:p-6">
            <div className="flow-root">
              <ul className="-mb-8">
                {lowStockProducts.map((product, idx) => (
                  <li key={product._id}>
                    <div className="relative pb-8">
                      {idx !== lowStockProducts.length - 1 && (
                        <span
                          className="absolute top-4 left-4 -ml-px h-full w-0.5 bg-gray-200"
                          aria-hidden="true"
                        />
                      )}
                      <div className="relative flex space-x-3">
                        <div>
                          <span className="h-8 w-8 rounded-full bg-yellow-100 flex items-center justify-center ring-8 ring-white">
                            <FiAlertCircle className="h-4 w-4 text-yellow-600" />
                          </span>
                        </div>
                        <div className="min-w-0 flex-1 pt-1.5 flex justify-between space-x-4">
                          <div>
                            <p className="text-sm text-gray-900">
                              {product.name}
                            </p>
                            <p className="text-sm text-gray-500">
                              Only {product.quantity} left in stock
                            </p>
                          </div>
                          <div className="text-right text-sm whitespace-nowrap text-gray-500">
                            {/* ✅ FIXED: Direct PKR display */}
                            <span className="font-medium text-gray-900">
                              Rs. {(parseFloat(product.price) || 0).toLocaleString('en-PK')}
                            </span>
                            <span className="ml-2 text-yellow-600">
                              Threshold: {product.lowStockThreshold}
                            </span>
                          </div>
                        </div>
                      </div>
                    </div>
                  </li>
                ))}
              </ul>
            </div>
            {lowStockProducts.length === 0 && (
              <div className="text-center py-4">
                <p className="text-sm text-gray-500">No low stock products</p>
              </div>
            )}
          </div>
        </div>
      </div>

      <div className="mt-8 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
        <Link
          to="/vendor/products/new"
          className="bg-white overflow-hidden shadow rounded-lg hover:shadow-md transition-shadow duration-200"
        >
          <div className="p-5">
            <div className="flex items-center">
              <div className="flex-shrink-0 bg-primary-100 rounded-md p-3">
                <FiGrid className="h-6 w-6 text-primary-600" />
              </div>
              <div className="ml-5">
                <p className="text-sm font-medium text-gray-900">Add Product</p>
                <p className="text-sm text-gray-500">Create new product</p>
              </div>
            </div>
          </div>
        </Link>

        <Link
          to="/vendor/products"
          className="bg-white overflow-hidden shadow rounded-lg hover:shadow-md transition-shadow duration-200"
        >
          <div className="p-5">
            <div className="flex items-center">
              <div className="flex-shrink-0 bg-blue-100 rounded-md p-3">
                <FiPackage className="h-6 w-6 text-blue-600" />
              </div>
              <div className="ml-5">
                <p className="text-sm font-medium text-gray-900">Manage Products</p>
                <p className="text-sm text-gray-500">View all products</p>
              </div>
            </div>
          </div>
        </Link>

        <Link
          to="/vendor/orders"
          className="bg-white overflow-hidden shadow rounded-lg hover:shadow-md transition-shadow duration-200"
        >
          <div className="p-5">
            <div className="flex items-center">
              <div className="flex-shrink-0 bg-green-100 rounded-md p-3">
                <FiShoppingCart className="h-6 w-6 text-green-600" />
              </div>
              <div className="ml-5">
                <p className="text-sm font-medium text-gray-900">Orders</p>
                <p className="text-sm text-gray-500">Manage orders</p>
              </div>
            </div>
          </div>
        </Link>

        <Link
          to="/vendor/analytics"
          className="bg-white overflow-hidden shadow rounded-lg hover:shadow-md transition-shadow duration-200"
        >
          <div className="p-5">
            <div className="flex items-center">
              <div className="flex-shrink-0 bg-purple-100 rounded-md p-3">
                <FiTrendingUp className="h-6 w-6 text-purple-600" />
              </div>
              <div className="ml-5">
                <p className="text-sm font-medium text-gray-900">Analytics</p>
                <p className="text-sm text-gray-500">View detailed analytics</p>
              </div>
            </div>
          </div>
        </Link>
      </div>
    </div>
  );
};

export default VendorDashboard;