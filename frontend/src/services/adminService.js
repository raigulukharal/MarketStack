import api from './api/axiosConfig';

export const adminService = {
  // Vendor Requests
  getVendorRequests: async (status = 'pending') => {
    try {
      const response = await api.get(`/admin/vendor-requests?status=${status}`);
      return response.data;
    } catch (error) {
      console.error('Error fetching vendor requests:', error);
      throw error;
    }
  },

  approveVendorRequest: async (userId) => {
    try {
      const response = await api.put(`/admin/vendor-requests/${userId}/approve`);
      return response.data;
    } catch (error) {
      console.error('Error approving vendor request:', error);
      throw error;
    }
  },

  rejectVendorRequest: async (userId, rejectionReason) => {
    try {
      const response = await api.put(`/admin/vendor-requests/${userId}/reject`, {
        rejectionReason
      });
      return response.data;
    } catch (error) {
      console.error('Error rejecting vendor request:', error);
      throw error;
    }
  },

  // Admin Stats
  getAdminStats: async () => {
    try {
      const response = await api.get('/admin/stats');
      return response.data;
    } catch (error) {
      console.error('Error fetching admin stats:', error);
      throw error;
    }
  },

  // Users Management
  getAllUsers: async (params = {}) => {
    try {
      const response = await api.get('/admin/users', { params });
      return response.data;
    } catch (error) {
      console.error('Error fetching users:', error);
      throw error;
    }
  },

  updateUserRole: async (userId, role) => {
    try {
      const response = await api.put(`/admin/users/${userId}/role`, { role });
      return response.data;
    } catch (error) {
      console.error('Error updating user role:', error);
      throw error;
    }
  },

  suspendUser: async (userId, reason) => {
    try {
      const response = await api.put(`/admin/users/${userId}/suspend`, { reason });
      return response.data;
    } catch (error) {
      console.error('Error suspending user:', error);
      throw error;
    }
  },

  activateUser: async (userId) => {
    try {
      const response = await api.put(`/admin/users/${userId}/activate`);
      return response.data;
    } catch (error) {
      console.error('Error activating user:', error);
      throw error;
    }
  },

  // Orders Management
  getAllOrders: async (params = {}) => {
    try {
      const response = await api.get('/admin/orders', { params });
      return response.data;
    } catch (error) {
      console.error('Error fetching orders:', error);
      throw error;
    }
  },

  updateOrderStatus: async (orderId, status, notes) => {
    try {
      const response = await api.put(`/admin/orders/${orderId}/status`, {
        status,
        notes
      });
      return response.data;
    } catch (error) {
      console.error('Error updating order status:', error);
      throw error;
    }
  },

  // Products Management
  getAllProducts: async (params = {}) => {
    try {
      const response = await api.get('/admin/products', { params });
      return response.data;
    } catch (error) {
      console.error('Error fetching products:', error);
      throw error;
    }
  },

  deleteProduct: async (productId) => {
    try {
      const response = await api.delete(`/admin/products/${productId}`);
      return response.data;
    } catch (error) {
      console.error('Error deleting product:', error);
      throw error;
    }
  },

  // Analytics
  getPlatformAnalytics: async (period = '30d') => {
    try {
      const response = await api.get(`/admin/analytics?period=${period}`);
      return response.data;
    } catch (error) {
      console.error('Error fetching analytics:', error);
      throw error;
    }
  },

  getSalesReport: async (params = {}) => {
    try {
      const response = await api.get('/admin/sales-report', { params });
      return response.data;
    } catch (error) {
      console.error('Error fetching sales report:', error);
      throw error;
    }
  },

  getRecentActivities: async () => {
    try {
      const response = await api.get('/admin/recent-activities');
      return response.data;
    } catch (error) {
      console.error('Error fetching recent activities:', error);
      throw error;
    }
  }
};