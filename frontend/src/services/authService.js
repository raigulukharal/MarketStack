import axiosInstance from './api/axiosConfig.js';
import { API_ENDPOINTS } from './api/endpoints.js';

class AuthService {
  // Register user
  async register(userData) {
    try {
      console.log('📤 Register request:', { ...userData, password: '[HIDDEN]' });
      
      const response = await axiosInstance.post(
        API_ENDPOINTS.AUTH.REGISTER,
        userData
      );
      
      console.log('✅ Register response:', response.data.message);
      
      if (response.data.token) {
        localStorage.setItem('token', response.data.token);
        localStorage.setItem('user', JSON.stringify(response.data.user));
      }
      return response.data;
    } catch (error) {
      console.error('❌ Register error:', {
        status: error.response?.status,
        data: error.response?.data,
        message: error.message
      });
      
      // Return the error response data for proper handling in Redux
      const errorData = error.response?.data || { 
        message: 'Registration failed. Please try again.' 
      };
      throw errorData;
    }
  }

  // Login user
  async login(credentials) {
    try {
      console.log('🔐 Login request:', { email: credentials.email });
      
      const response = await axiosInstance.post(
        API_ENDPOINTS.AUTH.LOGIN,
        credentials
      );
      
      console.log('✅ Login response:', { email: credentials.email, success: true });
      
      if (response.data.token) {
        localStorage.setItem('token', response.data.token);
        localStorage.setItem('user', JSON.stringify(response.data.user));
      }
      return response.data;
    } catch (error) {
      console.error('❌ Login error:', {
        email: credentials.email,
        status: error.response?.status,
        data: error.response?.data,
        message: error.response?.data?.message || error.message
      });
      
      throw error.response?.data || { 
        message: 'Login failed. Please check your credentials.' 
      };
    }
  }
  // Logout user
  async logout() {
    try {
      await axiosInstance.post(API_ENDPOINTS.AUTH.LOGOUT);
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      return { success: true };
    } catch (error) {
      console.error('❌ Logout error:', error);
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      throw error;
    }
  }

  // Request vendor role
  async requestVendorRole(vendorData) {
    try {
      const response = await axiosInstance.post(
        API_ENDPOINTS.AUTH.REQUEST_VENDOR,
        vendorData
      );
      // Update user in localStorage
      if (response.data.user) {
        const currentUser = this.getUser();
        const updatedUser = { ...currentUser, ...response.data.user };
        localStorage.setItem('user', JSON.stringify(updatedUser));
      }
      return response.data;
    } catch (error) {
      console.error('❌ Vendor request error:', error);
      throw error.response?.data || { message: 'Vendor request failed' };
    }
  }

  // Get current user
  async getCurrentUser() {
    try {
      const response = await axiosInstance.get(API_ENDPOINTS.AUTH.ME);
      // Update localStorage
      if (response.data.user) {
        localStorage.setItem('user', JSON.stringify(response.data.user));
      }
      return response.data;
    } catch (error) {
      console.error('❌ Get current user error:', error);
      throw error;
    }
  }

  // Check if user is authenticated
  isAuthenticated() {
    const token = localStorage.getItem('token');
    return !!token;
  }

  // Get user role
  getUserRole() {
    const user = this.getUser();
    return user?.role || null;
  }

  // Get user data from localStorage
  getUser() {
    const userStr = localStorage.getItem('user');
    try {
      return userStr ? JSON.parse(userStr) : null;
    } catch (error) {
      console.error('❌ Error parsing user from localStorage:', error);
      return null;
    }
  }

  // Get token
  getToken() {
    return localStorage.getItem('token');
  }

  // Check vendor request status
  getVendorRequestStatus() {
    const user = this.getUser();
    return user?.vendorRequest?.status || 'none';
  }

  // Check if user can request vendor
  canRequestVendor() {
    const user = this.getUser();
    return user?.role === 'customer' && 
           (!user.vendorRequest || user.vendorRequest.status === 'none');
  }

  // Check if vendor request is pending
  isVendorRequestPending() {
    return this.getVendorRequestStatus() === 'pending';
  }
}

export default new AuthService();