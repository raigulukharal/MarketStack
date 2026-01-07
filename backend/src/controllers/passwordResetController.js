import crypto from 'crypto';
import bcrypt from 'bcryptjs';
import User from '../models/User.js';
import emailService from '../services/emailService.js';
import { APP_MESSAGES } from '../utils/messages.js';

// @desc    Forgot password - request reset
// @route   POST /api/auth/forgot-password
// @access  Public
export const forgotPassword = async (req, res) => {
  try {
    const { email } = req.body;
    
    if (!email) {
      return res.status(400).json({
        success: false,
        message: 'Please provide an email address',
      });
    }
    
    const user = await User.findOne({ email });
    
    // Always return success even if user doesn't exist (security measure)
    if (!user) {
      return res.json({
        success: true,
        message: 'If an account exists with this email, you will receive a password reset link',
      });
    }
    
    // Generate reset token
    const resetToken = user.generatePasswordResetToken();
    await user.save({ validateBeforeSave: false });
    
    // Send reset email
    const emailResult = await emailService.sendPasswordResetEmail(user, resetToken);
    
    res.json({
      success: true,
      message: 'Password reset email sent successfully',
      emailSent: emailResult.success,
    });
    
  } catch (error) {
    console.error('Forgot password error:', error);
    res.status(500).json({
      success: false,
      message: APP_MESSAGES.SERVER_ERROR,
    });
  }
};

// @desc    Reset password with token
// @route   PUT /api/auth/reset-password/:token
// @access  Public
export const resetPassword = async (req, res) => {
  try {
    const { token } = req.params;
    const { password } = req.body;
    
    if (!password || password.length < 6) {
      return res.status(400).json({
        success: false,
        message: 'Password must be at least 6 characters',
      });
    }
    
    // Hash the token
    const hashedToken = crypto
      .createHash('sha256')
      .update(token)
      .digest('hex');
    
    // Find user with this token and not expired
    const user = await User.findOne({
      resetPasswordToken: hashedToken,
      resetPasswordExpires: { $gt: Date.now() },
    });
    
    if (!user) {
      return res.status(400).json({
        success: false,
        message: 'Invalid or expired password reset token',
      });
    }
    
    // Hash new password
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);
    
    // Update password and clear reset token
    user.password = hashedPassword;
    user.resetPasswordToken = undefined;
    user.resetPasswordExpires = undefined;
    user.lastPasswordChange = Date.now();
    await user.save();
    
    // Send password change notification
    emailService.sendPasswordChangeEmail(user).then(result => {
      console.log('Password change email result:', result);
    }).catch(error => {
      console.error('Failed to send password change email:', error);
    });
    
    res.json({
      success: true,
      message: 'Password reset successful. You can now login with your new password.',
    });
    
  } catch (error) {
    console.error('Reset password error:', error);
    res.status(500).json({
      success: false,
      message: APP_MESSAGES.SERVER_ERROR,
    });
  }
};

// @desc    Change password (logged in user)
// @route   PUT /api/auth/change-password
// @access  Private
export const changePassword = async (req, res) => {
  try {
    const { currentPassword, newPassword } = req.body;
    
    if (!currentPassword || !newPassword) {
      return res.status(400).json({
        success: false,
        message: 'Please provide current and new password',
      });
    }
    
    if (newPassword.length < 6) {
      return res.status(400).json({
        success: false,
        message: 'New password must be at least 6 characters',
      });
    }
    
    const user = await User.findById(req.user.id);
    
    // Check current password
    const isPasswordMatch = await bcrypt.compare(currentPassword, user.password);
    if (!isPasswordMatch) {
      return res.status(401).json({
        success: false,
        message: 'Current password is incorrect',
      });
    }
    
    // Check if new password is same as old
    const isSamePassword = await bcrypt.compare(newPassword, user.password);
    if (isSamePassword) {
      return res.status(400).json({
        success: false,
        message: 'New password cannot be same as current password',
      });
    }
    
    // Hash new password
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(newPassword, salt);
    
    // Update password
    user.password = hashedPassword;
    user.lastPasswordChange = Date.now();
    await user.save();
    
    // Send password change notification
    emailService.sendPasswordChangeEmail(user).then(result => {
      console.log('Password change email result:', result);
    }).catch(error => {
      console.error('Failed to send password change email:', error);
    });
    
    res.json({
      success: true,
      message: 'Password changed successfully',
    });
    
  } catch (error) {
    console.error('Change password error:', error);
    res.status(500).json({
      success: false,
      message: APP_MESSAGES.SERVER_ERROR,
    });
  }
};

// @desc    Validate reset token
// @route   GET /api/auth/validate-reset-token/:token
// @access  Public
export const validateResetToken = async (req, res) => {
  try {
    const { token } = req.params;
    
    const hashedToken = crypto
      .createHash('sha256')
      .update(token)
      .digest('hex');
    
    const user = await User.findOne({
      resetPasswordToken: hashedToken,
      resetPasswordExpires: { $gt: Date.now() },
    });
    
    if (!user) {
      return res.status(400).json({
        success: false,
        valid: false,
        message: 'Invalid or expired token',
      });
    }
    
    res.json({
      success: true,
      valid: true,
      message: 'Token is valid',
      email: user.email,
    });
    
  } catch (error) {
    console.error('Validate token error:', error);
    res.status(500).json({
      success: false,
      message: APP_MESSAGES.SERVER_ERROR,
    });
  }
};