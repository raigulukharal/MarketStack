// services/cartService.js - COMPLETE VERSION
import api from './api/axiosConfig.js';

export const cartService = {
  // Get user's cart
  getCart: async () => {
    try {
      console.log('Fetching cart from server...');
      const response = await api.get('/cart');
      console.log('Cart fetched successfully:', response.data);
      return response.data;
    } catch (error) {
      console.warn('Cart API not available:', error.message);
      throw error;
    }
  },

  // Add item to cart
  addToCart: async (productId, quantity = 1) => {
    try {
      console.log('Adding to cart:', { productId, quantity });
      const response = await api.post('/cart/add', { productId, quantity });
      console.log('Add to cart successful:', response.data);
      return response.data;
    } catch (error) {
      console.error('Add to cart failed:', error.response?.data || error.message);
      throw error;
    }
  },

  // Update cart item quantity
  updateCartItem: async (itemId, quantity) => {
    try {
      console.log('Updating cart item:', { itemId, quantity });
      const response = await api.put(`/cart/${itemId}`, { quantity });
      return response.data;
    } catch (error) {
      console.warn('Update cart failed:', error.message);
      throw error;
    }
  },

  // Remove item from cart
  removeFromCart: async (itemId) => {
    try {
      console.log('Removing from cart:', itemId);
      const response = await api.delete(`/cart/${itemId}`);
      return response.data;
    } catch (error) {
      console.warn('Remove from cart failed:', error.message);
      throw error;
    }
  },

  // Clear cart
  clearCart: async () => {
    try {
      console.log('Clearing cart...');
      const response = await api.post('/cart/clear');
      console.log('Cart cleared successfully');
      return response.data;
    } catch (error) {
      console.warn('Clear cart failed:', error.message);
      throw error;
    }
  },

  // ✅ NEW: Sync local cart with server
  syncLocalCart: async (localCartItems) => {
    try {
      console.log('Syncing local cart with server...', localCartItems);
      const response = await api.post('/cart/sync-local', { 
        localCart: { items: localCartItems } 
      });
      console.log('Cart sync successful:', response.data);
      return response.data;
    } catch (error) {
      console.warn('Cart sync failed:', error.message);
      throw error;
    }
  },

  // ✅ NEW: Merge guest cart with user cart after login
  mergeCartAfterLogin: async () => {
    try {
      // Get local cart from localStorage
      const localCart = JSON.parse(localStorage.getItem('cart') || '{}');
      
      if (localCart.items && localCart.items.length > 0) {
        console.log('Merging local cart after login:', localCart.items.length, 'items');
        
        // Sync local cart to server
        const response = await api.post('/cart/sync-local', { 
          localCart: { items: localCart.items } 
        });
        
        // Clear local cart after successful sync
        localStorage.removeItem('cart');
        console.log('Local cart merged successfully');
        
        return response.data;
      }
      return null;
    } catch (error) {
      console.warn('Cart merge failed:', error.message);
      // Don't throw error - let user continue
      return null;
    }
  }
};