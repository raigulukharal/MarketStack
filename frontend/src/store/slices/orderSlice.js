import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import { orderService } from '../../services/orderService.js';
import paymentService from '../../services/paymentService.js';

// Async thunks
export const createOrder = createAsyncThunk(
  'order/createOrder',
  async (orderData, { rejectWithValue }) => {
    try {
      return await orderService.createOrder(orderData);
    } catch (error) {
      return rejectWithValue(error);
    }
  }
);

export const getMyOrders = createAsyncThunk(
  'order/getMyOrders',
  async (params, { rejectWithValue }) => {
    try {
      return await orderService.getMyOrders(params);
    } catch (error) {
      return rejectWithValue(error);
    }
  }
);

export const getOrderById = createAsyncThunk(
  'order/getOrderById',
  async (orderId, { rejectWithValue }) => {
    try {
      return await orderService.getOrderById(orderId);
    } catch (error) {
      return rejectWithValue(error);
    }
  }
);

export const getVendorOrders = createAsyncThunk(
  'order/getVendorOrders',
  async (params, { rejectWithValue }) => {
    try {
      return await orderService.getVendorOrders(params);
    } catch (error) {
      return rejectWithValue(error);
    }
  }
);

export const updateOrderStatus = createAsyncThunk(
  'order/updateOrderStatus',
  async ({ orderId, ...statusData }, { rejectWithValue }) => {
    try {
      return await orderService.updateOrderStatus(orderId, statusData);
    } catch (error) {
      return rejectWithValue(error);
    }
  }
);

export const cancelOrder = createAsyncThunk(
  'order/cancelOrder',
  async ({ orderId, reason }, { rejectWithValue }) => {
    try {
      return await orderService.cancelOrder(orderId, reason);
    } catch (error) {
      return rejectWithValue(error);
    }
  }
);

export const createPayment = createAsyncThunk(
  'order/createPayment',
  async (paymentData, { rejectWithValue }) => {
    try {
      return await paymentService.createPayment(paymentData);
    } catch (error) {
      return rejectWithValue(error);
    }
  }
);

export const verifyPayment = createAsyncThunk(
  'order/verifyPayment',
  async (verificationData, { rejectWithValue }) => {
    try {
      return await paymentService.verifyPayment(verificationData);
    } catch (error) {
      return rejectWithValue(error);
    }
  }
);

export const getPaymentMethods = createAsyncThunk(
  'order/getPaymentMethods',
  async (currency, { rejectWithValue }) => {
    try {
      return await paymentService.getPaymentMethods(currency);
    } catch (error) {
      return rejectWithValue(error);
    }
  }
);

export const getOrderStats = createAsyncThunk(
  'order/getOrderStats',
  async (params, { rejectWithValue }) => {
    try {
      return await orderService.getOrderStats(params);
    } catch (error) {
      return rejectWithValue(error);
    }
  }
);

export const getVendorDashboardStats = createAsyncThunk(
  'order/getVendorDashboardStats',
  async (_, { rejectWithValue }) => {
    try {
      return await orderService.getVendorDashboardStats();
    } catch (error) {
      return rejectWithValue(error);
    }
  }
);

const orderSlice = createSlice({
  name: 'order',
  initialState: {
    orders: [],
    vendorOrders: [],
    currentOrder: null,
    paymentMethods: [],
    loading: false,
    error: null,
    paymentLoading: false,
    paymentError: null,
    stats: null,
    vendorStats: null,
    vendorDashboardStats: null
  },
  reducers: {
    clearOrderError: (state) => {
      state.error = null;
      state.paymentError = null;
    },
    clearCurrentOrder: (state) => {
      state.currentOrder = null;
    },
    setCurrentOrder: (state, action) => {
      state.currentOrder = action.payload;
    },
    resetOrderState: (state) => {
      state.orders = [];
      state.vendorOrders = [];
      state.currentOrder = null;
      state.paymentMethods = [];
      state.loading = false;
      state.error = null;
      state.paymentLoading = false;
      state.paymentError = null;
      state.stats = null;
      state.vendorStats = null;
      state.vendorDashboardStats = null;
    }
  },
  extraReducers: (builder) => {
    // Create Order
    builder
      .addCase(createOrder.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(createOrder.fulfilled, (state, action) => {
        state.loading = false;
        state.currentOrder = action.payload.data;
        state.orders = [action.payload.data, ...state.orders];
      })
      .addCase(createOrder.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload?.message || 'Failed to create order';
      });

    // Get My Orders
    builder
      .addCase(getMyOrders.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(getMyOrders.fulfilled, (state, action) => {
        state.loading = false;
        state.orders = action.payload.data;
      })
      .addCase(getMyOrders.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload?.message || 'Failed to fetch orders';
      });

    // Get Vendor Orders
    builder
      .addCase(getVendorOrders.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(getVendorOrders.fulfilled, (state, action) => {
        state.loading = false;
        state.vendorOrders = action.payload.data;
      })
      .addCase(getVendorOrders.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload?.message || 'Failed to fetch vendor orders';
      });

    // Get Order By ID
    builder
      .addCase(getOrderById.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(getOrderById.fulfilled, (state, action) => {
        state.loading = false;
        state.currentOrder = action.payload.data;
      })
      .addCase(getOrderById.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload?.message || 'Failed to fetch order';
      });

    // Update Order Status
    builder
      .addCase(updateOrderStatus.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(updateOrderStatus.fulfilled, (state, action) => {
        state.loading = false;
        const updatedOrder = action.payload.data;
        
        // Update in orders array
        state.orders = state.orders.map(order => 
          order._id === updatedOrder._id ? updatedOrder : order
        );
        
        // Update in vendor orders array
        state.vendorOrders = state.vendorOrders.map(order => 
          order._id === updatedOrder._id ? updatedOrder : order
        );
        
        // Update current order if it's the same
        if (state.currentOrder && state.currentOrder._id === updatedOrder._id) {
          state.currentOrder = updatedOrder;
        }
      })
      .addCase(updateOrderStatus.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload?.message || 'Failed to update order status';
      });

    // Cancel Order
    builder
      .addCase(cancelOrder.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(cancelOrder.fulfilled, (state, action) => {
        state.loading = false;
        const cancelledOrder = action.payload.data;
        
        // Update in orders array
        state.orders = state.orders.map(order => 
          order._id === cancelledOrder._id ? cancelledOrder : order
        );
        
        // Update in vendor orders array
        state.vendorOrders = state.vendorOrders.map(order => 
          order._id === cancelledOrder._id ? cancelledOrder : order
        );
        
        // Update current order if it's the same
        if (state.currentOrder && state.currentOrder._id === cancelledOrder._id) {
          state.currentOrder = cancelledOrder;
        }
      })
      .addCase(cancelOrder.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload?.message || 'Failed to cancel order';
      });

    // Create Payment
    builder
      .addCase(createPayment.pending, (state) => {
        state.paymentLoading = true;
        state.paymentError = null;
      })
      .addCase(createPayment.fulfilled, (state, action) => {
        state.paymentLoading = false;
        if (state.currentOrder) {
          state.currentOrder.payment = action.payload;
        }
      })
      .addCase(createPayment.rejected, (state, action) => {
        state.paymentLoading = false;
        state.paymentError = action.payload?.message || 'Failed to create payment';
      });

    // Verify Payment
    builder
      .addCase(verifyPayment.pending, (state) => {
        state.paymentLoading = true;
        state.paymentError = null;
      })
      .addCase(verifyPayment.fulfilled, (state, action) => {
        state.paymentLoading = false;
        if (state.currentOrder) {
          state.currentOrder = action.payload.order;
        }
      })
      .addCase(verifyPayment.rejected, (state, action) => {
        state.paymentLoading = false;
        state.paymentError = action.payload?.message || 'Payment verification failed';
      });

    // Get Payment Methods
    builder
      .addCase(getPaymentMethods.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(getPaymentMethods.fulfilled, (state, action) => {
        state.loading = false;
        state.paymentMethods = action.payload.data;
      })
      .addCase(getPaymentMethods.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload?.message || 'Failed to fetch payment methods';
      });

    // Get Order Stats
    builder
      .addCase(getOrderStats.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(getOrderStats.fulfilled, (state, action) => {
        state.loading = false;
        state.stats = action.payload.data;
      })
      .addCase(getOrderStats.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload?.message || 'Failed to fetch order stats';
      });

    // Get Vendor Dashboard Stats
    builder
      .addCase(getVendorDashboardStats.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(getVendorDashboardStats.fulfilled, (state, action) => {
        state.loading = false;
        state.vendorDashboardStats = action.payload.data;
      })
      .addCase(getVendorDashboardStats.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload?.message || 'Failed to fetch vendor dashboard stats';
      });
  }
});

export const { 
  clearOrderError, 
  clearCurrentOrder, 
  setCurrentOrder,
  resetOrderState 
} = orderSlice.actions;

export default orderSlice.reducer;