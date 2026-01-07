import express from 'express';
import { 
  getVendorRequests, 
  approveVendorRequest, 
  rejectVendorRequest,
  getAllUsers,
  updateUserRole,
  suspendUser,
  activateUser,
  getAdminStats,
  getAllOrders,
  updateOrderStatusAdmin,
  getAllProducts,
  deleteProductAdmin,
  getPlatformAnalytics,
  getSalesReport,
  getRecentActivities
} from '../controllers/adminController.js';
import { protect, authorize } from '../middleware/authMiddleware.js';

const router = express.Router();

// All routes require admin role
router.use(protect, authorize('admin'));

// Vendor requests management
router.get('/vendor-requests', getVendorRequests);
router.put('/vendor-requests/:userId/approve', approveVendorRequest);
router.put('/vendor-requests/:userId/reject', rejectVendorRequest);

// Users management
router.get('/users', getAllUsers);
router.put('/users/:userId/role', updateUserRole);
router.put('/users/:userId/suspend', suspendUser);
router.put('/users/:userId/activate', activateUser);

// Orders management
router.get('/orders', getAllOrders);
router.put('/orders/:orderId/status', updateOrderStatusAdmin);

// Products management
router.get('/products', getAllProducts);
router.delete('/products/:productId', deleteProductAdmin);

// Analytics & Reports
router.get('/stats', getAdminStats);
router.get('/analytics', getPlatformAnalytics);
router.get('/sales-report', getSalesReport);
router.get('/recent-activities', getRecentActivities);

export default router;