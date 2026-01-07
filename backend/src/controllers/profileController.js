import User from '../models/User.js';
import { APP_MESSAGES } from '../utils/messages.js';

// @desc    Get user profile
// @route   GET /api/profile
// @access  Private
export const getProfile = async (req, res) => {
  try {
    const user = await User.findById(req.user.id).select('-password');
    
    res.json({
      success: true,
      profile: {
        basicInfo: {
          name: user.name,
          email: user.email,
          phone: user.phone,
          avatar: user.avatar,
          role: user.role,
          emailVerified: user.emailVerified,
        },
        address: user.address,
        profile: user.profile || {},
        vendorRequest: user.vendorRequest,
        vendorProfile: user.vendorProfile,
        createdAt: user.createdAt,
        lastLogin: user.lastLogin,
      },
    });
    
  } catch (error) {
    console.error('Get profile error:', error);
    res.status(500).json({
      success: false,
      message: APP_MESSAGES.SERVER_ERROR,
    });
  }
};

// @desc    Update user profile
// @route   PUT /api/profile
// @access  Private
export const updateProfile = async (req, res) => {
  try {
    const { name, phone, address, profile } = req.body;
    
    const user = await User.findById(req.user.id);
    
    // Update basic info
    if (name) user.name = name;
    if (phone) user.phone = phone;
    if (address) user.address = address;
    
    // Update profile settings
    if (profile) {
      user.profile = {
        ...user.profile,
        ...profile,
        notificationSettings: {
          ...(user.profile?.notificationSettings || {}),
          ...(profile.notificationSettings || {}),
        },
        socialLinks: {
          ...(user.profile?.socialLinks || {}),
          ...(profile.socialLinks || {}),
        },
      };
    }
    
    await user.save();
    
    res.json({
      success: true,
      message: 'Profile updated successfully',
      profile: {
        basicInfo: {
          name: user.name,
          email: user.email,
          phone: user.phone,
          avatar: user.avatar,
          role: user.role,
          emailVerified: user.emailVerified,
        },
        address: user.address,
        profile: user.profile,
      },
    });
    
  } catch (error) {
    console.error('Update profile error:', error);
    res.status(500).json({
      success: false,
      message: APP_MESSAGES.SERVER_ERROR,
    });
  }
};

// @desc    Update avatar
// @route   PUT /api/profile/avatar
// @access  Private
export const updateAvatar = async (req, res) => {
  try {
    const { avatarUrl } = req.body;
    
    if (!avatarUrl) {
      return res.status(400).json({
        success: false,
        message: 'Please provide avatar URL',
      });
    }
    
    const user = await User.findById(req.user.id);
    user.avatar = avatarUrl;
    await user.save();
    
    res.json({
      success: true,
      message: 'Avatar updated successfully',
      avatar: user.avatar,
    });
    
  } catch (error) {
    console.error('Update avatar error:', error);
    res.status(500).json({
      success: false,
      message: APP_MESSAGES.SERVER_ERROR,
    });
  }
};

// @desc    Get account settings
// @route   GET /api/profile/settings
// @access  Private
export const getAccountSettings = async (req, res) => {
  try {
    const user = await User.findById(req.user.id).select('-password');
    
    const settings = {
      email: user.email,
      emailVerified: user.emailVerified,
      notificationSettings: user.profile?.notificationSettings || {
        emailNotifications: true,
        orderUpdates: true,
        promotionalEmails: true,
      },
      lastPasswordChange: user.lastPasswordChange,
      createdAt: user.createdAt,
      lastLogin: user.lastLogin,
      loginAttempts: user.loginAttempts,
    };
    
    res.json({
      success: true,
      settings,
    });
    
  } catch (error) {
    console.error('Get account settings error:', error);
    res.status(500).json({
      success: false,
      message: APP_MESSAGES.SERVER_ERROR,
    });
  }
};

// @desc    Update notification settings
// @route   PUT /api/profile/notification-settings
// @access  Private
export const updateNotificationSettings = async (req, res) => {
  try {
    const { notificationSettings } = req.body;
    
    if (!notificationSettings) {
      return res.status(400).json({
        success: false,
        message: 'Please provide notification settings',
      });
    }
    
    const user = await User.findById(req.user.id);
    
    user.profile = {
      ...user.profile,
      notificationSettings: {
        ...(user.profile?.notificationSettings || {}),
        ...notificationSettings,
      },
    };
    
    await user.save();
    
    res.json({
      success: true,
      message: 'Notification settings updated successfully',
      notificationSettings: user.profile.notificationSettings,
    });
    
  } catch (error) {
    console.error('Update notification settings error:', error);
    res.status(500).json({
      success: false,
      message: APP_MESSAGES.SERVER_ERROR,
    });
  }
};