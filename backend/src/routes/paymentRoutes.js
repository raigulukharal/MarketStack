import express from 'express';
import {
  createStripePaymentIntent,
  confirmStripePayment,
  handleStripeWebhook,
  getPaymentIntentStatus,
  createStripeRefund,
  getTestCards
} from '../controllers/paymentController.js';
import { protect, authorize } from '../middleware/authMiddleware.js';

const router = express.Router();

// Stripe webhook (must be before body parser middleware)
router.post('/stripe/webhook', express.raw({ type: 'application/json' }), handleStripeWebhook);

// Protected routes
router.use(protect);

// Stripe payment routes
router.post('/stripe/create-payment-intent', createStripePaymentIntent);
router.post('/stripe/confirm', confirmStripePayment);
router.get('/stripe/payment-intent/:id', getPaymentIntentStatus);
router.post('/stripe/refund', authorize('admin', 'vendor'), createStripeRefund);

// Test cards (development only)
router.get('/stripe/test-cards', getTestCards);

export default router;