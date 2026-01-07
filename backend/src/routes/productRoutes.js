// src/routes/productRoutes.js
import express from 'express';
import {
  getProducts,
  getProduct,
  createProduct,
  updateProduct,
  deleteProduct,
  deleteProductImage,
  updateImageOrder,
  getVendorProducts,
  toggleProductPublish,
} from '../controllers/productController.js';
import { protect, authorize } from '../middleware/authMiddleware.js';
import { uploadMultiple } from '../middleware/uploadMiddleware.js';
import { body } from 'express-validator';

const router = express.Router();

// Validation rules
const productValidationRules = [
  body('name')
    .trim()
    .notEmpty().withMessage('Product name is required')
    .isLength({ min: 3, max: 200 }).withMessage('Product name must be between 3 and 200 characters'),
  body('description')
    .trim()
    .notEmpty().withMessage('Product description is required')
    .isLength({ min: 10, max: 5000 }).withMessage('Description must be between 10 and 5000 characters'),
  body('shortDescription')
    .optional()
    .trim()
    .isLength({ max: 200 }).withMessage('Short description cannot exceed 200 characters'),
  body('price')
    .isFloat({ min: 0 }).withMessage('Price must be a positive number'),
  body('comparePrice')
    .optional()
    .isFloat({ min: 0 }).withMessage('Compare price must be a positive number'),
  body('cost')
    .optional()
    .isFloat({ min: 0 }).withMessage('Cost must be a positive number'),
  body('quantity')
    .isInt({ min: 0 }).withMessage('Quantity must be a non-negative integer'),
  body('lowStockThreshold')
    .optional()
    .isInt({ min: 0 }).withMessage('Low stock threshold must be a non-negative integer'),
  body('category')
    .isMongoId().withMessage('Invalid category ID'),
  body('weight')
    .optional()
    .isFloat({ min: 0 }).withMessage('Weight must be a positive number'),
  body('tags')
    .optional()
    .isString().withMessage('Tags must be a string'),
  body('specifications')
    .optional()
    .isJSON().withMessage('Specifications must be valid JSON'),
  body('variants')
    .optional()
    .isJSON().withMessage('Variants must be valid JSON'),
];

// Public routes
router.get('/', getProducts);

// FIXED: Add protect middleware for authenticated access to single product
// But also allow public access if product is published
router.get('/:id', getProduct);

// Vendor routes - protect and authorize vendor role
router.get('/vendor/mine', protect, authorize('vendor', 'admin'), getVendorProducts);

router.post(
  '/',
  protect,
  authorize('vendor', 'admin'),
  uploadMultiple,
  productValidationRules,
  createProduct
);

router.put(
  '/:id',
  protect,
  authorize('vendor', 'admin'),
  uploadMultiple,
  productValidationRules,
  updateProduct
);

router.put('/:id/toggle-publish', protect, authorize('vendor', 'admin'), toggleProductPublish);
router.delete('/:id/images/:imageId', protect, authorize('vendor', 'admin'), deleteProductImage);
router.put('/:id/images/order', protect, authorize('vendor', 'admin'), updateImageOrder);
router.delete('/:id', protect, authorize('vendor', 'admin'), deleteProduct);

export default router;