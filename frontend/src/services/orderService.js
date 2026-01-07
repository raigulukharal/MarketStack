import axiosInstance from './api/axiosConfig.js';

export const orderService = {
  // Create new order
  async createOrder(orderData) {
    try {
      const response = await axiosInstance.post('/orders', orderData);
      return response.data;
    } catch (error) {
      throw error.response?.data || error;
    }
  },

  // Get user orders
  async getMyOrders(params = {}) {
    try {
      const response = await axiosInstance.get('/orders', {
        params
      });
      return response.data;
    } catch (error) {
      throw error.response?.data || error;
    }
  },

  // Get single order
  async getOrderById(orderId) {
    try {
      const response = await axiosInstance.get(`/orders/${orderId}`);
      return response.data;
    } catch (error) {
      throw error.response?.data || error;
    }
  },

  // Get vendor orders
  async getVendorOrders(params = {}) {
    try {
      const response = await axiosInstance.get('/orders/vendor/mine', { params });
      return response.data;
    } catch (error) {
      throw error.response?.data || error;
    }
  },

  // Update order status
  async updateOrderStatus(orderId, statusData) {
    try {
      const response = await axiosInstance.put(
        `/orders/${orderId}/status`,
        statusData
      );
      return response.data;
    } catch (error) {
      throw error.response?.data || error;
    }
  },

  // ✅ Cancel order (customer)
  async cancelOrder(orderId, reason) {
    try {
      const response = await axiosInstance.post(`/orders/${orderId}/cancel`, { 
        reason 
      });
      return response.data;
    } catch (error) {
      throw error.response?.data || error;
    }
  },

  // ✅ Cancel order (vendor)
  async cancelOrderVendor(orderId, statusData) {
    try {
      const response = await axiosInstance.put(
        `/orders/${orderId}/status`,
        statusData
      );
      return response.data;
    } catch (error) {
      throw error.response?.data || error;
    }
  },

  // Get order statistics
  async getOrderStats(params = {}) {
    try {
      const response = await axiosInstance.get('/orders/stats', { params });
      return response.data;
    } catch (error) {
      throw error.response?.data || error;
    }
  },

  // ✅ STRIPE PAYMENT FUNCTIONS
  async createStripePaymentIntent(paymentData) {
    try {
      const response = await axiosInstance.post('/payments/stripe/create-payment-intent', paymentData);
      return response.data;
    } catch (error) {
      console.error('Stripe payment intent error:', error);
      throw error.response?.data || error;
    }
  },

  async verifyStripePayment(verificationData) {
    try {
      const response = await axiosInstance.post('/payments/stripe/confirm', verificationData);
      return response.data;
    } catch (error) {
      console.error('Stripe payment verification error:', error);
      throw error.response?.data || error;
    }
  },

  async getPaymentIntentStatus(paymentIntentId) {
    try {
      const response = await axiosInstance.get(`/payments/stripe/payment-intent/${paymentIntentId}`);
      return response.data;
    } catch (error) {
      throw error.response?.data || error;
    }
  },

  async createStripeRefund(refundData) {
    try {
      const response = await axiosInstance.post('/payments/stripe/refund', refundData);
      return response.data;
    } catch (error) {
      throw error.response?.data || error;
    }
  },

  async getTestCards() {
    try {
      const response = await axiosInstance.get('/payments/stripe/test-cards');
      return response.data;
    } catch (error) {
      throw error.response?.data || error;
    }
  },

  // ✅ Update order item status (vendor specific)
  async updateOrderItemStatus(orderId, itemId, statusData) {
    try {
      const response = await axiosInstance.put(
        `/orders/${orderId}/items/${itemId}/status`,
        statusData
      );
      return response.data;
    } catch (error) {
      throw error.response?.data || error;
    }
  },

  // ✅ Create payment method
  async createPaymentMethod(cardData) {
    try {
      const response = await axiosInstance.post('/payments/stripe/payment-method', cardData);
      return response.data;
    } catch (error) {
      throw error.response?.data || error;
    }
  },

  // ✅ Get customer payment methods
  async getCustomerPaymentMethods() {
    try {
      const response = await axiosInstance.get('/payments/stripe/payment-methods');
      return response.data;
    } catch (error) {
      throw error.response?.data || error;
    }
  },

  // ✅ Process payment webhook (for testing)
  async processPaymentWebhook(webhookData) {
    try {
      const response = await axiosInstance.post('/orders/payment/webhook', webhookData);
      return response.data;
    } catch (error) {
      throw error.response?.data || error;
    }
  },

  // ✅ Get payment history
  async getPaymentHistory(params = {}) {
    try {
      const response = await axiosInstance.get('/payments/history', { params });
      return response.data;
    } catch (error) {
      throw error.response?.data || error;
    }
  },

  // ✅ Generate invoice for order
  async generateInvoice(orderId) {
    try {
      const response = await axiosInstance.get(`/orders/${orderId}/invoice`);
      return response.data;
    } catch (error) {
      throw error.response?.data || error;
    }
  },

  // ✅ Get shipping methods
  async getShippingMethods() {
    try {
      const response = await axiosInstance.get('/orders/shipping/methods');
      return response.data;
    } catch (error) {
      throw error.response?.data || error;
    }
  },

  // ✅ Calculate shipping cost
  async calculateShipping(addressData) {
    try {
      const response = await axiosInstance.post('/orders/shipping/calculate', addressData);
      return response.data;
    } catch (error) {
      throw error.response?.data || error;
    }
  },

  // ✅ Track order
  async trackOrder(orderId) {
    try {
      const response = await axiosInstance.get(`/orders/${orderId}/track`);
      return response.data;
    } catch (error) {
      throw error.response?.data || error;
    }
  },

  // ✅ Get order by order number
  async getOrderByNumber(orderNumber) {
    try {
      const response = await axiosInstance.get(`/orders/number/${orderNumber}`);
      return response.data;
    } catch (error) {
      throw error.response?.data || error;
    }
  },

  // ✅ Bulk update order status (admin only)
  async bulkUpdateOrderStatus(updateData) {
    try {
      const response = await axiosInstance.put('/orders/bulk/status', updateData);
      return response.data;
    } catch (error) {
      throw error.response?.data || error;
    }
  },

  // ✅ Get recent orders
  async getRecentOrders(limit = 10) {
    try {
      const response = await axiosInstance.get('/orders/recent', {
        params: { limit }
      });
      return response.data;
    } catch (error) {
      throw error.response?.data || error;
    }
  },

  // ✅ Export orders (admin only)
  async exportOrders(params = {}) {
    try {
      const response = await axiosInstance.get('/orders/export', {
        params,
        responseType: 'blob'
      });
      return response.data;
    } catch (error) {
      throw error.response?.data || error;
    }
  },

  // ✅ Get vendor dashboard stats
  async getVendorDashboardStats() {
    try {
      const response = await axiosInstance.get('/vendor/dashboard/stats');
      return response.data;
    } catch (error) {
      throw error.response?.data || error;
    }
  },

  // ✅ Get admin dashboard stats
  async getAdminDashboardStats() {
    try {
      const response = await axiosInstance.get('/admin/dashboard/stats');
      return response.data;
    } catch (error) {
      throw error.response?.data || error;
    }
  }
};