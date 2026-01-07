import express from 'express';
import { 
  forgotPassword, 
  resetPassword, 
  changePassword,
  validateResetToken 
} from '../controllers/passwordResetController.js';
import { protect } from '../middleware/authMiddleware.js';

const router = express.Router();

// Public routes
router.post('/forgot-password', forgotPassword);
router.put('/reset-password/:token', resetPassword);
router.get('/validate-reset-token/:token', validateResetToken);

// Protected routes
router.put('/change-password', protect, changePassword);

export default router;