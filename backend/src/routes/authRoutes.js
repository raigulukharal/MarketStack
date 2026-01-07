import express from 'express';
import { 
  register, 
  login, 
  getMe, 
  logout, 
  requestVendorRole 
} from '../controllers/authController.js';
import { protect } from '../middleware/authMiddleware.js';

const router = express.Router();

// Public routes
router.post('/register', register);
router.post('/login', login);

// Protected routes
router.get('/me', protect, getMe);
router.post('/logout', protect, logout);
router.post('/request-vendor', protect, requestVendorRole);

export default router;