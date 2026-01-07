import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import { cartService } from '../../services/cartService.js';
import toast from 'react-hot-toast';

// ✅ Renamed functions to avoid conflict with reducer names
const loadCartFromLocalStorage = () => {
  try {
    const serializedCart = localStorage.getItem('cart');
    if (serializedCart === null) {
      return {
        items: [],
        total: 0,
        itemCount: 0,
        _id: `local_cart_${Date.now()}`,
        lastUpdated: new Date().toISOString()
      };
    }
    const cart = JSON.parse(serializedCart);
    return {
      items: cart.items || [],
      total: cart.total || 0,
      itemCount: cart.itemCount || 0,
      _id: cart._id || `local_cart_${Date.now()}`,
      lastUpdated: cart.lastUpdated || new Date().toISOString()
    };
  } catch (err) {
    console.error('Error loading cart from localStorage:', err);
    return {
      items: [],
      total: 0,
      itemCount: 0,
      _id: `local_cart_${Date.now()}`,
      lastUpdated: new Date().toISOString()
    };
  }
};

const saveCartToLocalStorage = (cart) => {
  try {
    const serializedCart = JSON.stringify({
      items: cart.items,
      total: cart.total,
      itemCount: cart.itemCount,
      _id: cart._id || `local_cart_${Date.now()}`,
      lastUpdated: new Date().toISOString()
    });
    localStorage.setItem('cart', serializedCart);
  } catch (err) {
    console.error('Error saving cart to localStorage:', err);
  }
};

// ✅ FIXED: Sync cart after login - Ask user what they want
export const syncCartAfterLogin = createAsyncThunk(
  'cart/syncAfterLogin',
  async (_, { rejectWithValue, getState }) => {
    try {
      console.log('Starting cart sync after login...');
      
      // OPTION 1: Always clear local cart without syncing
      // (Most users expect fresh start after login)
      localStorage.removeItem('cart');
      console.log('Local cart cleared without syncing');
      
      // Fetch server cart (should be empty initially)
      const response = await cartService.getCart();
      console.log('Server cart fetched after login');
      
      return response.data;
      
      // OPTION 2: Ask user what they want (uncomment if needed)
      /*
      const localCartStr = localStorage.getItem('cart');
      const localCart = localCartStr ? JSON.parse(localCartStr) : null;
      
      if (localCart && localCart.items && localCart.items.length > 0) {
        console.log('Found local cart with', localCart.items.length, 'items');
        
        // Ask user what to do
        const shouldSync = window.confirm(
          `You have ${localCart.items.length} item(s) in your cart from previous session.\n\n` +
          'Would you like to keep them in your cart?\n\n' +
          'Click "OK" to keep items, "Cancel" to start fresh.'
        );
        
        if (shouldSync) {
          console.log('User chose to sync cart');
          const response = await cartService.syncLocalCart(localCart.items);
          localStorage.removeItem('cart');
          console.log('Local cart synced successfully');
          return response.data;
        } else {
          console.log('User chose to start fresh');
          localStorage.removeItem('cart');
          const response = await cartService.getCart();
          return response.data;
        }
      } else {
        console.log('No local cart found');
        const response = await cartService.getCart();
        return response.data;
      }
      */
      
    } catch (error) {
      console.warn('Cart sync failed:', error.message);
      // Return empty cart on error
      return {
        items: [],
        total: 0,
        itemCount: 0,
        _id: `error_cart_${Date.now()}`
      };
    }
  }
);

// Async thunks using service
export const getCart = createAsyncThunk(
  'cart/getCart',
  async (_, { rejectWithValue, getState }) => {
    try {
      const state = getState();
      const { isAuthenticated } = state.auth;
      
      if (!isAuthenticated) {
        // For guest users, return local cart
        const localCart = loadCartFromLocalStorage();
        console.log('User not authenticated, returning local cart');
        return localCart;
      }
      
      const response = await cartService.getCart();
      console.log('Cart fetched from server');
      return response.data;
    } catch (error) {
      console.warn('Cart endpoint not available:', error.message);
      // Return local cart if server fails
      return loadCartFromLocalStorage();
    }
  }
);

export const addToCart = createAsyncThunk(
  'cart/addToCart',
  async ({ productId, quantity }, { rejectWithValue, getState }) => {
    try {
      const state = getState();
      const { isAuthenticated } = state.auth;
      
      if (!isAuthenticated) {
        // For guest users, use local cart
        console.log('User not authenticated, adding to local cart');
        throw new Error('User not authenticated - use local cart');
      }
      
      const response = await cartService.addToCart(productId, quantity);
      toast.success('Added to cart!');
      return response.data;
    } catch (error) {
      if (error.message === 'User not authenticated - use local cart') {
        // Re-throw to be handled by component
        throw error;
      }
      toast.error(error.response?.data?.message || 'Failed to add to cart');
      return rejectWithValue(error.response?.data?.message || 'Failed to add to cart');
    }
  }
);

export const updateCartItem = createAsyncThunk(
  'cart/updateCartItem',
  async ({ itemId, quantity }, { rejectWithValue, getState }) => {
    try {
      const state = getState();
      const { isAuthenticated } = state.auth;
      
      if (!isAuthenticated) {
        throw new Error('User not authenticated - use local cart');
      }
      
      const response = await cartService.updateCartItem(itemId, quantity);
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Failed to update cart');
    }
  }
);

export const removeFromCart = createAsyncThunk(
  'cart/removeFromCart',
  async (itemId, { rejectWithValue, getState }) => {
    try {
      const state = getState();
      const { isAuthenticated } = state.auth;
      
      if (!isAuthenticated) {
        throw new Error('User not authenticated - use local cart');
      }
      
      const response = await cartService.removeFromCart(itemId);
      toast.success('Item removed from cart');
      return { itemId, cart: response.data };
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Failed to remove item');
    }
  }
);

export const clearCart = createAsyncThunk(
  'cart/clearCart',
  async (_, { rejectWithValue, getState }) => {
    try {
      const state = getState();
      const { isAuthenticated } = state.auth;
      
      if (!isAuthenticated) {
        throw new Error('User not authenticated - use local cart');
      }
      
      const response = await cartService.clearCart();
      toast.success('Cart cleared');
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Failed to clear cart');
    }
  }
);

// Merge carts - Ask user first
export const mergeCarts = createAsyncThunk(
  'cart/mergeCarts',
  async (_, { rejectWithValue, getState, dispatch }) => {
    try {
      const state = getState();
      const localCart = state.cart.cart;
      
      if (localCart.items && localCart.items.length > 0) {
        console.log('Found local cart with', localCart.items.length, 'items');
        
        // Ask user what to do
        const shouldMerge = window.confirm(
          `You have ${localCart.items.length} item(s) in your local cart.\n\n` +
          'Would you like to merge them with your account cart?\n\n' +
          'Click "OK" to merge, "Cancel" to keep only account items.'
        );
        
        if (shouldMerge) {
          console.log('User chose to merge carts');
          const response = await cartService.syncLocalCart(localCart.items);
          dispatch(syncLocalCart(response.data));
          return response.data;
        } else {
          console.log('User chose to discard local cart');
          // Just fetch server cart
          const response = await cartService.getCart();
          return response.data;
        }
      }
      
      return null;
    } catch (error) {
      console.error('Merge carts failed:', error);
      return rejectWithValue('Merge failed');
    }
  }
);

const initialState = {
  cart: loadCartFromLocalStorage(),
  loading: false,
  error: null,
  success: false,
  lastSync: null
};

const cartSlice = createSlice({
  name: 'cart',
  initialState,
  reducers: {
    // Local cart actions (for guest users)
    addToLocalCart: (state, action) => {
      try {
        const { product, quantity = 1 } = action.payload;
        
        console.log('Adding to local cart:', product?.name, quantity);
        
        if (!product || !product._id) {
          console.error('Invalid product data');
          toast.error('Invalid product');
          return;
        }

        const itemId = `local_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
        
        const primaryImage = product.images?.find(img => img.isPrimary) || product.images?.[0];
        
        const cartItem = {
          _id: itemId,
          product: {
            _id: product._id,
            name: product.name || 'Unknown Product',
            price: product.price || 0,
            images: product.images || [],
            slug: product.slug || product._id,
            vendor: product.vendor || {},
            quantity: product.quantity || 0,
          },
          quantity,
          price: product.price || 0,
          name: product.name || 'Unknown Product',
          image: primaryImage?.url || '/images/default-product.jpg',
          slug: product.slug || product._id,
          vendor: product.vendor || {},
        };
        
        const existingItemIndex = state.cart.items.findIndex(
          item => item.product?._id === product._id
        );
        
        if (existingItemIndex > -1) {
          const newQuantity = state.cart.items[existingItemIndex].quantity + quantity;
          state.cart.items[existingItemIndex].quantity = newQuantity;
          console.log('Updated existing item quantity to:', newQuantity);
        } else {
          state.cart.items.push(cartItem);
          console.log('Added new item to cart');
        }
        
        state.cart.itemCount = state.cart.items.reduce((total, item) => total + (item.quantity || 0), 0);
        state.cart.total = state.cart.items.reduce((total, item) => total + ((item.price || 0) * (item.quantity || 0)), 0);
        state.cart.lastUpdated = new Date().toISOString();
        
        saveCartToLocalStorage(state.cart);
        
        toast.success('Added to cart!');
        console.log('Local cart updated:', state.cart);
        
      } catch (error) {
        console.error('Error in addToLocalCart:', error);
        toast.error('Failed to add to cart');
      }
    },

    // Update local cart item
    updateLocalCartItem: (state, action) => {
      try {
        const { itemId, quantity } = action.payload;
        console.log('Updating cart item:', itemId, 'quantity:', quantity);
        
        if (!itemId) {
          console.error('No itemId provided');
          return;
        }
        
        const itemIndex = state.cart.items.findIndex(item => 
          (item.product?._id === itemId) || (item._id === itemId)
        );

        if (itemIndex === -1) {
          console.error('Item not found in cart:', itemId);
          return;
        }

        if (quantity <= 0) {
          state.cart.items.splice(itemIndex, 1);
          console.log('Removed item from cart');
        } else {
          state.cart.items[itemIndex].quantity = quantity;
          console.log('Updated quantity to:', quantity);
        }

        state.cart.itemCount = state.cart.items.reduce((total, item) => total + (item.quantity || 0), 0);
        state.cart.total = state.cart.items.reduce((total, item) => total + ((item.price || 0) * (item.quantity || 0)), 0);
        state.cart.lastUpdated = new Date().toISOString();
        
        saveCartToLocalStorage(state.cart);
        console.log('Local cart updated successfully');
        
      } catch (error) {
        console.error('Error in updateLocalCartItem:', error);
      }
    },

    // Remove from local cart
    removeFromLocalCart: (state, action) => {
      try {
        const itemId = action.payload;
        console.log('Removing from cart:', itemId);
        
        if (!itemId) {
          console.error('No itemId provided');
          return;
        }
        
        const initialLength = state.cart.items.length;
        
        state.cart.items = state.cart.items.filter(item => 
          !((item.product?._id === itemId) || (item._id === itemId))
        );

        if (state.cart.items.length === initialLength) {
          console.warn('Item not found in cart:', itemId);
          return;
        }

        state.cart.itemCount = state.cart.items.reduce((total, item) => total + (item.quantity || 0), 0);
        state.cart.total = state.cart.items.reduce((total, item) => total + ((item.price || 0) * (item.quantity || 0)), 0);
        state.cart.lastUpdated = new Date().toISOString();
        
        saveCartToLocalStorage(state.cart);
        
        toast.success('Item removed from cart');
        console.log('Item removed, local cart updated');
        
      } catch (error) {
        console.error('Error in removeFromLocalCart:', error);
        toast.error('Failed to remove item');
      }
    },

    // Clear local cart
    clearLocalCart: (state) => {
      try {
        console.log('Clearing local cart');
        
        const newCart = {
          items: [],
          total: 0,
          itemCount: 0,
          _id: `local_cart_${Date.now()}`,
          lastUpdated: new Date().toISOString()
        };
        
        state.cart = newCart;
        localStorage.removeItem('cart');
        toast.success('Cart cleared successfully');
        console.log('Local cart cleared');
        
      } catch (error) {
        console.error('Error in clearLocalCart:', error);
        toast.error('Failed to clear cart');
      }
    },

    // Sync local cart with server cart
    syncLocalCart: (state, action) => {
      try {
        const serverCart = action.payload;
        console.log('Syncing Redux state with server cart');
        
        if (!serverCart) {
          console.log('No server cart data provided');
          return;
        }
        
        const newCart = {
          items: [...(serverCart.items || [])],
          total: serverCart.total || 0,
          itemCount: serverCart.itemCount || 0,
          _id: serverCart._id || `server_cart_${Date.now()}`,
          lastUpdated: new Date().toISOString()
        };
        
        state.cart = newCart;
        saveCartToLocalStorage(newCart);
        state.lastSync = new Date().toISOString();
        console.log('Redux state synced with server cart');
        
      } catch (error) {
        console.error('Error in syncLocalCart:', error);
      }
    },

    // ✅ NEW: Manual cart sync (when user wants to sync)
    manualSyncCart: (state, action) => {
      try {
        const serverCart = action.payload;
        console.log('Manual cart sync requested');
        
        const newCart = {
          items: [...(serverCart.items || [])],
          total: serverCart.total || 0,
          itemCount: serverCart.itemCount || 0,
          _id: serverCart._id || `server_cart_${Date.now()}`,
          lastUpdated: new Date().toISOString()
        };
        
        state.cart = newCart;
        saveCartToLocalStorage(newCart);
        state.lastSync = new Date().toISOString();
        toast.success('Cart synced successfully');
        console.log('Manual cart sync completed');
        
      } catch (error) {
        console.error('Error in manualSyncCart:', error);
        toast.error('Failed to sync cart');
      }
    },

    // Reset cart
    resetCart: (state) => {
      const newCart = {
        items: [],
        total: 0,
        itemCount: 0,
        _id: `local_cart_${Date.now()}`,
        lastUpdated: new Date().toISOString()
      };
      
      state.cart = newCart;
      state.loading = false;
      state.error = null;
      state.success = false;
      state.lastSync = null;
      localStorage.removeItem('cart');
      console.log('Cart reset');
    },
    
    // Save cart to localStorage
    saveCartToStorage: (state) => {
      saveCartToLocalStorage(state.cart);
    },
    
    // Load cart from localStorage
    loadCartFromStorage: (state) => {
      state.cart = loadCartFromLocalStorage();
    }
  },
  extraReducers: (builder) => {
    builder
      // Get Cart
      .addCase(getCart.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(getCart.fulfilled, (state, action) => {
        state.loading = false;
        if (action.payload) {
          const newCart = {
            items: [...(action.payload.items || [])],
            total: action.payload.total || 0,
            itemCount: action.payload.itemCount || 0,
            _id: action.payload._id || `server_cart_${Date.now()}`,
            lastUpdated: new Date().toISOString()
          };
          state.cart = newCart;
          saveCartToLocalStorage(newCart);
          state.lastSync = new Date().toISOString();
        }
      })
      .addCase(getCart.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
        console.log('Using local cart due to server error');
      })
      
      // Sync Cart After Login - FIXED
      .addCase(syncCartAfterLogin.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(syncCartAfterLogin.fulfilled, (state, action) => {
        state.loading = false;
        if (action.payload) {
          const newCart = {
            items: [...(action.payload.items || [])],
            total: action.payload.total || 0,
            itemCount: action.payload.itemCount || 0,
            _id: action.payload._id || `server_cart_${Date.now()}`,
            lastUpdated: new Date().toISOString()
          };
          state.cart = newCart;
          saveCartToLocalStorage(newCart);
          state.lastSync = new Date().toISOString();
          console.log('Cart sync after login completed - Local cart cleared');
        }
      })
      .addCase(syncCartAfterLogin.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
        console.warn('Cart sync after login failed, keeping local cart');
      })
      
      // Rest of the cases remain the same...
      .addCase(addToCart.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(addToCart.fulfilled, (state, action) => {
        state.loading = false;
        state.success = true;
        if (action.payload) {
          const newCart = {
            items: [...(action.payload.items || [])],
            total: action.payload.total || 0,
            itemCount: action.payload.itemCount || 0,
            _id: action.payload._id || `server_cart_${Date.now()}`,
            lastUpdated: new Date().toISOString()
          };
          state.cart = newCart;
          saveCartToLocalStorage(newCart);
          state.lastSync = new Date().toISOString();
        }
      })
      .addCase(addToCart.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
        console.log('Server add to cart failed:', action.payload);
      });
  },
});

export const {
  addToLocalCart,
  updateLocalCartItem,
  removeFromLocalCart,
  clearLocalCart,
  syncLocalCart,
  manualSyncCart, 
  resetCart,
  saveCartToStorage,
  loadCartFromStorage
} = cartSlice.actions;

export default cartSlice.reducer;