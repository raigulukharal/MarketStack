import express from 'express';
import {
  getVendorDashboardStats,
  getVendorCategories,
} from '../controllers/vendorController.js';
import { protect, authorize } from '../middleware/authMiddleware.js';

const router = express.Router();

// All vendor routes are protected and require vendor role
router.use(protect, authorize('vendor', 'admin'));

// Dashboard
router.get('/dashboard/stats', getVendorDashboardStats);

// Categories (vendor accessible)
router.get('/categories', getVendorCategories);

export default router;