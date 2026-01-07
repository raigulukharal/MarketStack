import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import { productService } from '../../services/productService.js';
import { toast } from 'react-hot-toast';

// Async thunks
export const fetchProducts = createAsyncThunk(
  'products/fetchProducts',
  async (params = {}, { rejectWithValue }) => {
    try {
      console.log('[Redux] Fetching products with params:', params);
      const response = await productService.getProducts(params);
      console.log('[Redux] Products API response:', response);
      return response;
    } catch (error) {
      console.error('[Redux] Error fetching products:', error);
      return rejectWithValue(error.response?.data?.message || error.message);
    }
  }
);

export const fetchVendorProducts = createAsyncThunk(
  'products/fetchVendorProducts',
  async (params = {}, { rejectWithValue }) => {
    try {
      console.log('[Redux] Fetching vendor products with params:', params);
      const response = await productService.getVendorProducts(params);
      console.log('[Redux] Vendor products API response:', response);
      return response;
    } catch (error) {
      console.error('[Redux] Error fetching vendor products:', error);
      return rejectWithValue(error.response?.data?.message || error.message);
    }
  }
);

export const fetchProduct = createAsyncThunk(
  'products/fetchProduct',
  async (id, { rejectWithValue }) => {
    try {
      console.log('[Redux] Fetching product:', id);
      const response = await productService.getProduct(id);
      console.log('[Redux] Product API response:', response);
      return response;
    } catch (error) {
      console.error('[Redux] Error fetching product:', error);
      return rejectWithValue(error.response?.data?.message || error.message);
    }
  }
);

export const getProductsByCategory = createAsyncThunk(
  'products/getByCategory',
  async ({ categoryId, ...params }, { rejectWithValue }) => {
    try {
      console.log('[Redux] Fetching products by category:', categoryId, params);
      const response = await productService.getProductsByCategory(categoryId, params);
      console.log('[Redux] Category products API response:', response);
      return response;
    } catch (error) {
      console.error('[Redux] Error fetching category products:', error);
      return rejectWithValue(error.response?.data?.message || error.message);
    }
  }
);

export const createProduct = createAsyncThunk(
  'products/createProduct',
  async (productData, { rejectWithValue }) => {
    try {
      console.log('[Redux] Creating product with data:', productData);
      const response = await productService.createProduct(productData);
      console.log('[Redux] Create product response:', response);
      toast.success('Product created successfully!');
      return response;
    } catch (error) {
      console.error('[Redux] Error creating product:', error);
      toast.error(error.response?.data?.message || 'Failed to create product');
      return rejectWithValue(error.response?.data?.message || error.message);
    }
  }
);

export const updateProduct = createAsyncThunk(
  'products/updateProduct',
  async ({ id, productData }, { rejectWithValue }) => {
    try {
      console.log('[Redux] Updating product:', id, 'with data:', productData);
      const response = await productService.updateProduct(id, productData);
      console.log('[Redux] Update product response:', response);
      toast.success('Product updated successfully!');
      return response;
    } catch (error) {
      console.error('[Redux] Error updating product:', error);
      toast.error(error.response?.data?.message || 'Failed to update product');
      return rejectWithValue(error.response?.data?.message || error.message);
    }
  }
);

export const deleteProduct = createAsyncThunk(
  'products/deleteProduct',
  async (id, { rejectWithValue }) => {
    try {
      console.log('[Redux] Deleting product:', id);
      await productService.deleteProduct(id);
      console.log('[Redux] Product deleted successfully');
      toast.success('Product deleted successfully!');
      return id;
    } catch (error) {
      console.error('[Redux] Error deleting product:', error);
      toast.error(error.response?.data?.message || 'Failed to delete product');
      return rejectWithValue(error.response?.data?.message || error.message);
    }
  }
);

export const toggleProductPublish = createAsyncThunk(
  'products/toggleProductPublish',
  async (id, { rejectWithValue }) => {
    try {
      console.log('[Redux] Toggling publish status for product:', id);
      const response = await productService.toggleProductPublish(id);
      console.log('[Redux] Toggle publish response:', response);
      toast.success(response.message || 'Product status updated');
      return response.data;
    } catch (error) {
      console.error('[Redux] Error toggling product publish:', error);
      toast.error(error.response?.data?.message || 'Failed to update product status');
      return rejectWithValue(error.response?.data?.message || error.message);
    }
  }
);

// Initial state
const initialState = {
  products: [],
  product: null,
  vendorProducts: {
    products: [],
    page: 1,
    limit: 10,
    totalPages: 1,
    totalDocs: 0,
    analytics: null,
  },
  loading: false,
  error: null,
  success: false,
  // Pagination for public products
  page: 1,
  totalPages: 1,
  totalDocs: 0,
  limit: 12,
};

// Create slice
const productSlice = createSlice({
  name: 'products',
  initialState,
  reducers: {
    resetProductState: (state) => {
      state.product = null;
      state.loading = false;
      state.error = null;
      state.success = false;
    },
    clearProducts: (state) => {
      state.products = [];
      state.vendorProducts = initialState.vendorProducts;
      state.page = 1;
      state.totalPages = 1;
      state.totalDocs = 0;
    },
    setProducts: (state, action) => {
      state.products = action.payload;
    },
    setVendorProducts: (state, action) => {
      state.vendorProducts.products = action.payload;
    },
    clearError: (state) => {
      state.error = null;
      state.success = false;
    },
  },
  extraReducers: (builder) => {
    builder
      // Fetch Products (Public)
      .addCase(fetchProducts.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchProducts.fulfilled, (state, action) => {
        state.loading = false;
        
        if (action.payload && action.payload.success) {
          // Handle paginated response format
          state.products = action.payload.docs || action.payload.data || [];
          state.totalPages = action.payload.totalPages || 1;
          state.totalDocs = action.payload.totalDocs || action.payload.count || 0;
          state.page = action.payload.page || 1;
          state.limit = action.payload.limit || 12;
        } else if (Array.isArray(action.payload)) {
          // Handle direct array response
          state.products = action.payload;
          state.totalDocs = action.payload.length;
        } else if (action.payload && Array.isArray(action.payload.data)) {
          // Handle { data: [] } format
          state.products = action.payload.data;
          state.totalDocs = action.payload.data.length;
        } else {
          console.warn('[Redux] Unexpected products response format:', action.payload);
          state.products = [];
          state.totalDocs = 0;
        }
        
        console.log('[Redux] Products state updated:', {
          count: state.products.length,
          totalDocs: state.totalDocs,
          totalPages: state.totalPages,
          page: state.page
        });
      })
      .addCase(fetchProducts.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
        console.error('[Redux] Products fetch rejected:', action.payload);
      })
      
      // Get products by category
      .addCase(getProductsByCategory.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(getProductsByCategory.fulfilled, (state, action) => {
        state.loading = false;
        
        if (action.payload && action.payload.success) {
          state.products = action.payload.docs || action.payload.data || [];
          state.totalPages = action.payload.totalPages || 1;
          state.totalDocs = action.payload.totalDocs || action.payload.count || 0;
          state.page = action.payload.page || 1;
        } else if (Array.isArray(action.payload)) {
          state.products = action.payload;
          state.totalDocs = action.payload.length;
        } else {
          state.products = [];
          state.totalDocs = 0;
        }
      })
      .addCase(getProductsByCategory.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      
      // Fetch Vendor Products
      .addCase(fetchVendorProducts.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchVendorProducts.fulfilled, (state, action) => {
        state.loading = false;
        
        if (action.payload && action.payload.success) {
          state.vendorProducts.products = action.payload.docs || action.payload.data || [];
          state.vendorProducts.page = action.payload.page || 1;
          state.vendorProducts.limit = action.payload.limit || 10;
          state.vendorProducts.totalPages = action.payload.totalPages || 1;
          state.vendorProducts.totalDocs = action.payload.totalDocs || 0;
          state.vendorProducts.analytics = action.payload.analytics;
        } else {
          state.vendorProducts.products = [];
          state.vendorProducts.totalDocs = 0;
        }
        
        console.log('[Redux] Vendor products updated:', {
          count: state.vendorProducts.products.length,
          analytics: state.vendorProducts.analytics
        });
      })
      .addCase(fetchVendorProducts.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      
      // Fetch Single Product
      .addCase(fetchProduct.pending, (state) => {
        state.loading = true;
        state.error = null;
        state.product = null;
      })
      .addCase(fetchProduct.fulfilled, (state, action) => {
        state.loading = false;
        
        if (action.payload && action.payload.success && action.payload.data) {
          state.product = action.payload.data;
        } else if (action.payload && action.payload._id) {
          state.product = action.payload;
        } else {
          state.product = null;
        }
        
        console.log('[Redux] Current product set:', state.product?._id);
      })
      .addCase(fetchProduct.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      
      // Create Product
      .addCase(createProduct.pending, (state) => {
        state.loading = true;
        state.error = null;
        state.success = false;
      })
      .addCase(createProduct.fulfilled, (state, action) => {
        state.loading = false;
        state.success = true;
        
        if (action.payload && action.payload.success && action.payload.data) {
          state.product = action.payload.data;
          // Add to vendor products list
          if (state.vendorProducts.products) {
            state.vendorProducts.products.unshift(action.payload.data);
            state.vendorProducts.totalDocs += 1;
          }
        }
      })
      .addCase(createProduct.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
        state.success = false;
      })
      
      // Update Product
      .addCase(updateProduct.pending, (state) => {
        state.loading = true;
        state.error = null;
        state.success = false;
      })
      .addCase(updateProduct.fulfilled, (state, action) => {
        state.loading = false;
        state.success = true;
        
        if (action.payload && action.payload.success && action.payload.data) {
          const updatedProduct = action.payload.data;
          state.product = updatedProduct;
          
          // Update in vendor products list
          const index = state.vendorProducts.products.findIndex(
            p => p._id === updatedProduct._id
          );
          if (index !== -1) {
            state.vendorProducts.products[index] = updatedProduct;
          }
          
          // Update in public products list if exists
          const publicIndex = state.products.findIndex(
            p => p._id === updatedProduct._id
          );
          if (publicIndex !== -1) {
            state.products[publicIndex] = updatedProduct;
          }
        }
      })
      .addCase(updateProduct.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
        state.success = false;
      })
      
      // Delete Product
      .addCase(deleteProduct.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(deleteProduct.fulfilled, (state, action) => {
        state.loading = false;
        
        // Remove from vendor products list
        state.vendorProducts.products = state.vendorProducts.products.filter(
          p => p._id !== action.payload
        );
        state.vendorProducts.totalDocs = Math.max(0, state.vendorProducts.totalDocs - 1);
        
        // Remove from public products list
        state.products = state.products.filter(
          p => p._id !== action.payload
        );
        state.totalDocs = Math.max(0, state.totalDocs - 1);
        
        // Clear current product if it's the deleted one
        if (state.product && state.product._id === action.payload) {
          state.product = null;
        }
      })
      .addCase(deleteProduct.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      
      // Toggle Product Publish
      .addCase(toggleProductPublish.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(toggleProductPublish.fulfilled, (state, action) => {
        state.loading = false;
        
        // Update in vendor products list
        const vendorIndex = state.vendorProducts.products.findIndex(
          p => p._id === action.payload._id
        );
        if (vendorIndex !== -1) {
          state.vendorProducts.products[vendorIndex] = action.payload;
        }
        
        // Update in public products list
        const publicIndex = state.products.findIndex(
          p => p._id === action.payload._id
        );
        if (publicIndex !== -1) {
          state.products[publicIndex] = action.payload;
        }
        
        // Update current product if it's the same
        if (state.product && state.product._id === action.payload._id) {
          state.product = action.payload;
        }
      })
      .addCase(toggleProductPublish.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      });
  },
});

export const { 
  resetProductState, 
  clearProducts, 
  setProducts, 
  setVendorProducts,
  clearError 
} = productSlice.actions;

export default productSlice.reducer;