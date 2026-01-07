// src/controllers/productController.js
import Product from '../models/Product.js';
import Category from '../models/Category.js';
import User from '../models/User.js'; // ADD THIS
import jwt from 'jsonwebtoken'; // ADD THIS
import asyncHandler from 'express-async-handler';
import { validationResult } from 'express-validator';
import cloudinary from '../config/cloudinary.js';
import mongoose from 'mongoose';

// Helper function to generate unique slug
const generateUniqueSlug = async (name, excludeId = null) => {
  const baseSlug = name
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '');
  
  let slug = baseSlug;
  let counter = 1;
  
  while (true) {
    const query = { slug };
    if (excludeId) {
      query._id = { $ne: excludeId };
    }
    
    const existing = await Product.findOne(query);
    
    if (!existing) {
      return slug;
    }
    
    slug = `${baseSlug}-${counter}`;
    counter++;
    
    if (counter > 100) {
      slug = `${baseSlug}-${Date.now().toString(36)}`;
      return slug;
    }
  }
};

// @desc    Get all products (with enhanced filters)
// @route   GET /api/products
// @access  Public
export const getProducts = asyncHandler(async (req, res) => {
  const {
    page = 1,
    limit = 12,
    category,
    vendor,
    minPrice,
    maxPrice,
    search,
    sort = '-createdAt',
    inStock,
    isFeatured,
  } = req.query;

  const query = { isPublished: true }; // Only published products for customers

  // Filter by category
  if (category) {
    if (mongoose.Types.ObjectId.isValid(category)) {
      query.category = category;
    } else {
      // If category is slug
      const cat = await Category.findOne({ slug: category });
      if (cat) {
        query.category = cat._id;
      }
    }
  }

  // Filter by vendor
  if (vendor) {
    query.vendor = vendor;
  }

  // Filter by price range
  if (minPrice || maxPrice) {
    query.price = {};
    if (minPrice) query.price.$gte = Number(minPrice);
    if (maxPrice) query.price.$lte = Number(maxPrice);
  }

  // Filter by stock status
  if (inStock === 'true') {
    query.quantity = { $gt: 0 };
  }

  // Filter by featured products
  if (isFeatured === 'true') {
    query.isFeatured = true;
  }

  // Search
  if (search) {
    query.$or = [
      { name: { $regex: search, $options: 'i' } },
      { description: { $regex: search, $options: 'i' } },
      { shortDescription: { $regex: search, $options: 'i' } },
      { tags: { $regex: search, $options: 'i' } },
    ];
  }

  // Handle sorting
  let sortOption = '-createdAt';
  switch (sort) {
    case 'price-low':
      sortOption = 'price';
      break;
    case 'price-high':
      sortOption = '-price';
      break;
    case 'newest':
      sortOption = '-createdAt';
      break;
    case 'popular':
      sortOption = '-soldCount';
      break;
    case 'name-asc':
      sortOption = 'name';
      break;
    case 'name-desc':
      sortOption = '-name';
      break;
    default:
      sortOption = sort;
  }

  const options = {
    page: parseInt(page),
    limit: parseInt(limit),
    sort: sortOption,
    populate: [
      { path: 'category', select: 'name slug' },
      { path: 'vendor', select: 'name email storeName avatar' },
    ],
  };

  const products = await Product.paginate(query, options);

  res.json({
    success: true,
    ...products,
    filters: {
      category,
      minPrice,
      maxPrice,
      search,
      sort,
      inStock,
      isFeatured,
    },
  });
});

// @desc    Get single product
// @route   GET /api/products/:id
// @access  Public/Protected
export const getProduct = asyncHandler(async (req, res) => {
  console.log('=== GET PRODUCT START ===');
  console.log('Product ID/Slug:', req.params.id);
  
  let user = null;
  
  // Try to authenticate user from token
  if (req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {
    try {
      const token = req.headers.authorization.split(' ')[1];
      const decoded = jwt.verify(token, process.env.JWT_SECRET);
      user = await User.findById(decoded.id).select('-password');
    } catch (error) {
      console.log('Token verification failed:', error.message);
    }
  }

  let product;
  
  // Check if param is ObjectId or slug
  if (mongoose.Types.ObjectId.isValid(req.params.id)) {
    // It's an ObjectId
    product = await Product.findById(req.params.id)
      .populate('category', 'name slug')
      .populate('vendor', 'name email storeName');
  } else {
    // It's a slug
    product = await Product.findOne({ slug: req.params.id })
      .populate('category', 'name slug')
      .populate('vendor', 'name email storeName');
  }

  if (!product) {
    console.log('Product not found');
    res.status(404);
    throw new Error('Product not found');
  }

  console.log('Product found:', {
    id: product._id,
    name: product.name,
    slug: product.slug,
    published: product.isPublished,
  });

  // Check access permissions
  const isOwner = user && product.vendor && 
    user._id.toString() === product.vendor._id.toString();
  const isAdmin = user && user.role === 'admin';
  
  // Allow access if:
  // 1. Product is published, OR
  // 2. User is owner, OR
  // 3. User is admin
  if (product.isPublished || isOwner || isAdmin) {
    console.log('=== ACCESS GRANTED ===');
    return res.json({
      success: true,
      data: product,
    });
  }

  console.log('=== ACCESS DENIED ===');
  res.status(404);
  throw new Error('Product not found');
});

// @desc    Create product
// @route   POST /api/products
// @access  Private/Vendor
export const createProduct = asyncHandler(async (req, res) => {
  console.log('=== CREATE PRODUCT START ===');
  console.log('Creating product...', req.body);
  console.log('User:', req.user._id);
  console.log('Files:', req.files?.length || 0);
  
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    console.log('Validation errors:', errors.array());
    res.status(400);
    throw new Error(errors.array()[0].msg);
  }

  const {
    name,
    description,
    shortDescription,
    price,
    comparePrice,
    cost,
    sku,
    barcode,
    quantity,
    lowStockThreshold,
    category,
    weight,
    dimensions,
    tags,
    specifications,
    variants,
    isPublished = 'false',
    isFeatured = 'false',
  } = req.body;

  console.log('Checking category:', category);
  
  // Check if category exists
  const categoryExists = await Category.findById(category);
  if (!categoryExists) {
    console.log('Category not found:', category);
    res.status(400);
    throw new Error('Category not found');
  }

  // Check if SKU already exists
  if (sku && sku.trim() !== '') {
    const skuExists = await Product.findOne({ sku: sku.trim() });
    if (skuExists) {
      res.status(400);
      throw new Error('SKU already exists');
    }
  }

  // Generate unique slug BEFORE creating product
  const slug = await generateUniqueSlug(name);
  console.log('Generated slug:', slug);

  // Prepare images array
  const images = req.files?.map((file, index) => ({
    url: file.path || file.location || `/uploads/${file.filename}`,
    publicId: file.filename || file.key || `product-${Date.now()}-${index}`,
    isPrimary: index === 0,
    sortOrder: index,
    altText: name || `Product image ${index + 1}`
  })) || [];

  console.log('Images:', images);

  // ✅ FIXED: Parse data safely with better handling
  let parsedSpecifications = [];
  if (specifications) {
    try {
      let specString = specifications;
      // Remove extra quotes if present
      if (typeof specString === 'string') {
        // Trim and check if it's wrapped in extra quotes
        specString = specString.trim();
        if (specString.startsWith('"') && specString.endsWith('"')) {
          specString = specString.slice(1, -1);
        }
        if (specString.startsWith("'") && specString.endsWith("'")) {
          specString = specString.slice(1, -1);
        }
        
        // Handle empty string
        if (specString === '' || specString === 'null' || specString === 'undefined') {
          parsedSpecifications = [];
        } else {
          parsedSpecifications = JSON.parse(specString);
        }
      } else if (Array.isArray(specifications)) {
        parsedSpecifications = specifications;
      }
    } catch (error) {
      console.warn('Failed to parse specifications:', error);
      console.warn('Raw specifications:', specifications);
      parsedSpecifications = [];
    }
  }

  let parsedVariants = [];
  if (variants) {
    try {
      let varString = variants;
      // Remove extra quotes if present
      if (typeof varString === 'string') {
        // Trim and check if it's wrapped in extra quotes
        varString = varString.trim();
        if (varString.startsWith('"') && varString.endsWith('"')) {
          varString = varString.slice(1, -1);
        }
        if (varString.startsWith("'") && varString.endsWith("'")) {
          varString = varString.slice(1, -1);
        }
        
        // Handle empty string
        if (varString === '' || varString === 'null' || varString === 'undefined') {
          parsedVariants = [];
        } else {
          parsedVariants = JSON.parse(varString);
        }
      } else if (Array.isArray(variants)) {
        parsedVariants = variants;
      }
    } catch (error) {
      console.warn('Failed to parse variants:', error);
      console.warn('Raw variants:', variants);
      parsedVariants = [];
    }
  }

  const parsedTags = tags ? 
    (typeof tags === 'string' 
      ? tags.split(',').map(tag => tag.trim()).filter(tag => tag !== '')
      : Array.isArray(tags) ? tags : []) 
    : [];

  console.log('Parsed data:', {
    specifications: parsedSpecifications,
    variants: parsedVariants,
    tags: parsedTags
  });

  console.log('Creating product with data:', {
    name,
    slug,
    price,
    quantity,
    category,
    vendor: req.user._id,
    isPublished: isPublished === 'true',
    isFeatured: isFeatured === 'true'
  });

  try {
    // Create product with manually generated slug
    const product = await Product.create({
      name: name.trim(),
      slug: slug,
      description: description.trim(),
      shortDescription: shortDescription ? shortDescription.trim() : '',
      price: parseFloat(price) || 0,
      comparePrice: comparePrice ? parseFloat(comparePrice) : null,
      cost: cost ? parseFloat(cost) : null,
      sku: sku ? sku.trim() : undefined,
      barcode: barcode ? barcode.trim() : undefined,
      quantity: parseInt(quantity) || 0,
      lowStockThreshold: lowStockThreshold ? parseInt(lowStockThreshold) : 5,
      category,
      vendor: req.user._id,
      weight: weight ? parseFloat(weight) : undefined,
      dimensions: dimensions || undefined,
      images,
      tags: parsedTags,
      specifications: parsedSpecifications,
      variants: parsedVariants,
      isAvailable: (parseInt(quantity) || 0) > 0,
      isPublished: isPublished === 'true',
      isFeatured: isFeatured === 'true',
    });

    console.log('Product created successfully:', product._id);

    // Populate category and vendor details
    const populatedProduct = await Product.findById(product._id)
      .populate('category', 'name slug')
      .populate('vendor', 'name email storeName');

    console.log('=== CREATE PRODUCT END ===');
    res.status(201).json({
      success: true,
      message: 'Product created successfully',
      data: populatedProduct,
    });
  } catch (error) {
    console.error('Error creating product:', error);
    if (error.code === 11000) {
      // Duplicate key error
      if (error.keyPattern?.slug) {
        res.status(400);
        throw new Error('Product with this name already exists. Please try a different name.');
      }
      if (error.keyPattern?.sku) {
        res.status(400);
        throw new Error('SKU already exists. Please use a different SKU.');
      }
    }
    throw error;
  }
});

// @desc    Update product
// @route   PUT /api/products/:id
// @access  Private/Vendor
export const updateProduct = asyncHandler(async (req, res) => {
  console.log('=== UPDATE PRODUCT START ===');
  console.log('Product ID:', req.params.id);
  console.log('Update data:', req.body);
  console.log('User:', req.user._id);
  
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    console.log('Validation errors:', errors.array());
    res.status(400);
    throw new Error(errors.array()[0].msg);
  }

  let product = await Product.findById(req.params.id);
  
  if (!product) {
    console.log('Product not found:', req.params.id);
    res.status(404);
    throw new Error('Product not found');
  }

  // Check if vendor owns the product (unless admin)
  if (req.user.role === 'vendor' && product.vendor.toString() !== req.user._id.toString()) {
    console.log('Unauthorized: User is not product owner');
    res.status(403);
    throw new Error('Not authorized to update this product');
  }

  // Check if SKU already exists (excluding current product)
  if (req.body.sku && req.body.sku !== product.sku) {
    const skuExists = await Product.findOne({ 
      sku: req.body.sku,
      _id: { $ne: product._id }
    });
    if (skuExists) {
      res.status(400);
      throw new Error('SKU already exists');
    }
  }

  // Handle new images
  let newImages = [];
  if (req.files && req.files.length > 0) {
    newImages = req.files.map((file, index) => ({
      url: file.path,
      publicId: file.filename,
      isPrimary: index === 0 && product.images.length === 0,
      sortOrder: product.images.length + index,
    }));
  }

  // Update slug if name changed
  let slug = product.slug;
  if (req.body.name && req.body.name !== product.name) {
    slug = await generateUniqueSlug(req.body.name, product._id);
    console.log('Updated slug:', slug);
  }

  // Prepare update data
  const updateData = { 
    ...req.body,
    slug 
  };
  
  // Parse arrays
  if (updateData.tags && typeof updateData.tags === 'string') {
    updateData.tags = updateData.tags.split(',').map(tag => tag.trim());
  }
  if (updateData.specifications && typeof updateData.specifications === 'string') {
    updateData.specifications = JSON.parse(updateData.specifications);
  }
  if (updateData.variants && typeof updateData.variants === 'string') {
    updateData.variants = JSON.parse(updateData.variants);
  }

  // Handle numeric fields
  if (updateData.price) updateData.price = Number(updateData.price);
  if (updateData.comparePrice) updateData.comparePrice = Number(updateData.comparePrice);
  if (updateData.cost) updateData.cost = Number(updateData.cost);
  if (updateData.quantity) {
    updateData.quantity = Number(updateData.quantity);
    updateData.isAvailable = updateData.quantity > 0;
  }
  if (updateData.lowStockThreshold) updateData.lowStockThreshold = Number(updateData.lowStockThreshold);
  
  // Handle boolean fields
  if (updateData.isPublished !== undefined) {
    updateData.isPublished = updateData.isPublished === 'true' || updateData.isPublished === true;
  }
  if (updateData.isFeatured !== undefined) {
    updateData.isFeatured = updateData.isFeatured === 'true' || updateData.isFeatured === true;
  }

  // Add new images if any
  if (newImages.length > 0) {
    updateData.$push = { images: { $each: newImages } };
  }

  // Update product
  product = await Product.findByIdAndUpdate(
    req.params.id,
    updateData,
    { new: true, runValidators: true }
  ).populate('category', 'name slug')
   .populate('vendor', 'name email storeName');

  console.log('Product updated successfully:', product._id);
  console.log('=== UPDATE PRODUCT END ===');
  
  res.json({
    success: true,
    message: 'Product updated successfully',
    data: product,
  });
});

// @desc    Delete product
// @route   DELETE /api/products/:id
// @access  Private/Vendor
export const deleteProduct = asyncHandler(async (req, res) => {
  const product = await Product.findById(req.params.id);
  
  if (!product) {
    res.status(404);
    throw new Error('Product not found');
  }

  // Check if vendor owns the product (unless admin)
  if (req.user.role === 'vendor' && product.vendor.toString() !== req.user._id.toString()) {
    res.status(403);
    throw new Error('Not authorized to delete this product');
  }

  // Delete images from Cloudinary
  if (product.images && product.images.length > 0) {
    const deletePromises = product.images.map(image => 
      cloudinary.uploader.destroy(image.publicId)
    );
    await Promise.all(deletePromises);
  }

  await product.deleteOne();

  res.json({
    success: true,
    message: 'Product deleted successfully',
  });
});

// @desc    Delete product image
// @route   DELETE /api/products/:id/images/:imageId
// @access  Private/Vendor
export const deleteProductImage = asyncHandler(async (req, res) => {
  const product = await Product.findById(req.params.id);
  
  if (!product) {
    res.status(404);
    throw new Error('Product not found');
  }

  // Check if vendor owns the product (unless admin)
  if (req.user.role === 'vendor' && product.vendor.toString() !== req.user._id.toString()) {
    res.status(403);
    throw new Error('Not authorized to modify this product');
  }

  const imageIndex = product.images.findIndex(
    img => img._id.toString() === req.params.imageId
  );

  if (imageIndex === -1) {
    res.status(404);
    throw new Error('Image not found');
  }

  const image = product.images[imageIndex];

  // Delete from Cloudinary
  await cloudinary.uploader.destroy(image.publicId);

  // Remove from array
  product.images.splice(imageIndex, 1);

  // If we deleted the primary image and there are other images, set first one as primary
  if (image.isPrimary && product.images.length > 0) {
    product.images[0].isPrimary = true;
  }

  await product.save();

  res.json({
    success: true,
    message: 'Image deleted successfully',
    data: product,
  });
});

// @desc    Update product images order
// @route   PUT /api/products/:id/images/order
// @access  Private/Vendor
export const updateImageOrder = asyncHandler(async (req, res) => {
  const { imageOrder } = req.body;

  if (!imageOrder || !Array.isArray(imageOrder)) {
    res.status(400);
    throw new Error('Image order array is required');
  }

  const product = await Product.findById(req.params.id);
  
  if (!product) {
    res.status(404);
    throw new Error('Product not found');
  }

  // Check if vendor owns the product (unless admin)
  if (req.user.role === 'vendor' && product.vendor.toString() !== req.user._id.toString()) {
    res.status(403);
    throw new Error('Not authorized to modify this product');
  }

  // Update image order
  product.images = imageOrder.map((imageId, index) => {
    const image = product.images.find(img => img._id.toString() === imageId);
    if (!image) {
      throw new Error(`Image ${imageId} not found`);
    }
    return {
      ...image.toObject(),
      sortOrder: index,
      isPrimary: index === 0,
    };
  });

  await product.save();

  res.json({
    success: true,
    message: 'Image order updated successfully',
    data: product,
  });
});

// @desc    Get vendor products
// @route   GET /api/products/vendor/mine
// @access  Private/Vendor
export const getVendorProducts = asyncHandler(async (req, res) => {
  const {
    page = 1,
    limit = 10,
    search,
    category,
    isPublished,
    stockStatus,
    sort = '-createdAt',
  } = req.query;

  const query = { vendor: req.user._id };

  if (search) {
    query.$or = [
      { name: { $regex: search, $options: 'i' } },
      { sku: { $regex: search, $options: 'i' } },
      { tags: { $regex: search, $options: 'i' } },
    ];
  }

  if (category) {
    query.category = category;
  }

  if (isPublished !== undefined) {
    query.isPublished = isPublished === 'true';
  }

  // Fix the stock status query
  if (stockStatus) {
    if (stockStatus === 'out-of-stock') {
      query.quantity = 0;
    } else if (stockStatus === 'low-stock') {
      query.$expr = {
        $and: [
          { $gt: ['$quantity', 0] },
          { $lte: ['$quantity', '$lowStockThreshold'] }
        ]
      };
    } else if (stockStatus === 'in-stock') {
      query.$expr = {
        $gt: ['$quantity', '$lowStockThreshold']
      };
    }
  }

  const options = {
    page: parseInt(page),
    limit: parseInt(limit),
    sort,
    populate: [{ path: 'category', select: 'name slug' }],
  };

  const products = await Product.paginate(query, options);

  // Add analytics data
  const totalProducts = await Product.countDocuments({ vendor: req.user._id });
  const publishedProducts = await Product.countDocuments({ vendor: req.user._id, isPublished: true });
  const outOfStockProducts = await Product.countDocuments({ vendor: req.user._id, quantity: 0 });
  
  // Fix low stock analytics query
  const lowStockResult = await Product.aggregate([
    { $match: { vendor: req.user._id } },
    {
      $project: {
        isLowStock: {
          $cond: [
            {
              $and: [
                { $gt: ['$quantity', 0] },
                { $lte: ['$quantity', '$lowStockThreshold'] }
              ]
            },
            1,
            0
          ]
        }
      }
    },
    { $match: { isLowStock: 1 } },
    { $count: 'count' }
  ]);

  const lowStockProducts = lowStockResult[0]?.count || 0;

  const analytics = {
    total: totalProducts,
    published: publishedProducts,
    outOfStock: outOfStockProducts,
    lowStock: lowStockProducts,
  };

  res.json({
    success: true,
    analytics,
    ...products,
  });
});

// @desc    Toggle product publish status
// @route   PUT /api/products/:id/toggle-publish
// @access  Private/Vendor
export const toggleProductPublish = asyncHandler(async (req, res) => {
  console.log('=== TOGGLE PUBLISH START ===');
  console.log('Product ID:', req.params.id);
  console.log('User:', req.user._id);
  
  const product = await Product.findById(req.params.id);
  
  if (!product) {
    console.log('Product not found');
    res.status(404);
    throw new Error('Product not found');
  }

  // Check if vendor owns the product (unless admin)
  if (req.user.role === 'vendor' && product.vendor.toString() !== req.user._id.toString()) {
    console.log('Unauthorized: User is not product owner');
    res.status(403);
    throw new Error('Not authorized to modify this product');
  }

  // Toggle publish status
  product.isPublished = !product.isPublished;
  
  console.log('Toggling publish status from', !product.isPublished, 'to', product.isPublished);
  
  // Use save() instead of direct assignment
  await product.save();

  // Populate before sending response
  const updatedProduct = await Product.findById(product._id)
    .populate('category', 'name slug')
    .populate('vendor', 'name email storeName');

  console.log('=== TOGGLE PUBLISH END ===');
  
  res.json({
    success: true,
    message: `Product ${updatedProduct.isPublished ? 'published' : 'unpublished'} successfully`,
    data: updatedProduct,
  });
});

