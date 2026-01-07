import Category from '../models/Category.js';
import asyncHandler from 'express-async-handler';
import { validationResult } from 'express-validator';

// @desc    Get all categories
// @route   GET /api/categories
// @access  Public
export const getCategories = asyncHandler(async (req, res) => {
  const { activeOnly = 'true' } = req.query;
  
  const query = {};
  if (activeOnly === 'true') {
    query.isActive = true;
  }

  const categories = await Category.find(query)
    .populate('createdBy', 'name email')
    .populate('parentCategory', 'name slug')
    .sort({ name: 1 });

  res.json({
    success: true,
    count: categories.length,
    data: categories,
  });
});

// @desc    Get single category
// @route   GET /api/categories/:id
// @access  Public
export const getCategory = asyncHandler(async (req, res) => {
  const category = await Category.findById(req.params.id)
    .populate('createdBy', 'name email')
    .populate('parentCategory', 'name slug')
    .populate('subcategories');

  if (!category) {
    res.status(404);
    throw new Error('Category not found');
  }

  res.json({
    success: true,
    data: category,
  });
});

// @desc    Create category
// @route   POST /api/categories
// @access  Private/Admin
export const createCategory = asyncHandler(async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    res.status(400);
    throw new Error(errors.array()[0].msg);
  }

  const { name, description, parentCategory, isActive } = req.body;

  // Check if category already exists
  const categoryExists = await Category.findOne({ name });
  if (categoryExists) {
    res.status(400);
    throw new Error('Category already exists');
  }

  const category = await Category.create({
    name,
    description,
    parentCategory: parentCategory || null,
    isActive: isActive !== undefined ? isActive : true,
    createdBy: req.user._id,
  });

  res.status(201).json({
    success: true,
    message: 'Category created successfully',
    data: category,
  });
});

// @desc    Update category
// @route   PUT /api/categories/:id
// @access  Private/Admin
export const updateCategory = asyncHandler(async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    res.status(400);
    throw new Error(errors.array()[0].msg);
  }

  let category = await Category.findById(req.params.id);
  if (!category) {
    res.status(404);
    throw new Error('Category not found');
  }

  // Check if new name already exists (excluding current category)
  if (req.body.name && req.body.name !== category.name) {
    const categoryExists = await Category.findOne({ 
      name: req.body.name,
      _id: { $ne: category._id }
    });
    if (categoryExists) {
      res.status(400);
      throw new Error('Category name already exists');
    }
  }

  category = await Category.findByIdAndUpdate(
    req.params.id,
    req.body,
    { new: true, runValidators: true }
  );

  res.json({
    success: true,
    message: 'Category updated successfully',
    data: category,
  });
});

// @desc    Delete category
// @route   DELETE /api/categories/:id
// @access  Private/Admin
export const deleteCategory = asyncHandler(async (req, res) => {
  const category = await Category.findById(req.params.id);
  
  if (!category) {
    res.status(404);
    throw new Error('Category not found');
  }

  // Check if category has subcategories
  const hasSubcategories = await Category.exists({ parentCategory: category._id });
  if (hasSubcategories) {
    res.status(400);
    throw new Error('Cannot delete category with subcategories');
  }

  // Check if category has products (you'll need to check this once Product model is created)
  // const hasProducts = await Product.exists({ category: category._id });
  // if (hasProducts) {
  //   res.status(400);
  //   throw new Error('Cannot delete category with associated products');
  // }

  await category.deleteOne();

  res.json({
    success: true,
    message: 'Category deleted successfully',
  });
});

// @desc    Get category tree
// @route   GET /api/categories/tree
// @access  Public
export const getCategoryTree = asyncHandler(async (req, res) => {
  const categories = await Category.find({ isActive: true })
    .populate('subcategories')
    .sort({ name: 1 });

  // Build tree structure
  const buildTree = (parentId = null) => {
    return categories
      .filter(cat => 
        (parentId === null && !cat.parentCategory) || 
        (cat.parentCategory && cat.parentCategory.toString() === parentId)
      )
      .map(cat => ({
        ...cat.toObject(),
        children: buildTree(cat._id.toString()),
      }));
  };

  const tree = buildTree();

  res.json({
    success: true,
    data: tree,
  });
});

// @desc    Get products by category
// @route   GET /api/categories/:id/products
// @access  Public
export const getProductsByCategory = asyncHandler(async (req, res) => {
  const {
    page = 1,
    limit = 10,
    minPrice,
    maxPrice,
    search,
    sort = '-createdAt',
  } = req.query;

  // Check if category exists
  const category = await Category.findById(req.params.id);
  if (!category) {
    res.status(404);
    throw new Error('Category not found');
  }

  const query = { 
    category: req.params.id,
    isPublished: true 
  };

  // Filter by price range
  if (minPrice || maxPrice) {
    query.price = {};
    if (minPrice) query.price.$gte = Number(minPrice);
    if (maxPrice) query.price.$lte = Number(maxPrice);
  }

  // Search within category
  if (search) {
    query.$or = [
      { name: { $regex: search, $options: 'i' } },
      { description: { $regex: search, $options: 'i' } },
      { tags: { $regex: search, $options: 'i' } },
    ];
  }

  const options = {
    page: parseInt(page),
    limit: parseInt(limit),
    sort,
    populate: [
      { path: 'category', select: 'name slug' },
      { path: 'vendor', select: 'name email storeName' },
    ],
  };

  const products = await Product.paginate(query, options);

  res.json({
    success: true,
    category: {
      id: category._id,
      name: category.name,
      slug: category.slug,
    },
    ...products,
  });
});