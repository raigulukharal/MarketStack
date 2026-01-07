import express from 'express';
import { 
  getProfile, 
  updateProfile, 
  updateAvatar,
  getAccountSettings,
  updateNotificationSettings
} from '../controllers/profileController.js';
import { protect } from '../middleware/authMiddleware.js';

const router = express.Router();

// All routes require authentication
router.use(protect);

// Profile routes
router.get('/', getProfile);
router.put('/', updateProfile);
router.put('/avatar', updateAvatar);

// Settings routes
router.get('/settings', getAccountSettings);
router.put('/notification-settings', updateNotificationSettings);

export default router;