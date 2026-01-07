import api from './api/axiosConfig.js';

export const productService = {
  // Get all products (public)
  getProducts: async (params = {}) => {
    const response = await api.get('/products', { params });
    return response.data;
  },

  // Get single product
  getProduct: async (id) => {
    const response = await api.get(`/products/${id}`);
    return response.data;
  },

  // Get vendor products
  getVendorProducts: async (params = {}) => {
    const response = await api.get('/products/vendor/mine', { params });
    return response.data;
  },

  // Get products by category
  getProductsByCategory: async (id, params = {}) => {
    const response = await api.get(`/categories/${id}/products`, { params });
    return response.data;
  },

  // ✅ FIXED: Create product
  createProduct: async (productData) => {
    const formData = new FormData();
    
    console.log('ProductService: Creating product with data:', productData);
    
    // Append product data
    Object.keys(productData).forEach(key => {
      if (key === 'images' && productData[key]) {
        // Append each image file
        const images = Array.isArray(productData[key]) ? productData[key] : [productData[key]];
        images.forEach((image, index) => {
          if (image instanceof File) {
            formData.append('images', image);
            console.log(`ProductService: Appended image ${index + 1}:`, image.name);
          }
        });
      } else if (key === 'specifications' || key === 'variants') {
        // ✅ FIX: Handle specifications and variants specially
        const value = productData[key];
        
        if (value === undefined || value === null) {
          // Skip if undefined/null
          return;
        }
        
        if (Array.isArray(value)) {
          // If it's an array, stringify it
          formData.append(key, JSON.stringify(value));
        } else if (typeof value === 'string') {
          // If it's already a string, check if it's valid JSON
          try {
            // Try to parse it first
            const parsed = JSON.parse(value);
            // If it parses successfully, it's valid JSON
            formData.append(key, value);
          } catch (error) {
            // If not valid JSON, try to fix it
            let fixedValue = value.trim();
            
            // Remove extra quotes if present
            if (fixedValue.startsWith('"') && fixedValue.endsWith('"')) {
              fixedValue = fixedValue.slice(1, -1);
            }
            
            // Unescape the string
            fixedValue = fixedValue.replace(/\\"/g, '"');
            fixedValue = fixedValue.replace(/\\\\/g, '\\');
            
            // Check if it's valid after fixing
            try {
              JSON.parse(fixedValue);
              formData.append(key, fixedValue);
            } catch {
              // If still not valid, use empty array
              formData.append(key, '[]');
            }
          }
        } else {
          // For other types, stringify them
          formData.append(key, JSON.stringify(value));
        }
      } else if (key === 'tags') {
        // Handle tags
        const tags = productData[key];
        if (tags) {
          if (Array.isArray(tags)) {
            formData.append(key, tags.join(','));
          } else if (typeof tags === 'string') {
            formData.append(key, tags);
          }
        }
      } else if (productData[key] !== undefined && productData[key] !== null && productData[key] !== '') {
        // For all other fields
        const value = productData[key];
        
        // Convert booleans to strings
        if (typeof value === 'boolean') {
          formData.append(key, value.toString());
        } 
        // Convert numbers to strings
        else if (typeof value === 'number') {
          formData.append(key, value.toString());
        }
        // For strings and other types
        else {
          formData.append(key, value);
        }
      }
    });

    // Debug: Log FormData entries
    console.log('ProductService: FormData entries:');
    for (let [key, value] of formData.entries()) {
      console.log(`${key}:`, typeof value === 'string' ? value : value.name || value);
    }

    try {
      const response = await api.post('/products', formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      });
      return response.data;
    } catch (error) {
      console.error('ProductService: Error creating product:', error);
      throw error.response?.data || error.message;
    }
  },

  // ✅ FIXED: Update product
  updateProduct: async (id, productData) => {
    const formData = new FormData();
    
    console.log('ProductService: Updating product', id, 'with data:', productData);
    
    // Append product data
    Object.keys(productData).forEach(key => {
      if (key === 'images' && productData[key]) {
        // Append each new image file
        const newImages = productData[key].filter(image => image instanceof File);
        newImages.forEach(image => {
          formData.append('images', image);
        });
      } else if (key === 'specifications' || key === 'variants') {
        // ✅ FIX: Same logic as createProduct
        const value = productData[key];
        
        if (value === undefined || value === null) {
          return;
        }
        
        if (Array.isArray(value)) {
          formData.append(key, JSON.stringify(value));
        } else if (typeof value === 'string') {
          try {
            JSON.parse(value);
            formData.append(key, value);
          } catch (error) {
            let fixedValue = value.trim();
            if (fixedValue.startsWith('"') && fixedValue.endsWith('"')) {
              fixedValue = fixedValue.slice(1, -1);
            }
            fixedValue = fixedValue.replace(/\\"/g, '"');
            fixedValue = fixedValue.replace(/\\\\/g, '\\');
            
            try {
              JSON.parse(fixedValue);
              formData.append(key, fixedValue);
            } catch {
              formData.append(key, '[]');
            }
          }
        } else {
          formData.append(key, JSON.stringify(value));
        }
      } else if (key === 'tags' && Array.isArray(productData[key])) {
        formData.append(key, productData[key].join(','));
      } else if (productData[key] !== undefined && productData[key] !== null && productData[key] !== '') {
        const value = productData[key];
        
        if (typeof value === 'boolean') {
          formData.append(key, value.toString());
        } else if (typeof value === 'number') {
          formData.append(key, value.toString());
        } else {
          formData.append(key, value);
        }
      }
    });

    try {
      const response = await api.put(`/products/${id}`, formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      });
      return response.data;
    } catch (error) {
      console.error('ProductService: Error updating product:', error);
      throw error.response?.data || error.message;
    }
  },

  // Delete product
  deleteProduct: async (id) => {
    const response = await api.delete(`/products/${id}`);
    return response.data;
  },

  // Delete product image
  deleteProductImage: async (productId, imageId) => {
    const response = await api.delete(`/products/${productId}/images/${imageId}`);
    return response.data;
  },

  // Update image order
  updateImageOrder: async (productId, imageOrder) => {
    const response = await api.put(`/products/${productId}/images/order`, { imageOrder });
    return response.data;
  },

  // Toggle product publish status
  toggleProductPublish: async (id) => {
    const response = await api.put(`/products/${id}/toggle-publish`);
    return response.data;
  },

  // Upload image (separate from product)
  uploadImage: async (file) => {
    const formData = new FormData();
    formData.append('image', file);
    
    const response = await api.post('/upload/image', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
    return response.data;
  },

  // ✅ NEW: Quick test function for debugging
  testCreateProduct: async (testData) => {
    // Simple test without specifications/variants
    const simpleData = {
      name: testData.name || 'Test Product',
      description: testData.description || 'Test description',
      price: testData.price || 100,
      quantity: testData.quantity || 10,
      category: testData.category,
      isPublished: true,
      // Skip specifications and variants for testing
    };
    
    return productService.createProduct(simpleData);
  }
};