import express from 'express';
import {
  createOrder,
  getMyOrders,
  getOrderById,
  updateOrderStatus,
  updateOrderItemStatus,
  cancelOrder,
  getVendorOrders,
  processPaymentWebhook,
  getOrderStats,
  cancelOrderCustomer
} from '../controllers/orderController.js';
import { protect, authorize } from '../middleware/authMiddleware.js';

const router = express.Router();

// All routes require authentication
router.use(protect);

// Customer routes
router.post('/', createOrder);
router.get('/', getMyOrders);
router.get('/stats', authorize('vendor', 'admin'), getOrderStats);
router.get('/:id', getOrderById);
router.post('/:id/cancel', cancelOrder);

// Vendor routes
router.get('/vendor/mine', authorize('vendor', 'admin'), getVendorOrders);
router.put('/:id/status', authorize('vendor', 'admin'), updateOrderStatus);
router.put('/:id/items/:itemId/status', authorize('vendor', 'admin'), updateOrderItemStatus);

// Admin routes
router.get('/admin/stats', authorize('admin'), getOrderStats);
router.post('/:id/cancel-customer', cancelOrderCustomer);

// Payment webhook (public - called by payment provider)
router.post('/payment/webhook', processPaymentWebhook);

export default router;