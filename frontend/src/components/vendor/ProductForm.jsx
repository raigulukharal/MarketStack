// src/components/vendor/ProductForm.jsx
import React, { useState, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { useSelector, useDispatch } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import { FiSave, FiX, FiPlus, FiTrash2, FiPackage, FiTag, FiLayers, FiDollarSign, FiBarChart2, FiGrid, FiUpload, FiStar, FiEye, FiEyeOff, FiFolder, FiRefreshCw } from 'react-icons/fi';
import { toast } from 'react-hot-toast';
import ImageUpload from '../common/ImageUpload.jsx';
import { fetchVendorCategories } from '../../store/slices/categorySlice.js';
import { createProduct, updateProduct } from '../../store/slices/productSlice.js';

const ProductForm = ({ product = null, isEditing = false }) => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  
  const { categories, loading: categoriesLoading, error: categoriesError } = useSelector((state) => state.categories);
  const { loading: productLoading } = useSelector((state) => state.products);
  const { user } = useSelector((state) => state.auth);
  
  const [images, setImages] = useState([]);
  const [specifications, setSpecifications] = useState([]);
  const [variants, setVariants] = useState([]);
  const [selectedTags, setSelectedTags] = useState([]);
  const [tagInput, setTagInput] = useState('');
  const [activeTab, setActiveTab] = useState('basic');
  const [retryCount, setRetryCount] = useState(0);
  
  const {
    register,
    handleSubmit,
    formState: { errors },
    setValue,
    watch,
    trigger,
  } = useForm({
    defaultValues: product || {
      name: '',
      description: '',
      shortDescription: '',
      price: 0,
      comparePrice: '',
      cost: '',
      sku: '',
      barcode: '',
      quantity: 0,
      lowStockThreshold: 5,
      category: '',
      weight: '',
      isPublished: false,
      isFeatured: false,
    },
  });

  // Tabs configuration
  const tabs = [
    { id: 'basic', label: 'Basic Info', icon: FiPackage },
    { id: 'images', label: 'Images', icon: FiUpload },
    { id: 'pricing', label: 'Pricing', icon: FiDollarSign },
    { id: 'inventory', label: 'Inventory', icon: FiBarChart2 },
    { id: 'specs', label: 'Specifications', icon: FiGrid },
    { id: 'variants', label: 'Variants', icon: FiLayers },
    { id: 'publish', label: 'Publishing', icon: FiEye },
  ];

  // Fetch categories on mount
  useEffect(() => {
    console.log('ProductForm mounted, fetching vendor categories...');
    loadCategories();
  }, [dispatch]);

  const loadCategories = () => {
    dispatch(fetchVendorCategories())
      .unwrap()
      .then(response => {
        console.log('Categories loaded successfully');
      })
      .catch(error => {
        console.error('Failed to load categories:', error);
        toast.error('Failed to load categories');
      });
  };

  // Initialize form with product data if editing
  useEffect(() => {
    if (product) {
      console.log('Product data for editing:', product);
      if (product.images) {
        setImages(product.images);
      }
      if (product.specifications) {
        setSpecifications(product.specifications);
      }
      if (product.variants) {
        setVariants(product.variants);
      }
      if (product.tags) {
        setSelectedTags(product.tags);
      }
      if (product.category) {
        setValue('category', product.category._id || product.category);
      }
      // Set checkbox values
      setValue('isPublished', product.isPublished || false);
      setValue('isFeatured', product.isFeatured || false);
    }
  }, [product, setValue]);

  // Function to extract categories array
  const getCategoriesArray = () => {
    if (!categories) {
      return [];
    }
    
    if (Array.isArray(categories)) {
      return categories;
    }
    
    if (categories.data && Array.isArray(categories.data)) {
      return categories.data;
    }
    
    if (categories.results && Array.isArray(categories.results)) {
      return categories.results;
    }
    
    if (typeof categories === 'object') {
      const values = Object.values(categories);
      if (values.length > 0 && (values[0]._id || values[0].name)) {
        return values;
      }
    }
    
    return [];
  };

  const categoriesArray = getCategoriesArray();

  const handleImagesChange = (newImages) => {
    setImages(newImages);
  };

  const addSpecification = () => {
    setSpecifications([...specifications, { key: '', value: '' }]);
  };

  const updateSpecification = (index, field, value) => {
    const newSpecs = [...specifications];
    newSpecs[index][field] = value;
    setSpecifications(newSpecs);
  };

  const removeSpecification = (index) => {
    const newSpecs = specifications.filter((_, i) => i !== index);
    setSpecifications(newSpecs);
  };

  const addVariant = () => {
    setVariants([...variants, { name: '', options: [], prices: [] }]);
  };

  const updateVariant = (index, field, value) => {
    const newVariants = [...variants];
    if (field === 'options') {
      newVariants[index].options = value.split(',').map(opt => opt.trim());
    } else {
      newVariants[index][field] = value;
    }
    setVariants(newVariants);
  };

  const removeVariant = (index) => {
    const newVariants = variants.filter((_, i) => i !== index);
    setVariants(newVariants);
  };

  const addTag = () => {
    if (tagInput.trim() && !selectedTags.includes(tagInput.trim())) {
      setSelectedTags([...selectedTags, tagInput.trim()]);
      setTagInput('');
    }
  };

  const removeTag = (tag) => {
    setSelectedTags(selectedTags.filter(t => t !== tag));
  };

  const handleTagKeyPress = (e) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      addTag();
    }
  };

  const validateCurrentTab = async () => {
    const fieldsToValidate = {
      basic: ['name', 'category', 'description'],
      pricing: ['price', 'quantity'],
    };

    if (fieldsToValidate[activeTab]) {
      const isValid = await trigger(fieldsToValidate[activeTab]);
      return isValid;
    }
    return true;
  };

  const handleTabChange = async (tabId) => {
    const isValid = await validateCurrentTab();
    if (isValid) {
      setActiveTab(tabId);
    } else {
      toast.error('Please fill all required fields in current section');
    }
  };

  const handleRetry = () => {
    setRetryCount(prev => prev + 1);
    loadCategories();
  };

  // ✅ FIXED: Function to prepare clean product data
  const prepareProductData = (data) => {
    // Create clean product data object
    const productData = {
      name: data.name,
      description: data.description,
      shortDescription: data.shortDescription || '',
      price: parseFloat(data.price) || 0,
      comparePrice: data.comparePrice ? parseFloat(data.comparePrice) : null,
      cost: data.cost ? parseFloat(data.cost) : null,
      sku: data.sku || undefined,
      barcode: data.barcode || undefined,
      quantity: parseInt(data.quantity) || 0,
      lowStockThreshold: parseInt(data.lowStockThreshold) || 5,
      category: data.category,
      weight: data.weight ? parseFloat(data.weight) : undefined,
      isPublished: data.isPublished || false,
      isFeatured: data.isFeatured || false,
      tags: selectedTags.length > 0 ? selectedTags.join(',') : '',
      // ✅ FIXED: Send proper JSON strings (not double stringified)
      specifications: specifications.length > 0 ? JSON.stringify(specifications) : '[]',
      variants: variants.length > 0 ? JSON.stringify(variants) : '[]',
    };

    // Remove undefined/null values
    Object.keys(productData).forEach(key => {
      if (productData[key] === undefined || productData[key] === null || productData[key] === '') {
        delete productData[key];
      }
    });

    return productData;
  };

  const onSubmit = async (data) => {
    try {
      // Validate all fields before submitting
      const isValid = await trigger();
      if (!isValid) {
        toast.error('Please fill all required fields');
        return;
      }

      if (images.length === 0) {
        toast.error('Please upload at least one product image');
        return;
      }

      // Prepare clean product data
      const productData = prepareProductData(data);
      
      // Debug log
      console.log('Submitting product data:', {
        ...productData,
        specifications: productData.specifications,
        variants: productData.variants
      });
      
      // Add images for create or new images for update
      if (isEditing) {
        // For update, only send new images
        const newImages = images.filter(img => img instanceof File);
        if (newImages.length > 0) {
          productData.images = newImages;
        }
        
        console.log('Updating product with data:', productData);
        await dispatch(updateProduct({ id: product._id, productData })).unwrap();
        toast.success('Product updated successfully! 🎉');
        navigate('/vendor/products');
      } else {
        // For create, send all images
        productData.images = images;
        
        console.log('Creating product with data:', productData);
        await dispatch(createProduct(productData)).unwrap();
        toast.success('Product created successfully! 🎉');
        navigate('/vendor/products');
      }
    } catch (error) {
      toast.error(error || 'Failed to save product');
      console.error('Failed to save product:', error);
    }
  };

  const renderTabContent = () => {
    switch (activeTab) {
      case 'basic':
        return (
          <div className="space-y-6">
            {/* Product Name */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Product Name *
              </label>
              <div className="relative">
                <FiPackage className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
                <input
                  type="text"
                  {...register('name', { required: 'Product name is required' })}
                  className={`w-full pl-10 pr-3 py-3 border rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500 ${
                    errors.name ? 'border-red-500' : 'border-gray-300'
                  }`}
                  placeholder="Enter product name"
                  disabled={productLoading}
                />
              </div>
              {errors.name && (
                <p className="mt-1 text-sm text-red-600">{errors.name.message}</p>
              )}
            </div>

            {/* Category */}
            <div>
              <div className="flex items-center justify-between mb-2">
                <label className="block text-sm font-medium text-gray-700">
                  Category *
                </label>
                {categoriesError && (
                  <button
                    type="button"
                    onClick={handleRetry}
                    className="text-xs text-primary-600 hover:text-primary-800 flex items-center"
                    disabled={categoriesLoading}
                  >
                    <FiRefreshCw className={`w-3 h-3 mr-1 ${categoriesLoading ? 'animate-spin' : ''}`} />
                    Retry
                  </button>
                )}
              </div>
              
              <div className="relative">
                <FiFolder className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5 z-10" />
                <select
                  {...register('category', { required: 'Category is required' })}
                  className={`w-full pl-10 pr-3 py-3 border rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500 appearance-none ${
                    errors.category ? 'border-red-500' : 'border-gray-300'
                  }`}
                  disabled={categoriesLoading || productLoading}
                >
                  <option value="">Select a category</option>
                  
                  {categoriesLoading ? (
                    <option value="" disabled>
                      Loading categories...
                    </option>
                  ) : categoriesArray.length > 0 ? (
                    categoriesArray.map((category) => {
                      const categoryId = category._id || category.id || category.value;
                      const categoryName = category.name || category.label || category.title || 'Unnamed Category';
                      
                      return (
                        <option key={categoryId} value={categoryId}>
                          {categoryName}
                        </option>
                      );
                    })
                  ) : (
                    <option value="" disabled>
                      No categories available
                    </option>
                  )}
                </select>
                <div className="absolute inset-y-0 right-0 flex items-center pr-3 pointer-events-none">
                  <svg className="h-5 w-5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                  </svg>
                </div>
              </div>
              
              {errors.category && (
                <p className="mt-1 text-sm text-red-600">{errors.category.message}</p>
              )}
            </div>

            {/* SKU and Barcode */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  SKU (Stock Keeping Unit)
                </label>
                <input
                  type="text"
                  {...register('sku')}
                  className="w-full px-3 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
                  placeholder="SKU-001"
                  disabled={productLoading}
                />
                <p className="mt-1 text-xs text-gray-500">Unique product identifier</p>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Barcode
                </label>
                <input
                  type="text"
                  {...register('barcode')}
                  className="w-full px-3 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
                  placeholder="123456789012"
                  disabled={productLoading}
                />
              </div>
            </div>

            {/* Tags */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Tags
              </label>
              <div className="flex space-x-2 mb-3">
                <div className="relative flex-1">
                  <FiTag className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
                  <input
                    type="text"
                    value={tagInput}
                    onChange={(e) => setTagInput(e.target.value)}
                    onKeyPress={handleTagKeyPress}
                    className="w-full pl-10 pr-3 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
                    placeholder="Add tags (press Enter)"
                    disabled={productLoading}
                  />
                </div>
                <button
                  type="button"
                  onClick={addTag}
                  className="inline-flex items-center px-4 py-3 border border-transparent text-sm font-medium rounded-lg text-white bg-primary-600 hover:bg-primary-700"
                  disabled={productLoading}
                >
                  <FiPlus className="w-4 h-4" />
                </button>
              </div>
              
              {/* Selected Tags */}
              {selectedTags.length > 0 && (
                <div className="flex flex-wrap gap-2">
                  {selectedTags.map((tag, index) => (
                    <span
                      key={index}
                      className="inline-flex items-center px-3 py-1.5 rounded-full text-sm font-medium bg-primary-100 text-primary-800"
                    >
                      {tag}
                      <button
                        type="button"
                        onClick={() => removeTag(tag)}
                        className="ml-1.5 inline-flex items-center justify-center w-4 h-4 rounded-full hover:bg-primary-200"
                        disabled={productLoading}
                      >
                        <FiX className="w-3 h-3" />
                      </button>
                    </span>
                  ))}
                </div>
              )}
            </div>

            {/* Short Description */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Short Description
              </label>
              <textarea
                {...register('shortDescription')}
                className="w-full px-3 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
                placeholder="Brief description (max 200 characters)"
                rows="2"
                maxLength={200}
                disabled={productLoading}
              />
              <div className="flex justify-between mt-1">
                <p className="text-xs text-gray-500">
                  A brief summary for product listings
                </p>
                <p className="text-xs text-gray-500">
                  {watch('shortDescription')?.length || 0}/200
                </p>
              </div>
            </div>

            {/* Full Description */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Full Description *
              </label>
              <textarea
                {...register('description', { required: 'Description is required' })}
                className={`w-full px-3 py-3 border rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500 min-h-[150px] ${
                  errors.description ? 'border-red-500' : 'border-gray-300'
                }`}
                placeholder="Detailed product description..."
                rows="4"
                disabled={productLoading}
              />
              {errors.description && (
                <p className="mt-1 text-sm text-red-600">{errors.description.message}</p>
              )}
            </div>
          </div>
        );

      case 'images':
        return (
          <div className="space-y-6">
            <div className="mb-6">
              <h4 className="text-lg font-medium text-gray-900 mb-2">Product Images</h4>
              <p className="text-sm text-gray-600">
                Upload high-quality images of your product. First image will be used as the main product image.
              </p>
            </div>
            <ImageUpload
              images={images}
              onImagesChange={handleImagesChange}
              maxImages={10}
              maxSize={5}
            />
            {images.length === 0 && (
              <div className="mt-4 p-4 bg-yellow-50 rounded-lg">
                <p className="text-sm text-yellow-700">
                  ⚠️ At least one product image is required
                </p>
              </div>
            )}
          </div>
        );

      case 'pricing':
        return (
          <div className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {/* Price */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Price *
                </label>
                <div className="relative">
                  <span className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-500">Rs.</span>
                  <input
                    type="number"
                    step="0.01"
                    min="0"
                    {...register('price', { 
                      required: 'Price is required',
                      min: { value: 0, message: 'Price must be positive' }
                    })}
                    className={`w-full pl-12 pr-3 py-3 border rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500 ${
                      errors.price ? 'border-red-500' : 'border-gray-300'
                    }`}
                    placeholder="0.00"
                    disabled={productLoading}
                  />
                </div>
                {errors.price && (
                  <p className="mt-1 text-sm text-red-600">{errors.price.message}</p>
                )}
              </div>

              {/* Compare Price */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Compare Price
                </label>
                <div className="relative">
                  <span className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-500">Rs.</span>
                  <input
                    type="number"
                    step="0.01"
                    min="0"
                    {...register('comparePrice')}
                    className="w-full pl-12 pr-3 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
                    placeholder="0.00"
                    disabled={productLoading}
                  />
                </div>
                <p className="mt-1 text-xs text-gray-500">Original price to show discount</p>
              </div>

              {/* Cost */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Cost
                </label>
                <div className="relative">
                  <span className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-500">Rs.</span>
                  <input
                    type="number"
                    step="0.01"
                    min="0"
                    {...register('cost')}
                    className="w-full pl-12 pr-3 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
                    placeholder="0.00"
                    disabled={productLoading}
                  />
                </div>
                <p className="mt-1 text-xs text-gray-500">Your cost for profit calculation</p>
              </div>
            </div>
          </div>
        );

      case 'inventory':
        return (
          <div className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* Quantity */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Quantity *
                </label>
                <input
                  type="number"
                  min="0"
                  {...register('quantity', { 
                    required: 'Quantity is required',
                    min: { value: 0, message: 'Quantity must be positive' }
                  })}
                  className={`w-full px-3 py-3 border rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500 ${
                    errors.quantity ? 'border-red-500' : 'border-gray-300'
                  }`}
                  placeholder="0"
                  disabled={productLoading}
                />
                {errors.quantity && (
                  <p className="mt-1 text-sm text-red-600">{errors.quantity.message}</p>
                )}
              </div>

              {/* Low Stock Threshold */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Low Stock Threshold
                </label>
                <input
                  type="number"
                  min="0"
                  {...register('lowStockThreshold')}
                  className="w-full px-3 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
                  placeholder="5"
                  disabled={productLoading}
                />
                <p className="mt-1 text-xs text-gray-500">
                  Get notified when stock drops to this level
                </p>
              </div>
            </div>

            {/* Weight */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Weight (kg)
              </label>
              <div className="relative max-w-xs">
                <input
                  type="number"
                  step="0.01"
                  min="0"
                  {...register('weight')}
                  className="w-full px-3 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
                  placeholder="0.00"
                  disabled={productLoading}
                />
                <span className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-500">
                  kg
                </span>
              </div>
            </div>
          </div>
        );

      case 'specs':
        return (
          <div className="space-y-6">
            <div className="flex items-center justify-between mb-6">
              <div>
                <h4 className="text-lg font-medium text-gray-900">Specifications</h4>
                <p className="text-sm text-gray-600">Add product specifications like size, color, material, etc.</p>
              </div>
              <button
                type="button"
                onClick={addSpecification}
                className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-lg text-white bg-primary-600 hover:bg-primary-700"
                disabled={productLoading}
              >
                <FiPlus className="w-4 h-4 mr-1" />
                Add Specification
              </button>
            </div>
            
            {specifications.length === 0 ? (
              <div className="text-center py-8 border-2 border-dashed border-gray-300 rounded-lg">
                <FiGrid className="mx-auto h-12 w-12 text-gray-400 mb-3" />
                <p className="text-sm text-gray-500">No specifications added yet.</p>
                <button
                  type="button"
                  onClick={addSpecification}
                  className="mt-2 inline-flex items-center px-3 py-1.5 border border-transparent text-sm font-medium rounded-lg text-primary-700 bg-primary-100 hover:bg-primary-200"
                  disabled={productLoading}
                >
                  Add your first specification
                </button>
              </div>
            ) : (
              <div className="space-y-4">
                {specifications.map((spec, index) => (
                  <div key={index} className="flex items-center space-x-4 p-4 border border-gray-200 rounded-lg">
                    <div className="flex-1">
                      <input
                        type="text"
                        value={spec.key}
                        onChange={(e) => updateSpecification(index, 'key', e.target.value)}
                        className="w-full px-3 py-2 border border-gray-300 rounded focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
                        placeholder="Specification name"
                        disabled={productLoading}
                      />
                    </div>
                    <div className="flex-1">
                      <input
                        type="text"
                        value={spec.value}
                        onChange={(e) => updateSpecification(index, 'value', e.target.value)}
                        className="w-full px-3 py-2 border border-gray-300 rounded focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
                        placeholder="Specification value"
                        disabled={productLoading}
                      />
                    </div>
                    <button
                      type="button"
                      onClick={() => removeSpecification(index)}
                      className="p-2 text-red-600 hover:text-red-800"
                      disabled={productLoading}
                    >
                      <FiTrash2 className="w-4 h-4" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        );

      case 'variants':
        return (
          <div className="space-y-6">
            <div className="flex items-center justify-between mb-6">
              <div>
                <h4 className="text-lg font-medium text-gray-900">Product Variants</h4>
                <p className="text-sm text-gray-600">Add variants like size, color, etc.</p>
              </div>
              <button
                type="button"
                onClick={addVariant}
                className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-lg text-white bg-primary-600 hover:bg-primary-700"
                disabled={productLoading}
              >
                <FiPlus className="w-4 h-4 mr-1" />
                Add Variant
              </button>
            </div>
            
            {variants.length === 0 ? (
              <div className="text-center py-8 border-2 border-dashed border-gray-300 rounded-lg">
                <FiLayers className="mx-auto h-12 w-12 text-gray-400 mb-3" />
                <p className="text-sm text-gray-500">No variants added yet.</p>
                <p className="text-xs text-gray-500 mt-1">
                  Add variants like Size, Color, etc.
                </p>
              </div>
            ) : (
              <div className="space-y-6">
                {variants.map((variant, index) => (
                  <div key={index} className="border border-gray-200 rounded-lg p-4">
                    <div className="flex items-center justify-between mb-4">
                      <h4 className="font-medium text-gray-900">Variant {index + 1}</h4>
                      <button
                        type="button"
                        onClick={() => removeVariant(index)}
                        className="text-red-600 hover:text-red-800"
                        disabled={productLoading}
                      >
                        <FiTrash2 className="w-4 h-4" />
                      </button>
                    </div>
                    
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">
                          Variant Name
                        </label>
                        <input
                          type="text"
                          value={variant.name}
                          onChange={(e) => updateVariant(index, 'name', e.target.value)}
                          className="w-full px-3 py-2 border border-gray-300 rounded focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
                          placeholder="e.g., Size, Color"
                          disabled={productLoading}
                        />
                      </div>
                      
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">
                          Options (comma separated)
                        </label>
                        <input
                          type="text"
                          value={variant.options.join(', ')}
                          onChange={(e) => updateVariant(index, 'options', e.target.value)}
                          className="w-full px-3 py-2 border border-gray-300 rounded focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
                          placeholder="e.g., Small, Medium, Large"
                          disabled={productLoading}
                        />
                        <p className="mt-1 text-xs text-gray-500">
                          Separate options with commas
                        </p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        );

      case 'publish':
        return (
          <div className="space-y-6">
            <div className="bg-blue-50 p-4 rounded-lg mb-6">
              <h4 className="font-medium text-blue-800 mb-2">Publishing Options</h4>
              <p className="text-sm text-blue-700">
                Choose when and how your product will be visible to customers.
              </p>
            </div>
            
            <div className="space-y-4">
              <div className="flex items-center p-4 border border-gray-200 rounded-lg">
                <input
                  type="checkbox"
                  id="isPublished"
                  {...register('isPublished')}
                  className="h-5 w-5 text-primary-600 rounded"
                  disabled={productLoading}
                />
                <div className="ml-3">
                  <label htmlFor="isPublished" className="text-sm font-medium text-gray-900">
                    Publish immediately
                  </label>
                  <p className="text-sm text-gray-500">
                    Product will be visible to customers right away
                  </p>
                </div>
              </div>
              
              <div className="flex items-center p-4 border border-gray-200 rounded-lg">
                <input
                  type="checkbox"
                  id="isFeatured"
                  {...register('isFeatured')}
                  className="h-5 w-5 text-primary-600 rounded"
                  disabled={productLoading}
                />
                <div className="ml-3">
                  <label htmlFor="isFeatured" className="text-sm font-medium text-gray-900">
                    Mark as featured product
                  </label>
                  <p className="text-sm text-gray-500">
                    Product will be highlighted in featured sections
                  </p>
                </div>
              </div>
            </div>
            
            <div className="mt-8 p-4 bg-gray-50 rounded-lg">
              <h5 className="font-medium text-gray-900 mb-2">Summary</h5>
              <div className="text-sm text-gray-600 space-y-1">
                <p>• {watch('name') || 'Product Name'}</p>
                <p>• Price: Rs. {watch('price') || '0.00'}</p>
                <p>• Stock: {watch('quantity') || '0'} units</p>
                <p>• Status: {watch('isPublished') ? 'Published' : 'Draft'}</p>
              </div>
            </div>
          </div>
        );

      default:
        return null;
    }
  };

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Header */}
      <div className="md:flex md:items-center md:justify-between mb-8">
        <div className="flex-1 min-w-0">
          <h2 className="text-2xl font-bold leading-7 text-gray-900 sm:text-3xl sm:truncate">
            {isEditing ? 'Edit Product' : 'Create New Product'}
          </h2>
          <p className="mt-1 text-sm text-gray-500">
            {isEditing 
              ? 'Update your product details below'
              : 'Fill in the details to add a new product to your store'}
          </p>
        </div>
        <div className="mt-4 flex md:mt-0 space-x-3">
          <button
            type="button"
            onClick={() => navigate('/vendor/products')}
            className="inline-flex items-center px-4 py-2.5 border border-gray-300 rounded-lg text-sm font-medium text-gray-700 bg-white hover:bg-gray-50"
            disabled={productLoading}
          >
            <FiX className="w-4 h-4 mr-2" />
            Cancel
          </button>
          <button
            type="button"
            onClick={handleSubmit(onSubmit)}
            disabled={productLoading}
            className="inline-flex items-center px-4 py-2.5 border border-transparent rounded-lg text-sm font-medium text-white bg-gradient-to-r from-primary-600 to-purple-600 hover:from-primary-700 hover:to-purple-700 disabled:opacity-50"
          >
            <FiSave className="w-4 h-4 mr-2" />
            {productLoading ? 'Saving...' : 'Save Product'}
          </button>
        </div>
      </div>

      <div className="bg-white rounded-lg shadow-lg overflow-hidden">
        {/* Progress Steps */}
        <div className="border-b border-gray-200">
          <nav className="flex overflow-x-auto">
            {tabs.map((tab) => {
              const Icon = tab.icon;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => handleTabChange(tab.id)}
                  className={`px-6 py-4 border-b-2 text-sm font-medium flex items-center whitespace-nowrap ${
                    activeTab === tab.id
                      ? 'border-primary-500 text-primary-600'
                      : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                  }`}
                  disabled={productLoading}
                >
                  <Icon className="w-4 h-4 mr-2" />
                  {tab.label}
                </button>
              );
            })}
          </nav>
        </div>

        {/* Form Content */}
        <div className="p-6">
          <form onSubmit={handleSubmit(onSubmit)}>
            {renderTabContent()}

            {/* Navigation Buttons */}
            <div className="mt-8 pt-6 border-t border-gray-200 flex justify-between">
              <button
                type="button"
                onClick={() => {
                  const currentIndex = tabs.findIndex(tab => tab.id === activeTab);
                  if (currentIndex > 0) {
                    handleTabChange(tabs[currentIndex - 1].id);
                  }
                }}
                className="inline-flex items-center px-4 py-2 border border-gray-300 rounded-lg text-sm font-medium text-gray-700 bg-white hover:bg-gray-50"
                disabled={activeTab === 'basic' || productLoading}
              >
                Previous
              </button>
              
              <div className="flex items-center space-x-4">
                <span className="text-sm text-gray-500">
                  Step {tabs.findIndex(tab => tab.id === activeTab) + 1} of {tabs.length}
                </span>
                
                <button
                  type="button"
                  onClick={() => {
                    const currentIndex = tabs.findIndex(tab => tab.id === activeTab);
                    if (currentIndex < tabs.length - 1) {
                      handleTabChange(tabs[currentIndex + 1].id);
                    }
                  }}
                  className="inline-flex items-center px-4 py-2 border border-transparent rounded-lg text-sm font-medium text-white bg-primary-600 hover:bg-primary-700"
                  disabled={activeTab === 'publish' || productLoading}
                >
                  Next
                </button>
              </div>
            </div>

            {/* Save Button for last tab */}
            {activeTab === 'publish' && (
              <div className="mt-6 pt-6 border-t border-gray-200">
                <button
                  type="submit"
                  disabled={productLoading}
                  className="w-full inline-flex justify-center items-center px-6 py-3.5 border border-transparent rounded-lg text-base font-medium text-white bg-gradient-to-r from-primary-600 to-purple-600 hover:from-primary-700 hover:to-purple-700 disabled:opacity-50"
                >
                  {productLoading ? (
                    <>
                      <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white mr-2"></div>
                      {isEditing ? 'Updating Product...' : 'Creating Product...'}
                    </>
                  ) : (
                    <>
                      <FiSave className="w-5 h-5 mr-2" />
                      {isEditing ? 'Update Product' : 'Create Product'}
                    </>
                  )}
                </button>
              </div>
            )}
          </form>
        </div>
      </div>
    </div>
  );
};

export default ProductForm;