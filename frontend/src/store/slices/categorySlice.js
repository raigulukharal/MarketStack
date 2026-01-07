// src/store/slices/categorySlice.js
import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import { categoryService } from '../../services/categoryService.js';
import { toast } from 'react-hot-toast';

// Async thunks
export const fetchCategories = createAsyncThunk(
  'categories/fetchCategories',
  async (params, { rejectWithValue }) => {
    try {
      return await categoryService.getCategories(params);
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || error.message);
    }
  }
);

export const fetchCategoryTree = createAsyncThunk(
  'categories/fetchCategoryTree',
  async (_, { rejectWithValue }) => {
    try {
      return await categoryService.getCategoryTree();
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || error.message);
    }
  }
);

export const fetchVendorCategories = createAsyncThunk(
  'categories/fetchVendorCategories',
  async (_, { rejectWithValue }) => {
    try {
      console.log('[Redux] Fetching vendor categories...');
      const response = await categoryService.getVendorCategories();
      console.log('[Redux] Vendor categories API response:', response);
      return response;
    } catch (error) {
      console.error('[Redux] Error fetching vendor categories:', error);
      return rejectWithValue(error.response?.data?.message || error.message);
    }
  }
);

export const fetchCategory = createAsyncThunk(
  'categories/fetchCategory',
  async (id, { rejectWithValue }) => {
    try {
      return await categoryService.getCategory(id);
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || error.message);
    }
  }
);

export const createCategory = createAsyncThunk(
  'categories/createCategory',
  async (categoryData, { rejectWithValue }) => {
    try {
      const response = await categoryService.createCategory(categoryData);
      toast.success('Category created successfully!');
      return response;
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to create category');
      return rejectWithValue(error.response?.data?.message || error.message);
    }
  }
);

export const updateCategory = createAsyncThunk(
  'categories/updateCategory',
  async ({ id, categoryData }, { rejectWithValue }) => {
    try {
      const response = await categoryService.updateCategory(id, categoryData);
      toast.success('Category updated successfully!');
      return response;
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to update category');
      return rejectWithValue(error.response?.data?.message || error.message);
    }
  }
);

export const deleteCategory = createAsyncThunk(
  'categories/deleteCategory',
  async (id, { rejectWithValue }) => {
    try {
      await categoryService.deleteCategory(id);
      toast.success('Category deleted successfully!');
      return id;
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to delete category');
      return rejectWithValue(error.response?.data?.message || error.message);
    }
  }
);

// Initial state
const initialState = {
  categories: [],
  categoryTree: [],
  category: null,
  loading: false,
  error: null,
  success: false,
};

// Create slice
const categorySlice = createSlice({
  name: 'categories',
  initialState,
  reducers: {
    resetCategoryState: (state) => {
      state.category = null;
      state.loading = false;
      state.error = null;
      state.success = false;
    },
    clearCategories: (state) => {
      state.categories = [];
      state.categoryTree = [];
    },
  },
  extraReducers: (builder) => {
    builder
      // Fetch Categories
      .addCase(fetchCategories.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchCategories.fulfilled, (state, action) => {
        state.loading = false;
        console.log('[Redux] fetchCategories payload:', action.payload);
        
        // Handle different response formats
        if (action.payload && action.payload.success && Array.isArray(action.payload.data)) {
          state.categories = action.payload.data;
        } else if (Array.isArray(action.payload)) {
          state.categories = action.payload;
        } else if (action.payload && action.payload.data && Array.isArray(action.payload.data)) {
          state.categories = action.payload.data;
        } else {
          console.warn('[Redux] Unexpected categories response format:', action.payload);
          state.categories = [];
        }
      })
      .addCase(fetchCategories.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      
      // Fetch Category Tree
      .addCase(fetchCategoryTree.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchCategoryTree.fulfilled, (state, action) => {
        state.loading = false;
        if (action.payload && action.payload.success && Array.isArray(action.payload.data)) {
          state.categoryTree = action.payload.data;
        } else if (Array.isArray(action.payload)) {
          state.categoryTree = action.payload;
        } else {
          state.categoryTree = [];
        }
      })
      .addCase(fetchCategoryTree.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      
      // Fetch Vendor Categories - FIXED
      .addCase(fetchVendorCategories.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchVendorCategories.fulfilled, (state, action) => {
        state.loading = false;
        console.log('[Redux] fetchVendorCategories payload:', action.payload);
        
        // ALWAYS set categories to the data property from API response
        if (action.payload && action.payload.success !== undefined && Array.isArray(action.payload.data)) {
          // Format: { success: true, data: [], count: X }
          state.categories = action.payload.data;
          console.log('[Redux] Set categories from data property, count:', state.categories.length);
        } else if (Array.isArray(action.payload)) {
          // Format: Direct array []
          state.categories = action.payload;
          console.log('[Redux] Set categories as direct array, count:', state.categories.length);
        } else {
          // Default to empty array
          state.categories = [];
          console.warn('[Redux] Unknown vendor categories format:', action.payload);
        }
      })
      .addCase(fetchVendorCategories.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
        console.error('[Redux] Vendor categories fetch rejected:', action.payload);
      })
      
      // Fetch Single Category
      .addCase(fetchCategory.pending, (state) => {
        state.loading = true;
        state.error = null;
        state.category = null;
      })
      .addCase(fetchCategory.fulfilled, (state, action) => {
        state.loading = false;
        if (action.payload && action.payload.success && action.payload.data) {
          state.category = action.payload.data;
        } else {
          state.category = action.payload;
        }
      })
      .addCase(fetchCategory.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      
      // Create Category
      .addCase(createCategory.pending, (state) => {
        state.loading = true;
        state.error = null;
        state.success = false;
      })
      .addCase(createCategory.fulfilled, (state, action) => {
        state.loading = false;
        state.success = true;
        if (action.payload && action.payload.success && action.payload.data) {
          state.category = action.payload.data;
          // Add to categories list
          state.categories.push(action.payload.data);
        }
      })
      .addCase(createCategory.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
        state.success = false;
      })
      
      // Update Category
      .addCase(updateCategory.pending, (state) => {
        state.loading = true;
        state.error = null;
        state.success = false;
      })
      .addCase(updateCategory.fulfilled, (state, action) => {
        state.loading = false;
        state.success = true;
        if (action.payload && action.payload.success && action.payload.data) {
          state.category = action.payload.data;
          // Update in categories list
          const index = state.categories.findIndex(
            c => c._id === action.payload.data._id
          );
          if (index !== -1) {
            state.categories[index] = action.payload.data;
          }
        }
      })
      .addCase(updateCategory.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
        state.success = false;
      })
      
      // Delete Category
      .addCase(deleteCategory.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(deleteCategory.fulfilled, (state, action) => {
        state.loading = false;
        // Remove from categories list
        state.categories = state.categories.filter(
          c => c._id !== action.payload
        );
      })
      .addCase(deleteCategory.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      });
  },
});

export const { resetCategoryState, clearCategories } = categorySlice.actions;
export default categorySlice.reducer;