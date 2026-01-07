import React, { useState, useEffect } from 'react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';
import { adminService } from '../../services/adminService';
import AdminSidebar from '../../components/admin/AdminSidebar';
import { toast } from 'react-toastify';

// ❌ REMOVE EXCHANGE_RATE - We only use PKR
// const EXCHANGE_RATE = 280; // DELETE THIS LINE

const Analytics = () => {
  const [analytics, setAnalytics] = useState(null);
  const [salesReport, setSalesReport] = useState(null);
  const [loading, setLoading] = useState(true);
  const [period, setPeriod] = useState('30d');
  const [reportGroupBy, setReportGroupBy] = useState('day');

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
    fetchAnalytics();
    fetchSalesReport();
  }, [period, reportGroupBy]);

  const fetchAnalytics = async () => {
    try {
      setLoading(true);
      const data = await adminService.getPlatformAnalytics(period);
      const analyticsData = data.analytics;
      
      // ✅ FIXED: No conversion needed - revenue already in PKR
      // Remove all conversion logic
      // if (analyticsData) {
      //   if (analyticsData.topProducts) {
      //     analyticsData.topProducts = analyticsData.topProducts.map(product => ({
      //       ...product,
      //       totalRevenue: product.totalRevenue * EXCHANGE_RATE
      //     }));
      //   }
        
      //   if (analyticsData.topVendors) {
      //     analyticsData.topVendors = analyticsData.topVendors.map(vendor => ({
      //       ...vendor,
      //       totalRevenue: vendor.totalRevenue * EXCHANGE_RATE
      //     }));
      //   }
      // }
      
      setAnalytics(analyticsData);
    } catch (error) {
      toast.error('Failed to fetch analytics');
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  const fetchSalesReport = async () => {
    try {
      const data = await adminService.getSalesReport({
        groupBy: reportGroupBy
      });
      
      // ✅ FIXED: No conversion needed - sales data already in PKR
      // Remove all conversion logic
      // if (data) {
      //   if (data.summary) {
      //     data.summary = {
      //       ...data.summary,
      //       totalRevenue: data.summary.totalRevenue * EXCHANGE_RATE,
      //       avgOrderValue: data.summary.avgOrderValue * EXCHANGE_RATE
      //     };
      //   }
        
      //   if (data.report) {
      //     data.report = data.report.map(row => ({
      //       ...row,
      //       totalSales: row.totalSales * EXCHANGE_RATE,
      //       avgOrderValue: row.avgOrderValue * EXCHANGE_RATE
      //     }));
      //   }
      // }
      
      setSalesReport(data);
    } catch (error) {
      console.error('Failed to fetch sales report:', error);
    }
  };

  const COLORS = ['#0088FE', '#00C49F', '#FFBB28', '#FF8042', '#8884D8'];

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex">
        <AdminSidebar />
        <div className="flex-1 p-8">
          <div className="text-center">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
            <p className="mt-4 text-gray-600">Loading analytics...</p>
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
          <h1 className="text-3xl font-bold text-gray-900">Analytics Dashboard</h1>
          <p className="text-gray-600 mt-2">
            Platform insights and performance metrics
          </p>
          
          <div className="flex space-x-4 mt-4">
            <select
              value={period}
              onChange={(e) => setPeriod(e.target.value)}
              className="border border-gray-300 rounded-lg px-4 py-2"
            >
              <option value="7d">Last 7 Days</option>
              <option value="30d">Last 30 Days</option>
              <option value="90d">Last 90 Days</option>
              <option value="1y">Last Year</option>
            </select>
            
            <select
              value={reportGroupBy}
              onChange={(e) => setReportGroupBy(e.target.value)}
              className="border border-gray-300 rounded-lg px-4 py-2"
            >
              <option value="day">Daily</option>
              <option value="week">Weekly</option>
              <option value="month">Monthly</option>
            </select>
            
            <button
              onClick={() => {
                fetchAnalytics();
                fetchSalesReport();
              }}
              className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
            >
              Refresh
            </button>
          </div>
        </div>

        <div className="bg-white rounded-xl shadow p-6 mb-8">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Top Products</h3>
          <div className="h-80">
            {analytics?.topProducts && analytics.topProducts.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={analytics.topProducts}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="productName" />
                  <YAxis />
                  {/* ✅ FIXED: Tooltip shows direct PKR */}
                  <Tooltip 
                    formatter={(value, name) => {
                      if (name === 'totalRevenue') return [formatToPKRShort(value), 'Revenue'];
                      return [value, name];
                    }}
                  />
                  <Legend />
                  <Bar dataKey="totalSold" name="Units Sold" fill="#8884d8" />
                  <Bar dataKey="totalRevenue" name="Revenue (Rs)" fill="#82ca9d" />
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-full flex items-center justify-center text-gray-500">
                No product data available
              </div>
            )}
          </div>
        </div>

        <div className="bg-white rounded-xl shadow p-6 mb-8">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Top Vendors</h3>
          <div className="h-80">
            {analytics?.topVendors && analytics.topVendors.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={analytics.topVendors}
                    cx="50%"
                    cy="50%"
                    labelLine={false}
                    label={(entry) => entry.vendorName}
                    outerRadius={80}
                    fill="#8884d8"
                    dataKey="totalRevenue"
                  >
                    {analytics.topVendors.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  {/* ✅ FIXED: Tooltip shows direct PKR */}
                  <Tooltip formatter={(value) => [formatToPKRShort(value), 'Revenue']} />
                </PieChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-full flex items-center justify-center text-gray-500">
                No vendor data available
              </div>
            )}
          </div>
        </div>

        {salesReport && (
          <div className="bg-white rounded-xl shadow p-6 mb-8">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Sales Report</h3>
            
            <div className="mb-6 p-4 bg-blue-50 rounded-lg">
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                <div>
                  <div className="text-sm text-gray-600">Total Revenue</div>
                  {/* ✅ FIXED: Direct PKR display */}
                  <div className="text-xl font-bold text-gray-900">
                    {formatToPKRShort(salesReport.summary?.totalRevenue || 0)}
                  </div>
                </div>
                <div>
                  <div className="text-sm text-gray-600">Total Orders</div>
                  <div className="text-xl font-bold text-gray-900">
                    {salesReport.summary?.totalOrders}
                  </div>
                </div>
                <div>
                  <div className="text-sm text-gray-600">Avg Order Value</div>
                  {/* ✅ FIXED: Direct PKR display */}
                  <div className="text-xl font-bold text-gray-900">
                    {formatToPKRShort(salesReport.summary?.avgOrderValue || 0)}
                  </div>
                </div>
                <div>
                  <div className="text-sm text-gray-600">Unique Customers</div>
                  <div className="text-xl font-bold text-gray-900">
                    {salesReport.summary?.uniqueCustomers}
                  </div>
                </div>
              </div>
            </div>

            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-gray-200">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                      Period
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                      Sales
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                      Orders
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                      Avg Order
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                      Customers
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-200">
                  {salesReport.report?.map((row, index) => (
                    <tr key={index}>
                      <td className="px-6 py-4 text-sm">{row.date}</td>
                      <td className="px-6 py-4 text-sm font-bold">
                        {/* ✅ FIXED: Direct PKR display */}
                        {formatToPKRShort(row.totalSales || 0)}
                      </td>
                      <td className="px-6 py-4 text-sm">{row.orderCount}</td>
                      <td className="px-6 py-4 text-sm">
                        {/* ✅ FIXED: Direct PKR display */}
                        {formatToPKRShort(row.avgOrderValue || 0)}
                      </td>
                      <td className="px-6 py-4 text-sm">{row.customerCount}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        <div className="bg-white rounded-xl shadow p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">User Growth</h3>
          <div className="h-80">
            {analytics?.userGrowth && analytics.userGrowth.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={analytics.userGrowth}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis 
                    dataKey="_id" 
                    tickFormatter={(value) => {
                      if (!value) return '';
                      return `${value.month}/${value.day}`;
                    }}
                  />
                  <YAxis />
                  <Tooltip />
                  <Legend />
                  <Bar dataKey="count" name="New Users" fill="#8884d8" />
                  <Bar dataKey="vendors" name="New Vendors" fill="#82ca9d" />
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-full flex items-center justify-center text-gray-500">
                No user growth data available
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Analytics;