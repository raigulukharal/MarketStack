import api from './api/axiosConfig.js';

export const vendorService = {
  // Get vendor dashboard stats
  getDashboardStats: async () => {
    const response = await api.get('/vendor/dashboard/stats');
    return response.data;
  },

  // Get vendor analytics
  getAnalytics: async (params = {}) => {
    const response = await api.get('/vendor/analytics', { params });
    return response.data;
  },
};