import User from '../models/User.js';
import Product from '../models/Product.js';
import Order from '../models/Order.js';
import Category from '../models/Category.js';
import { APP_MESSAGES } from '../utils/messages.js';

// @desc    Get platform statistics
// @route   GET /api/admin/stats
// @access  Private (Admin only)
export const getAdminStats = async (req, res) => {
  try {
    // Get counts in parallel - exclude deleted products
    const [
      totalUsers,
      totalVendors,
      totalCustomers,
      totalProducts,
      totalOrders,
      totalCategories,
      pendingVendorRequests
    ] = await Promise.all([
      User.countDocuments(),
      User.countDocuments({ role: 'vendor' }),
      User.countDocuments({ role: 'customer' }),
      Product.countDocuments({ isDeleted: false }), // ✅ UPDATED
      Order.countDocuments(),
      Category.countDocuments(),
      User.countDocuments({ 'vendorRequest.status': 'pending', role: 'customer' })
    ]);

    // Get recent orders for revenue calculation
    const recentOrders = await Order.find()
      .sort({ createdAt: -1 })
      .limit(100)
      .select('totalAmount status');

    const totalRevenue = recentOrders
      .filter(order => order.status === 'delivered')
      .reduce((sum, order) => sum + order.totalAmount, 0);

    // Get monthly growth
    const thirtyDaysAgo = new Date();
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);

    const newUsersLast30Days = await User.countDocuments({
      createdAt: { $gte: thirtyDaysAgo }
    });

    const newOrdersLast30Days = await Order.countDocuments({
      createdAt: { $gte: thirtyDaysAgo }
    });

    res.json({
      success: true,
      stats: {
        totalUsers,
        totalVendors,
        totalCustomers,
        totalProducts,
        totalOrders,
        totalCategories,
        pendingVendorRequests,
        totalRevenue,
        newUsersLast30Days,
        newOrdersLast30Days,
        avgOrderValue: totalOrders > 0 ? (totalRevenue / totalOrders).toFixed(2) : 0
      }
    });
  } catch (error) {
    console.error('Get admin stats error:', error);
    res.status(500).json({
      success: false,
      message: APP_MESSAGES.SERVER_ERROR,
    });
  }
};
// @desc    Get all vendor requests
// @route   GET /api/admin/vendor-requests
// @access  Private (Admin only)
export const getVendorRequests = async (req, res) => {
  try {
    const { status = 'pending' } = req.query;
    
    let query = { role: 'customer' };
    if (status !== 'all') {
      query['vendorRequest.status'] = status;
    }

    const requests = await User.find(query)
      .select('-password')
      .sort({ 'vendorRequest.submittedAt': -1 });

    res.json({
      success: true,
      count: requests.length,
      requests,
    });
  } catch (error) {
    console.error('Get vendor requests error:', error);
    res.status(500).json({
      success: false,
      message: APP_MESSAGES.SERVER_ERROR,
    });
  }
};

// @desc    Approve vendor request
// @route   PUT /api/admin/vendor-requests/:userId/approve
// @access  Private (Admin only)
export const approveVendorRequest = async (req, res) => {
  try {
    const { userId } = req.params;
    
    const user = await User.findById(userId);
    
    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found',
      });
    }

    // Check if user has pending vendor request
    if (user.vendorRequest.status !== 'pending') {
      return res.status(400).json({
        success: false,
        message: 'No pending vendor request found',
      });
    }

    // Update user to vendor
    user.role = 'vendor';
    user.vendorProfile.isVerified = true;
    user.vendorRequest.status = 'approved';
    user.vendorRequest.reviewedAt = new Date();
    user.vendorRequest.reviewedBy = req.user.id;

    await user.save();

    // TODO: Send email notification to user about approval
    console.log(`✅ Vendor request approved for: ${user.email}`);

    res.json({
      success: true,
      message: 'Vendor request approved successfully',
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        vendorProfile: user.vendorProfile,
        vendorRequest: user.vendorRequest,
      },
    });

  } catch (error) {
    console.error('Approve vendor request error:', error);
    res.status(500).json({
      success: false,
      message: APP_MESSAGES.SERVER_ERROR,
    });
  }
};

// @desc    Reject vendor request
// @route   PUT /api/admin/vendor-requests/:userId/reject
// @access  Private (Admin only)
export const rejectVendorRequest = async (req, res) => {
  try {
    const { userId } = req.params;
    const { rejectionReason } = req.body;
    
    const user = await User.findById(userId);
    
    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found',
      });
    }

    // Check if user has pending vendor request
    if (user.vendorRequest.status !== 'pending') {
      return res.status(400).json({
        success: false,
        message: 'No pending vendor request found',
      });
    }

    // Update vendor request status
    user.vendorRequest.status = 'rejected';
    user.vendorRequest.rejectionReason = rejectionReason || 'Request rejected by admin';
    user.vendorRequest.reviewedAt = new Date();
    user.vendorRequest.reviewedBy = req.user.id;

    await user.save();

    // TODO: Send email notification to user about rejection
    console.log(`❌ Vendor request rejected for: ${user.email}`);

    res.json({
      success: true,
      message: 'Vendor request rejected successfully',
      user: {
        id: user._id,
        vendorRequest: user.vendorRequest,
      },
    });

  } catch (error) {
    console.error('Reject vendor request error:', error);
    res.status(500).json({
      success: false,
      message: APP_MESSAGES.SERVER_ERROR,
    });
  }
};

// @desc    Get all users with filters
// @route   GET /api/admin/users
// @access  Private (Admin only)
export const getAllUsers = async (req, res) => {
  try {
    const { 
      page = 1, 
      limit = 20, 
      role, 
      search, 
      sortBy = 'createdAt',
      sortOrder = 'desc' 
    } = req.query;
    
    const skip = (page - 1) * limit;
    
    let query = {};
    
    // Filter by role
    if (role && role !== 'all') {
      query.role = role;
    }
    
    // Search by name or email
    if (search) {
      query.$or = [
        { name: { $regex: search, $options: 'i' } },
        { email: { $regex: search, $options: 'i' } }
      ];
    }
    
    // Sort options
    const sort = {};
    sort[sortBy] = sortOrder === 'desc' ? -1 : 1;
    
    const users = await User.find(query)
      .select('-password')
      .sort(sort)
      .skip(skip)
      .limit(parseInt(limit));
    
    const total = await User.countDocuments(query);
    
    res.json({
      success: true,
      count: users.length,
      total,
      totalPages: Math.ceil(total / limit),
      currentPage: parseInt(page),
      users,
    });
  } catch (error) {
    console.error('Get all users error:', error);
    res.status(500).json({
      success: false,
      message: APP_MESSAGES.SERVER_ERROR,
    });
  }
};

// @desc    Update user role
// @route   PUT /api/admin/users/:userId/role
// @access  Private (Admin only)
export const updateUserRole = async (req, res) => {
  try {
    const { userId } = req.params;
    const { role } = req.body;
    
    if (!['customer', 'vendor', 'admin'].includes(role)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid role. Must be customer, vendor, or admin',
      });
    }
    
    const user = await User.findById(userId);
    
    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found',
      });
    }
    
    // Prevent self role change
    if (user._id.toString() === req.user.id) {
      return res.status(400).json({
        success: false,
        message: 'Cannot change your own role',
      });
    }
    
    const oldRole = user.role;
    user.role = role;
    
    // If changing to vendor, auto-verify vendor profile
    if (role === 'vendor') {
      user.vendorProfile.isVerified = true;
      user.vendorRequest = {
        status: 'approved',
        reviewedAt: new Date(),
        reviewedBy: req.user.id
      };
    }
    
    await user.save();
    
    console.log(`✅ User role changed: ${user.email} (${oldRole} → ${role})`);
    
    res.json({
      success: true,
      message: `User role updated to ${role}`,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        vendorProfile: user.vendorProfile,
      },
    });
    
  } catch (error) {
    console.error('Update user role error:', error);
    res.status(500).json({
      success: false,
      message: APP_MESSAGES.SERVER_ERROR,
    });
  }
};

// @desc    Suspend user
// @route   PUT /api/admin/users/:userId/suspend
// @access  Private (Admin only)
export const suspendUser = async (req, res) => {
  try {
    const { userId } = req.params;
    const { reason } = req.body;
    
    const user = await User.findById(userId);
    
    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found',
      });
    }
    
    // Prevent self suspension
    if (user._id.toString() === req.user.id) {
      return res.status(400).json({
        success: false,
        message: 'Cannot suspend yourself',
      });
    }
    
    user.isSuspended = true;
    user.suspensionReason = reason || 'Violation of terms of service';
    user.suspendedAt = new Date();
    user.suspendedBy = req.user.id;
    
    await user.save();
    
    console.log(`⚠️ User suspended: ${user.email}`);
    
    res.json({
      success: true,
      message: 'User suspended successfully',
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        isSuspended: user.isSuspended,
        suspensionReason: user.suspensionReason,
      },
    });
    
  } catch (error) {
    console.error('Suspend user error:', error);
    res.status(500).json({
      success: false,
      message: APP_MESSAGES.SERVER_ERROR,
    });
  }
};

// @desc    Activate user
// @route   PUT /api/admin/users/:userId/activate
// @access  Private (Admin only)
export const activateUser = async (req, res) => {
  try {
    const { userId } = req.params;
    
    const user = await User.findById(userId);
    
    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found',
      });
    }
    
    user.isSuspended = false;
    user.suspensionReason = undefined;
    user.suspendedAt = undefined;
    user.suspendedBy = undefined;
    
    await user.save();
    
    console.log(`✅ User activated: ${user.email}`);
    
    res.json({
      success: true,
      message: 'User activated successfully',
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        isSuspended: user.isSuspended,
      },
    });
    
  } catch (error) {
    console.error('Activate user error:', error);
    res.status(500).json({
      success: false,
      message: APP_MESSAGES.SERVER_ERROR,
    });
  }
};

// @desc    Get all orders (admin view)
// @route   GET /api/admin/orders
// @access  Private (Admin only)
export const getAllOrders = async (req, res) => {
  try {
    const { 
      page = 1, 
      limit = 20, 
      status, 
      fromDate, 
      toDate,
      search 
    } = req.query;
    
    const skip = (page - 1) * limit;
    
    let query = {};
    
    // Filter by status
    if (status && status !== 'all') {
      query.status = status;
    }
    
    // Filter by date range
    if (fromDate || toDate) {
      query.createdAt = {};
      if (fromDate) query.createdAt.$gte = new Date(fromDate);
      if (toDate) query.createdAt.$lte = new Date(toDate);
    }
    
    // Search by order number, customer name/email via populate
    // We'll handle search differently since we need to populate first
    
    const orders = await Order.find(query)
      .populate('customer', 'name email phone') // ✅ FIXED: Changed 'user' to 'customer'
      .populate({
        path: 'items.product',
        select: 'name price images stock'
      })
      .populate({
        path: 'items.vendor',
        select: 'name email'
      })
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(parseInt(limit));
    
    // Apply search filter after populating
    let filteredOrders = orders;
    if (search) {
      filteredOrders = orders.filter(order => {
        return (
          order.orderNumber.toLowerCase().includes(search.toLowerCase()) ||
          (order.customer && 
            (order.customer.name?.toLowerCase().includes(search.toLowerCase()) ||
             order.customer.email?.toLowerCase().includes(search.toLowerCase()))
          )
        );
      });
    }
    
    const total = await Order.countDocuments(query);
    
    // Calculate summary
    const summaryResult = await Order.aggregate([
      {
        $match: query
      },
      {
        $group: {
          _id: null,
          totalRevenue: {
            $sum: {
              $cond: [{ $eq: ['$status', 'delivered'] }, '$totalAmount', 0]
            }
          },
          totalOrders: { $sum: 1 },
          pendingOrders: {
            $sum: { $cond: [{ $eq: ['$status', 'pending'] }, 1, 0] }
          },
          processingOrders: {
            $sum: { $cond: [{ $eq: ['$status', 'processing'] }, 1, 0] }
          },
          shippedOrders: {
            $sum: { $cond: [{ $eq: ['$status', 'shipped'] }, 1, 0] }
          },
          deliveredOrders: {
            $sum: { $cond: [{ $eq: ['$status', 'delivered'] }, 1, 0] }
          },
          cancelledOrders: {
            $sum: { $cond: [{ $eq: ['$status', 'cancelled'] }, 1, 0] }
          }
        }
      }
    ]);
    
    const summary = summaryResult[0] ? {
      totalRevenue: Number(summaryResult[0].totalRevenue.toFixed(2)),
      totalOrders: summaryResult[0].totalOrders,
      pendingOrders: summaryResult[0].pendingOrders,
      processingOrders: summaryResult[0].processingOrders,
      shippedOrders: summaryResult[0].shippedOrders,
      deliveredOrders: summaryResult[0].deliveredOrders,
      cancelledOrders: summaryResult[0].cancelledOrders,
      averageOrderValue: summaryResult[0].totalOrders > 0 
        ? Number((summaryResult[0].totalRevenue / summaryResult[0].totalOrders).toFixed(2))
        : 0
    } : {
      totalRevenue: 0,
      totalOrders: 0,
      pendingOrders: 0,
      processingOrders: 0,
      shippedOrders: 0,
      deliveredOrders: 0,
      cancelledOrders: 0,
      averageOrderValue: 0
    };
    
    res.json({
      success: true,
      count: filteredOrders.length,
      total,
      totalPages: Math.ceil(total / limit),
      currentPage: parseInt(page),
      summary,
      orders: filteredOrders,
    });
  } catch (error) {
    console.error('Get all orders error:', error);
    res.status(500).json({
      success: false,
      message: APP_MESSAGES.SERVER_ERROR,
    });
  }
};

// @desc    Update order status (admin)
// @route   PUT /api/admin/orders/:orderId/status
// @access  Private (Admin only)
export const updateOrderStatusAdmin = async (req, res) => {
  try {
    const { orderId } = req.params;
    const { status, notes } = req.body;
    
    const validStatuses = ['pending', 'processing', 'shipped', 'delivered', 'cancelled'];
    if (!validStatuses.includes(status)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid order status',
      });
    }
    
    const order = await Order.findById(orderId);
    
    if (!order) {
      return res.status(404).json({
        success: false,
        message: 'Order not found',
      });
    }
    
    const oldStatus = order.status;
    order.status = status;
    
    // Add status update history
    order.statusHistory.push({
      status,
      updatedBy: req.user.id,
      updatedAt: new Date(),
      notes
    });
    
    await order.save();
    
    // TODO: Send notification to customer about status update
    
    console.log(`📦 Order ${order.orderId} status updated: ${oldStatus} → ${status}`);
    
    res.json({
      success: true,
      message: 'Order status updated successfully',
      order: {
        id: order._id,
        orderId: order.orderId,
        status: order.status,
        statusHistory: order.statusHistory,
      },
    });
    
  } catch (error) {
    console.error('Update order status error:', error);
    res.status(500).json({
      success: false,
      message: APP_MESSAGES.SERVER_ERROR,
    });
  }
};

// @desc    Get all products (admin view)
// @route   GET /api/admin/products
// @access  Private (Admin only)
export const getAllProducts = async (req, res) => {
  try {
    const { 
      page = 1, 
      limit = 20, 
      status, 
      category,
      vendor,
      lowStock 
    } = req.query;
    
    const skip = (page - 1) * limit;
    
    let query = {};
    
    // Filter by status
    if (status && status !== 'all') {
      if (status === 'published') {
        query.isPublished = true;
      } else if (status === 'unpublished') {
        query.isPublished = false;
      }
    }
    
    // Filter by category
    if (category && category !== 'all') {
      query.category = category;
    }
    
    // Filter by vendor
    if (vendor && vendor !== 'all') {
      query.vendor = vendor;
    }
    
    // Filter low stock items
    if (lowStock === 'true') {
      query.$expr = {
        $lt: ['$quantity', '$lowStockThreshold']
      };
    }
    
    const products = await Product.find(query)
      .populate('vendor', 'name email')
      .populate('category', 'name')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(parseInt(limit));
    
    const total = await Product.countDocuments(query);
    
    // Get stats
    const publishedCount = await Product.countDocuments({ isPublished: true });
    const unpublishedCount = await Product.countDocuments({ isPublished: false });
    const lowStockCount = await Product.countDocuments({
      $expr: {
        $lt: ['$quantity', '$lowStockThreshold']
      }
    });
    
    res.json({
      success: true,
      count: products.length,
      total,
      totalPages: Math.ceil(total / limit),
      currentPage: parseInt(page),
      stats: {
        publishedCount,
        unpublishedCount,
        lowStockCount,
        outOfStockCount: await Product.countDocuments({ quantity: 0 })
      },
      products,
    });
  } catch (error) {
    console.error('Get all products error:', error);
    res.status(500).json({
      success: false,
      message: APP_MESSAGES.SERVER_ERROR,
    });
  }
};

// @desc    Delete product (admin)
// @route   DELETE /api/admin/products/:productId
// @access  Private (Admin only)
export const deleteProductAdmin = async (req, res) => {
  try {
    const { productId } = req.params;
    
    const product = await Product.findById(productId);
    
    if (!product) {
      return res.status(404).json({
        success: false,
        message: 'Product not found',
      });
    }
    
    // Check if product has active orders
    const activeOrders = await Order.countDocuments({
      'items.product': productId,
      status: { $nin: ['cancelled', 'delivered'] }
    });
    
    if (activeOrders > 0) {
      return res.status(400).json({
        success: false,
        message: `Cannot delete product with ${activeOrders} active orders`,
      });
    }
    
    // Soft delete
    product.isDeleted = true;
    product.deletedAt = new Date();
    product.deletedBy = req.user.id;
    
    await product.save();
    
    console.log(`🗑️ Product deleted by admin: ${product.name}`);
    
    res.json({
      success: true,
      message: 'Product deleted successfully',
    });
    
  } catch (error) {
    console.error('Delete product error:', error);
    res.status(500).json({
      success: false,
      message: APP_MESSAGES.SERVER_ERROR,
    });
  }
};

// @desc    Get platform analytics
// @route   GET /api/admin/analytics
// @access  Private (Admin only)
export const getPlatformAnalytics = async (req, res) => {
  try {
    const { period = '30d' } = req.query; // 7d, 30d, 90d, 1y
    
    const now = new Date();
    let startDate = new Date();
    
    switch (period) {
      case '7d':
        startDate.setDate(now.getDate() - 7);
        break;
      case '30d':
        startDate.setDate(now.getDate() - 30);
        break;
      case '90d':
        startDate.setDate(now.getDate() - 90);
        break;
      case '1y':
        startDate.setFullYear(now.getFullYear() - 1);
        break;
      default:
        startDate.setDate(now.getDate() - 30);
    }
    
    // Get user growth data
    const userGrowth = await User.aggregate([
      {
        $match: {
          createdAt: { $gte: startDate }
        }
      },
      {
        $group: {
          _id: {
            year: { $year: '$createdAt' },
            month: { $month: '$createdAt' },
            day: { $dayOfMonth: '$createdAt' }
          },
          count: { $sum: 1 },
          vendors: {
            $sum: { $cond: [{ $eq: ['$role', 'vendor'] }, 1, 0] }
          }
        }
      },
      {
        $sort: { '_id.year': 1, '_id.month': 1, '_id.day': 1 }
      }
    ]);
    
    // Get order growth data
    const orderGrowth = await Order.aggregate([
      {
        $match: {
          createdAt: { $gte: startDate }
        }
      },
      {
        $group: {
          _id: {
            year: { $year: '$createdAt' },
            month: { $month: '$createdAt' },
            day: { $dayOfMonth: '$createdAt' }
          },
          count: { $sum: 1 },
          revenue: { $sum: '$totalAmount' }
        }
      },
      {
        $sort: { '_id.year': 1, '_id.month': 1, '_id.day': 1 }
      }
    ]);
    
    // Get top products
    const topProducts = await Order.aggregate([
      {
        $unwind: '$items'
      },
      {
        $group: {
          _id: '$items.product',
          totalSold: { $sum: '$items.quantity' },
          totalRevenue: { 
            $sum: { $multiply: ['$items.quantity', '$items.price'] }
          }
        }
      },
      {
        $sort: { totalSold: -1 }
      },
      {
        $limit: 10
      },
      {
        $lookup: {
          from: 'products',
          localField: '_id',
          foreignField: '_id',
          as: 'product'
        }
      },
      {
        $unwind: '$product'
      },
      {
        $project: {
          productId: '$_id',
          productName: '$product.name',
          totalSold: 1,
          totalRevenue: 1,
          image: { $arrayElemAt: ['$product.images', 0] }
        }
      }
    ]);
    
    // Get top vendors
    const topVendors = await Order.aggregate([
      {
        $unwind: '$items'
      },
      {
        $lookup: {
          from: 'products',
          localField: 'items.product',
          foreignField: '_id',
          as: 'product'
        }
      },
      {
        $unwind: '$product'
      },
      {
        $group: {
          _id: '$product.vendor',
          totalOrders: { $sum: 1 },
          totalRevenue: { 
            $sum: { $multiply: ['$items.quantity', '$items.price'] }
          },
          totalProducts: { $addToSet: '$items.product' }
        }
      },
      {
        $sort: { totalRevenue: -1 }
      },
      {
        $limit: 10
      },
      {
        $lookup: {
          from: 'users',
          localField: '_id',
          foreignField: '_id',
          as: 'vendor'
        }
      },
      {
        $unwind: '$vendor'
      },
      {
        $project: {
          vendorId: '$_id',
          vendorName: '$vendor.name',
          vendorEmail: '$vendor.email',
          totalOrders: 1,
          totalRevenue: 1,
          productCount: { $size: '$totalProducts' }
        }
      }
    ]);
    
    res.json({
      success: true,
      analytics: {
        period,
        userGrowth,
        orderGrowth,
        topProducts,
        topVendors
      }
    });
  } catch (error) {
    console.error('Get analytics error:', error);
    res.status(500).json({
      success: false,
      message: APP_MESSAGES.SERVER_ERROR,
    });
  }
};

// @desc    Get sales report
// @route   GET /api/admin/sales-report
// @access  Private (Admin only)
export const getSalesReport = async (req, res) => {
  try {
    const { startDate, endDate, groupBy = 'day' } = req.query;
    
    const matchStage = {};
    
    if (startDate || endDate) {
      matchStage.createdAt = {};
      if (startDate) matchStage.createdAt.$gte = new Date(startDate);
      if (endDate) matchStage.createdAt.$lte = new Date(endDate);
    } else {
      // Default to last 30 days
      const defaultStart = new Date();
      defaultStart.setDate(defaultStart.getDate() - 30);
      matchStage.createdAt = { $gte: defaultStart };
    }
    
    let groupFormat;
    switch (groupBy) {
      case 'day':
        groupFormat = {
          year: { $year: '$createdAt' },
          month: { $month: '$createdAt' },
          day: { $dayOfMonth: '$createdAt' }
        };
        break;
      case 'week':
        groupFormat = {
          year: { $year: '$createdAt' },
          week: { $week: '$createdAt' }
        };
        break;
      case 'month':
        groupFormat = {
          year: { $year: '$createdAt' },
          month: { $month: '$createdAt' }
        };
        break;
      default:
        groupFormat = {
          year: { $year: '$createdAt' },
          month: { $month: '$createdAt' },
          day: { $dayOfMonth: '$createdAt' }
        };
    }
    
    const report = await Order.aggregate([
      {
        $match: {
          ...matchStage,
          status: 'delivered'
        }
      },
      {
        $group: {
          _id: groupFormat,
          totalSales: { $sum: '$totalAmount' },
          orderCount: { $sum: 1 },
          avgOrderValue: { $avg: '$totalAmount' },
          customerCount: { $addToSet: '$user' }
        }
      },
      {
        $sort: { '_id.year': 1, '_id.month': 1, '_id.day': 1 }
      },
      {
        $project: {
          date: {
            $dateToString: {
              format: groupBy === 'day' ? '%Y-%m-%d' : 
                      groupBy === 'week' ? 'Week %W, %Y' : '%Y-%m',
              date: {
                $dateFromParts: {
                  year: '$_id.year',
                  month: '$_id.month',
                  day: '$_id.day' || 1
                }
              }
            }
          },
          totalSales: 1,
          orderCount: 1,
          avgOrderValue: { $round: ['$avgOrderValue', 2] },
          customerCount: { $size: '$customerCount' }
        }
      }
    ]);
    
    // Calculate summary
    const summary = {
      totalRevenue: report.reduce((sum, item) => sum + item.totalSales, 0),
      totalOrders: report.reduce((sum, item) => sum + item.orderCount, 0),
      avgOrderValue: report.length > 0 ? 
        report.reduce((sum, item) => sum + item.avgOrderValue, 0) / report.length : 0,
      uniqueCustomers: new Set(
        report.flatMap(r => r.customerCount)
      ).size
    };
    
    res.json({
      success: true,
      report,
      summary,
      filters: {
        startDate: matchStage.createdAt?.$gte || new Date(new Date().setDate(new Date().getDate() - 30)),
        endDate: matchStage.createdAt?.$lte || new Date(),
        groupBy
      }
    });
  } catch (error) {
    console.error('Get sales report error:', error);
    res.status(500).json({
      success: false,
      message: APP_MESSAGES.SERVER_ERROR,
    });
  }
};

// @desc    Get recent activities
// @route   GET /api/admin/recent-activities
// @access  Private (Admin only)
export const getRecentActivities = async (req, res) => {
  try {
    // Get recent orders
    const recentOrders = await Order.find()
      .sort({ createdAt: -1 })
      .limit(10)
      .populate('customer', 'name email') // ✅ FIXED: Changed 'user' to 'customer'
      .select('orderNumber totalAmount status createdAt')
      .lean();
    
    // Get recent users
    const recentUsers = await User.find()
      .sort({ createdAt: -1 })
      .limit(10)
      .select('name email role createdAt avatar')
      .lean();
    
    // Get recent vendor requests
    const recentVendorRequests = await User.find({
      'vendorRequest.status': 'pending'
    })
      .sort({ 'vendorRequest.submittedAt': -1 })
      .limit(10)
      .select('name email vendorRequest createdAt avatar')
      .lean();
    
    // Get low stock products
    const lowStockProducts = await Product.find({
      $expr: {
        $lt: ['$quantity', '$lowStockThreshold']
      },
      isPublished: true
    })
      .sort({ quantity: 1 })
      .limit(10)
      .populate('vendor', 'name email')
      .select('name quantity lowStockThreshold price images')
      .lean();
    
    res.json({
      success: true,
      recentActivities: {
        recentOrders: recentOrders.map(order => ({
          orderId: order.orderNumber, // Use orderNumber instead of _id
          orderNumber: order.orderNumber,
          totalAmount: order.totalAmount,
          status: order.status,
          createdAt: order.createdAt,
          customerName: order.customer?.name || 'Customer',
          customerEmail: order.customer?.email || ''
        })),
        recentUsers,
        recentVendorRequests,
        lowStockProducts
      }
    });
  } catch (error) {
    console.error('Get recent activities error:', error);
    res.status(500).json({
      success: false,
      message: APP_MESSAGES.SERVER_ERROR,
    });
  }
};