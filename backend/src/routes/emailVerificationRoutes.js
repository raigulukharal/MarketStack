import express from 'express';
import { 
  sendVerificationEmail, 
  verifyEmail, 
  checkVerificationStatus 
} from '../controllers/emailVerificationController.js';
import { protect } from '../middleware/authMiddleware.js';

const router = express.Router();

// Public routes
router.get('/verify-email/:token', verifyEmail);

// Protected routes
router.post('/send-verification', protect, sendVerificationEmail);
router.get('/check-verification', protect, checkVerificationStatus);

export default router;