import crypto from 'crypto';
import User from '../models/User.js';
import emailService from '../services/emailService.js';
import { APP_MESSAGES } from '../utils/messages.js';

// @desc    Send verification email
// @route   POST /api/auth/send-verification
// @access  Private
export const sendVerificationEmail = async (req, res) => {
  try {
    const user = await User.findById(req.user.id);
    
    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found',
      });
    }
    
    if (user.emailVerified) {
      return res.status(400).json({
        success: false,
        message: 'Email is already verified',
      });
    }
    
    // Generate verification token
    const verificationToken = user.generateEmailVerificationToken();
    await user.save({ validateBeforeSave: false });
    
    // Send verification email
    const emailResult = await emailService.sendVerificationEmail(user, verificationToken);
    
    res.json({
      success: true,
      message: 'Verification email sent successfully',
      emailSent: emailResult.success,
    });
    
  } catch (error) {
    console.error('Send verification email error:', error);
    res.status(500).json({
      success: false,
      message: APP_MESSAGES.SERVER_ERROR,
    });
  }
};

// @desc    Verify email with token
// @route   GET /api/auth/verify-email/:token
// @access  Public
export const verifyEmail = async (req, res) => {
  try {
    const { token } = req.params;
    
    // Hash the token
    const hashedToken = crypto
      .createHash('sha256')
      .update(token)
      .digest('hex');
    
    // Find user with this token and not expired
    const user = await User.findOne({
      emailVerificationToken: hashedToken,
      emailVerificationExpires: { $gt: Date.now() },
    });
    
    if (!user) {
      return res.status(400).json({
        success: false,
        message: 'Invalid or expired verification token',
      });
    }
    
    // Mark email as verified and clear token
    user.emailVerified = true;
    user.emailVerificationToken = undefined;
    user.emailVerificationExpires = undefined;
    await user.save();
    
    // Send verification success email
    emailService.sendVerificationSuccessEmail(user).then(result => {
      console.log('Verification success email result:', result);
    }).catch(error => {
      console.error('Failed to send verification success email:', error);
    });
    
    res.json({
      success: true,
      message: 'Email verified successfully',
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        emailVerified: user.emailVerified,
      },
    });
    
  } catch (error) {
    console.error('Verify email error:', error);
    res.status(500).json({
      success: false,
      message: APP_MESSAGES.SERVER_ERROR,
    });
  }
};

// @desc    Check email verification status
// @route   GET /api/auth/check-verification
// @access  Private
export const checkVerificationStatus = async (req, res) => {
  try {
    const user = await User.findById(req.user.id);
    
    res.json({
      success: true,
      emailVerified: user.emailVerified,
      message: user.emailVerified 
        ? 'Email is verified' 
        : 'Email not verified. Please check your inbox.',
    });
    
  } catch (error) {
    console.error('Check verification error:', error);
    res.status(500).json({
      success: false,
      message: APP_MESSAGES.SERVER_ERROR,
    });
  }
};