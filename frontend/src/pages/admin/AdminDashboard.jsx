import React, { useState, useEffect } from 'react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import AdminSidebar from '../../components/admin/AdminSidebar';
import { adminService } from '../../services/adminService';
import { toast } from 'react-toastify';

// ❌ REMOVE EXCHANGE_RATE - We only use PKR
// const EXCHANGE_RATE = 280; // DELETE THIS LINE

const AdminDashboard = () => {
  const [stats, setStats] = useState(null);
  const [analytics, setAnalytics] = useState(null);
  const [recentActivities, setRecentActivities] = useState(null);
  const [loading, setLoading] = useState(true);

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
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      setLoading(true);
      
      const [statsData, analyticsData, activitiesData] = await Promise.allSettled([
        adminService.getAdminStats(),
        adminService.getPlatformAnalytics('7d'),
        adminService.getRecentActivities()
      ]);

      if (statsData.status === 'fulfilled') {
        setStats(statsData.value.stats);
      } else {
        console.error('Failed to fetch stats:', statsData.reason);
        toast.error('Failed to load stats');
      }

      if (analyticsData.status === 'fulfilled') {
        const analytics = analyticsData.value.analytics;
        // ✅ FIXED: No conversion needed - revenue already in PKR
        // Remove the conversion logic
        // if (analytics && analytics.orderGrowth) {
        //   analytics.orderGrowth = analytics.orderGrowth.map(item => ({
        //     ...item,
        //     revenue: item.revenue * EXCHANGE_RATE
        //   }));
        // }
        setAnalytics(analytics);
      } else {
        console.error('Failed to fetch analytics:', analyticsData.reason);
      }

      if (activitiesData.status === 'fulfilled') {
        setRecentActivities(activitiesData.value.recentActivities);
      } else {
        console.error('Failed to fetch activities:', activitiesData.reason);
      }

    } catch (error) {
      toast.error('Failed to load dashboard data');
      console.error('Dashboard error:', error);
    } finally {
      setLoading(false);
    }
  };

  const statsCards = stats ? [
    { 
      title: 'Total Users', 
      value: stats.totalUsers || 0, 
      icon: '👥', 
      color: 'blue',
      tooltip: 'Total registered users'
    },
    { 
      title: 'Total Vendors', 
      value: stats.totalVendors || 0, 
      icon: '🏪', 
      color: 'green',
      tooltip: 'Verified vendors on platform'
    },
    { 
      title: 'Total Orders', 
      value: stats.totalOrders || 0, 
      icon: '📦', 
      color: 'purple',
      tooltip: 'Total orders placed'
    },
    { 
      title: 'Total Revenue', 
      // ✅ FIXED: Direct PKR display
      value: formatToPKRShort(stats.totalRevenue || 0), 
      icon: '💰', 
      color: 'indigo',
      tooltip: 'Total revenue generated'
    },
    { 
      title: 'Pending Requests', 
      value: stats.pendingVendorRequests || 0, 
      icon: '⏳', 
      color: 'yellow',
      tooltip: 'Vendor requests pending review'
    },
    { 
      title: 'Total Products', 
      value: stats.totalProducts || 0, 
      icon: '🛍️', 
      color: 'pink',
      tooltip: 'Total products listed'
    },
  ] : [];

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex">
        <AdminSidebar />
        <div className="flex-1 p-8">
          <div className="animate-pulse">
            <div className="h-8 bg-gray-200 rounded w-1/4 mb-8"></div>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-8">
              {[...Array(6)].map((_, i) => (
                <div key={i} className="h-32 bg-gray-200 rounded"></div>
              ))}
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 flex">
      <AdminSidebar />
      
      <div className="flex-1 p-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900">Admin Dashboard</h1>
          <p className="text-gray-600 mt-2">
            Welcome back! Here's what's happening with your platform today.
          </p>
          <button
            onClick={fetchDashboardData}
            className="mt-4 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 flex items-center"
          >
            <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
            </svg>
            Refresh Data
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-8">
          {statsCards.map((stat, index) => (
            <div 
              key={index} 
              className="bg-white rounded-xl shadow p-6 hover:shadow-lg transition-shadow cursor-pointer"
              title={stat.tooltip}
            >
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-600">{stat.title}</p>
                  <p className="text-2xl font-bold text-gray-900 mt-2">{stat.value}</p>
                  
                  {stat.title === 'Total Users' && stats && (
                    <div className="text-xs text-gray-500 mt-1">
                      <span className="text-green-600">+{stats.newUsersLast30Days || 0}</span> last 30 days
                    </div>
                  )}
                  
                  {stat.title === 'Total Orders' && stats && (
                    <div className="text-xs text-gray-500 mt-1">
                      {/* ✅ FIXED: Direct PKR display */}
                      Avg: {formatToPKRShort(stats.avgOrderValue || 0)}
                    </div>
                  )}
                </div>
                <div className={`text-3xl p-3 rounded-lg ${
                  stat.color === 'blue' ? 'bg-blue-100 text-blue-600' :
                  stat.color === 'green' ? 'bg-green-100 text-green-600' :
                  stat.color === 'purple' ? 'bg-purple-100 text-purple-600' :
                  stat.color === 'indigo' ? 'bg-indigo-100 text-indigo-600' :
                  stat.color === 'yellow' ? 'bg-yellow-100 text-yellow-600' :
                  'bg-pink-100 text-pink-600'
                }`}>
                  {stat.icon}
                </div>
              </div>
            </div>
          ))}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-8">
          <div className="bg-white rounded-xl shadow p-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Revenue Trend</h3>
            <div className="h-80">
              {analytics?.orderGrowth ? (
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={analytics.orderGrowth.slice(0, 7)}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis 
                      dataKey="_id" 
                      tickFormatter={(value) => {
                        if (!value) return '';
                        return `${value.month}/${value.day}`;
                      }}
                    />
                    <YAxis />
                    {/* ✅ FIXED: Tooltip shows direct PKR */}
                    <Tooltip 
                      formatter={(value) => [formatToPKRShort(value), 'Revenue']}
                      labelFormatter={(value) => `Date: ${value.month}/${value.day}`}
                    />
                    <Legend />
                    <Bar 
                      dataKey="revenue" 
                      name="Daily Revenue" 
                      fill="#8B5CF6" 
                      radius={[4, 4, 0, 0]}
                    />
                  </BarChart>
                </ResponsiveContainer>
              ) : (
                <div className="h-full flex items-center justify-center text-gray-500">
                  No revenue data available
                </div>
              )}
            </div>
          </div>

          <div className="bg-white rounded-xl shadow p-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Platform Summary</h3>
            <div className="space-y-6">
              <div>
                <h4 className="font-medium text-gray-700 mb-3">Order Status Distribution</h4>
                <div className="space-y-2">
                  {[
                    { label: 'Pending', value: 15, color: 'bg-yellow-100 text-yellow-800' },
                    { label: 'Processing', value: 25, color: 'bg-blue-100 text-blue-800' },
                    { label: 'Shipped', value: 30, color: 'bg-purple-100 text-purple-800' },
                    { label: 'Delivered', value: 100, color: 'bg-green-100 text-green-800' },
                    { label: 'Cancelled', value: 5, color: 'bg-red-100 text-red-800' },
                  ].map((item, index) => (
                    <div key={index} className="flex items-center">
                      <div className="w-32 text-sm text-gray-600">{item.label}</div>
                      <div className="flex-1">
                        <div className="h-2 bg-gray-200 rounded-full overflow-hidden">
                          <div 
                            className={`h-full ${item.color.split(' ')[0]}`}
                            style={{ width: `${Math.min(item.value, 100)}%` }}
                          ></div>
                        </div>
                      </div>
                      <div className="w-12 text-right">
                        <span className={`text-xs px-2 py-1 rounded-full ${item.color}`}>
                          {item.value}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div>
                <h4 className="font-medium text-gray-700 mb-3">Quick Stats</h4>
                <div className="grid grid-cols-2 gap-4">
                  <div className="bg-gray-50 p-4 rounded-lg">
                    <div className="text-sm text-gray-600">Avg. Order Value</div>
                    {/* ✅ FIXED: Direct PKR display */}
                    <div className="text-lg font-bold text-gray-900">
                      {formatToPKRShort(stats?.avgOrderValue || 0)}
                    </div>
                  </div>
                  <div className="bg-gray-50 p-4 rounded-lg">
                    <div className="text-sm text-gray-600">Conversion Rate</div>
                    <div className="text-lg font-bold text-gray-900">
                      {stats && stats.totalUsers > 0 
                        ? ((stats.totalOrders / stats.totalUsers) * 100).toFixed(1) 
                        : '0'}%
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-xl shadow p-6">
          <div className="flex justify-between items-center mb-6">
            <h3 className="text-lg font-semibold text-gray-900">Recent Activities</h3>
            <div className="text-sm text-gray-500">
              Last updated: {new Date().toLocaleTimeString()}
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <h4 className="font-medium text-gray-700 mb-4 flex items-center">
                <span className="mr-2">📦</span> Recent Orders
              </h4>
              <div className="space-y-3">
                {recentActivities?.recentOrders && recentActivities.recentOrders.length > 0 ? (
                  recentActivities.recentOrders.slice(0, 5).map((order) => (
                    <div key={order._id} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                      <div>
                        <p className="font-medium text-sm">{order.orderId}</p>
                        <p className="text-xs text-gray-600">
                          {order.user?.name || 'Customer'}
                        </p>
                      </div>
                      <div className="text-right">
                        {/* ✅ FIXED: Direct PKR display */}
                        <p className="font-semibold">{formatToPKRShort(order.totalAmount)}</p>
                        <span className={`text-xs px-2 py-1 rounded-full ${
                          order.status === 'delivered' ? 'bg-green-100 text-green-800' :
                          order.status === 'pending' ? 'bg-yellow-100 text-yellow-800' :
                          order.status === 'processing' ? 'bg-blue-100 text-blue-800' :
                          'bg-gray-100 text-gray-800'
                        }`}>
                          {order.status}
                        </span>
                      </div>
                    </div>
                  ))
                ) : (
                  <div className="text-center py-4 text-gray-500">
                    No recent orders
                  </div>
                )}
              </div>
            </div>

            <div>
              <h4 className="font-medium text-gray-700 mb-4 flex items-center">
                <span className="mr-2">👥</span> Recent Users
              </h4>
              <div className="space-y-3">
                {recentActivities?.recentUsers && recentActivities.recentUsers.length > 0 ? (
                  recentActivities.recentUsers.slice(0, 5).map((user) => (
                    <div key={user._id} className="flex items-center p-3 bg-gray-50 rounded-lg">
                      <div className="h-10 w-10 rounded-full bg-gray-200 flex items-center justify-center mr-3">
                        {user.avatar ? (
                          <img src={user.avatar} alt={user.name} className="h-10 w-10 rounded-full" />
                        ) : (
                          <span className="text-sm font-medium">
                            {user.name?.charAt(0).toUpperCase()}
                          </span>
                        )}
                      </div>
                      <div className="flex-1">
                        <p className="font-medium text-sm">{user.name}</p>
                        <p className="text-xs text-gray-600">{user.email}</p>
                      </div>
                      <span className={`text-xs px-2 py-1 rounded-full ${
                        user.role === 'admin' ? 'bg-red-100 text-red-800' :
                        user.role === 'vendor' ? 'bg-blue-100 text-blue-800' :
                        'bg-green-100 text-green-800'
                      }`}>
                        {user.role}
                      </span>
                    </div>
                  ))
                ) : (
                  <div className="text-center py-4 text-gray-500">
                    No recent users
                  </div>
                )}
              </div>
            </div>
          </div>

          {recentActivities?.lowStockProducts && recentActivities.lowStockProducts.length > 0 && (
            <div className="mt-6 pt-6 border-t border-gray-200">
              <h4 className="font-medium text-gray-700 mb-4 flex items-center">
                <span className="mr-2">⚠️</span> Low Stock Products
              </h4>
              <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
                <div className="flex justify-between items-center mb-2">
                  <span className="text-sm font-medium text-yellow-800">
                    {recentActivities.lowStockProducts.length} products low in stock
                  </span>
                  <a 
                    href="/admin/products" 
                    className="text-sm text-yellow-700 hover:text-yellow-800"
                  >
                    View All →
                  </a>
                </div>
                <div className="grid grid-cols-2 gap-2">
                  {recentActivities.lowStockProducts.slice(0, 4).map((product) => (
                    <div key={product._id} className="text-xs bg-yellow-100 p-2 rounded">
                      <div className="font-medium truncate">{product.name}</div>
                      <div className="text-yellow-700">
                        Stock: {product.quantity}/{product.lowStockThreshold}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default AdminDashboard;