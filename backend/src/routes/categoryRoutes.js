import express from 'express';
import {
  getCategories,
  getCategory,
  createCategory,
  updateCategory,
  deleteCategory,
  getCategoryTree,
  getProductsByCategory,
} from '../controllers/categoryController.js';
import { protect, authorize } from '../middleware/authMiddleware.js';
import { body } from 'express-validator';

const router = express.Router();

// Validation rules
const categoryValidationRules = [
  body('name')
    .trim()
    .notEmpty().withMessage('Category name is required')
    .isLength({ min: 2, max: 50 }).withMessage('Category name must be between 2 and 50 characters'),
  body('description')
    .optional()
    .trim()
    .isLength({ max: 500 }).withMessage('Description cannot exceed 500 characters'),
  body('parentCategory')
    .optional()
    .isMongoId().withMessage('Invalid parent category ID'),
];

// Public routes
router.get('/', getCategories);
router.get('/tree', getCategoryTree);
router.get('/:id', getCategory);
router.get('/:id/products', getProductsByCategory);

// Admin routes
router.post(
  '/',
  protect,
  authorize('admin'),
  categoryValidationRules,
  createCategory
);

router.put(
  '/:id',
  protect,
  authorize('admin'),
  categoryValidationRules,
  updateCategory
);

router.delete('/:id', protect, authorize('admin'), deleteCategory);

export default router;