import Product from '../models/Product.js';
import Category from '../models/Category.js';
import asyncHandler from 'express-async-handler';


// @desc    Get vendor dashboard stats
// @route   GET /api/vendor/dashboard/stats
// @access  Private/Vendor
export const getVendorDashboardStats = asyncHandler(async (req, res) => {
  const vendorId = req.user._id;

  // Get product stats
  const productStats = await Product.aggregate([
    { $match: { vendor: vendorId } },
    {
      $group: {
        _id: null,
        totalProducts: { $sum: 1 },
        totalPublished: { $sum: { $cond: [{ $eq: ['$isPublished', true] }, 1, 0] } },
        totalOutOfStock: { $sum: { $cond: [{ $eq: ['$quantity', 0] }, 1, 0] } },
        totalLowStock: {
          $sum: {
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
        },
        totalViews: { $sum: '$viewCount' },
        totalSold: { $sum: '$soldCount' },
        totalValue: { $sum: { $multiply: ['$price', '$quantity'] } },
        totalCostValue: { $sum: { $multiply: ['$cost', '$quantity'] } },
      }
    }
  ]);

  // Get recent products
  const recentProducts = await Product.find({ vendor: vendorId })
    .sort('-createdAt')
    .limit(5)
    .populate('category', 'name')
    .select('name price quantity isPublished createdAt');

  // Get low stock products - FIXED QUERY
  const lowStockProducts = await Product.find({
    vendor: vendorId,
    $expr: {
      $and: [
        { $gt: ['$quantity', 0] },
        { $lte: ['$quantity', '$lowStockThreshold'] }
      ]
    }
  })
  .sort('quantity')
  .limit(5)
  .select('name price quantity lowStockThreshold');

  // Get sales trend (last 30 days - placeholder for now)
  const salesTrend = [];
  const today = new Date();
  for (let i = 29; i >= 0; i--) {
    const date = new Date(today);
    date.setDate(date.getDate() - i);
    salesTrend.push({
      date: date.toISOString().split('T')[0],
      sales: Math.floor(Math.random() * 10), // Mock data - replace with real orders later
      revenue: Math.floor(Math.random() * 1000), // Mock data
    });
  }

  // Get category distribution
  const categoryDistribution = await Product.aggregate([
    { $match: { vendor: vendorId } },
    {
      $group: {
        _id: '$category',
        count: { $sum: 1 },
        totalValue: { $sum: { $multiply: ['$price', '$quantity'] } }
      }
    },
    {
      $lookup: {
        from: 'categories',
        localField: '_id',
        foreignField: '_id',
        as: 'categoryInfo'
      }
    },
    { $unwind: '$categoryInfo' },
    {
      $project: {
        category: '$categoryInfo.name',
        count: 1,
        totalValue: 1
      }
    }
  ]);

  const stats = {
    products: productStats[0] || {
      totalProducts: 0,
      totalPublished: 0,
      totalOutOfStock: 0,
      totalLowStock: 0,
      totalViews: 0,
      totalSold: 0,
      totalValue: 0,
      totalCostValue: 0,
    },
    recentProducts,
    lowStockProducts,
    salesTrend,
    categoryDistribution,
    estimatedProfit: (productStats[0]?.totalValue || 0) - (productStats[0]?.totalCostValue || 0),
  };

  res.json({
    success: true,
    data: stats,
  });
});

// @desc    Get vendor categories
// @route   GET /api/vendor/categories
// @access  Private/Vendor
export const getVendorCategories = asyncHandler(async (req, res) => {
  try {
    console.log('Fetching vendor categories...');
    
    // Check if categories exist
    const categoriesCount = await Category.countDocuments();
    console.log('Total categories in database:', categoriesCount);
    
    if (categoriesCount === 0) {
      // Create default categories if none exist
      console.log('No categories found, creating default categories...');
      
      const defaultCategories = [
        {
          name: 'Electronics',
          description: 'Electronic devices and accessories',
          slug: 'electronics',
          isActive: true,
          createdBy: req.user._id, // Use current user's ID
          parentCategory: null,
        },
        {
          name: 'Clothing',
          description: 'Men\'s and Women\'s clothing',
          slug: 'clothing',
          isActive: true,
          createdBy: req.user._id,
          parentCategory: null,
        },
        {
          name: 'Home & Kitchen',
          description: 'Home appliances and kitchen items',
          slug: 'home-kitchen',
          isActive: true,
          createdBy: req.user._id,
          parentCategory: null,
        },
        {
          name: 'Books',
          description: 'Books and stationery',
          slug: 'books',
          isActive: true,
          createdBy: req.user._id,
          parentCategory: null,
        },
        {
          name: 'Sports',
          description: 'Sports equipment and accessories',
          slug: 'sports',
          isActive: true,
          createdBy: req.user._id,
          parentCategory: null,
        },
      ];
      
      await Category.insertMany(defaultCategories);
      console.log('Default categories created successfully');
    }
    
    // Fetch categories
    const categories = await Category.find({ isActive: true })
      .select('name slug description parentCategory')
      .populate('parentCategory', 'name')
      .sort('name');

    console.log('Categories found:', categories.length);

    res.json({
      success: true,
      count: categories.length,
      data: categories,
    });
  } catch (error) {
    console.error('Error fetching vendor categories:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch categories',
      error: error.message,
    });
  }
});