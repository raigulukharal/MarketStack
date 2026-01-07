import jwt from 'jsonwebtoken';
import bcrypt from 'bcryptjs';
import User from '../models/User.js';
import emailService from '../services/emailService.js';
import { APP_MESSAGES } from '../utils/messages.js';
import { validateRegistration, validateLogin, validateVendorRequest } from '../utils/validators.js';

// Generate JWT Token
const generateToken = (id) => {
  return jwt.sign({ id }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRE || '30d',
  });
};

// @desc    Register user (only as customer)
// @route   POST /api/auth/register
// @access  Public
export const register = async (req, res) => {
  try {
    console.log('📝 Registration attempt:', {
      email: req.body.email,
      name: req.body.name,
      hasPassword: !!req.body.password
    });

    // Validate input
    const validation = validateRegistration(req.body);
    if (!validation.isValid) {
      console.log('❌ Validation errors:', validation.errors);
      return res.status(400).json({
        success: false,
        errors: validation.errors,
        message: 'Validation failed. Please check your input.'
      });
    }

    const { name, email, password, phone } = req.body;

    // Check if user already exists
    const existingUser = await User.findOne({ email });
    if (existingUser) {
      console.log('❌ Email already exists:', email);
      return res.status(400).json({
        success: false,
        message: 'This email is already registered. Please use a different email or login.',
        field: 'email'
      });
    }

    // Hash password
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);

    // Create user object
    const userData = {
      name,
      email,
      password: hashedPassword,
      role: 'customer',
      phone: phone || '',
      emailVerified: false,
    };

    console.log('📋 Creating user with manually hashed password');

    // Create user
    const user = await User.create(userData);
    console.log('✅ User created successfully:', user.email);

    // Generate email verification token and send email
    const verificationToken = user.generateEmailVerificationToken();
    await user.save({ validateBeforeSave: false });
    
    // Send verification email (async)
    emailService.sendVerificationEmail(user, verificationToken).then(result => {
      console.log('📧 Verification email result:', result);
    }).catch(error => {
      console.error('Failed to send verification email:', error);
    });

    // Send welcome email (async)
    emailService.sendWelcomeEmail(user).then(result => {
      console.log('📧 Welcome email result:', result);
    }).catch(error => {
      console.error('Failed to send welcome email:', error);
    });

    // Generate token
    const token = generateToken(user._id);

    // Clear sensitive data
    const userResponse = user.toJSON();

    res.status(201).json({
      success: true,
      message: 'Registration successful! Please check your email to verify your account.',
      token,
      user: {
        id: userResponse._id,
        name: userResponse.name,
        email: userResponse.email,
        role: userResponse.role,
        phone: userResponse.phone,
        avatar: userResponse.avatar,
        emailVerified: userResponse.emailVerified,
        vendorRequest: userResponse.vendorRequest,
        createdAt: userResponse.createdAt,
      },
    });

  } catch (error) {
    console.error('🔥 Registration error:', error);
    
    // Handle duplicate email error
    if (error.code === 11000 || error.name === 'MongoError') {
      return res.status(400).json({
        success: false,
        message: 'This email is already registered. Please use a different email.',
        field: 'email'
      });
    }
    
    res.status(500).json({
      success: false,
      message: 'Server error during registration. Please try again.',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined,
    });
  }
};


// @desc    Login user
// @route   POST /api/auth/login
// @access  Public
export const login = async (req, res) => {
  try {
    console.log('🔐 Login attempt:', { email: req.body.email });

    // Validate input
    const validation = validateLogin(req.body);
    if (!validation.isValid) {
      console.log('❌ Login validation errors:', validation.errors);
      return res.status(400).json({
        success: false,
        errors: validation.errors,
      });
    }

    const { email, password, rememberMe } = req.body;

    // Check if user exists
    const user = await User.findOne({ email });
    if (!user) {
      console.log('❌ User not found:', email);
      return res.status(401).json({
        success: false,
        message: APP_MESSAGES.INVALID_CREDENTIALS,
      });
    }

    // Check if user is active
    if (!user.isActive) {
      console.log('❌ User inactive:', email);
      return res.status(401).json({
        success: false,
        message: 'Your account has been deactivated. Contact support.',
      });
    }

    // Check password using bcrypt directly
    const isPasswordMatch = await bcrypt.compare(password, user.password);
    if (!isPasswordMatch) {
      console.log('❌ Password mismatch for:', email);
      return res.status(401).json({
        success: false,
        message: APP_MESSAGES.INVALID_CREDENTIALS,
      });
    }

    console.log('✅ Login successful for:', email);

    // Update last login
    user.lastLogin = new Date();
    await user.save();

    // Generate token with longer expiry for remember me
    const tokenExpiry = rememberMe ? '90d' : process.env.JWT_EXPIRE || '30d';
    const token = jwt.sign({ id: user._id }, process.env.JWT_SECRET, {
      expiresIn: tokenExpiry,
    });

    res.json({
      success: true,
      message: APP_MESSAGES.LOGIN_SUCCESS,
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        phone: user.phone,
        avatar: user.avatar,
        vendorProfile: user.vendorProfile,
        vendorRequest: user.vendorRequest,
      },
    });

  } catch (error) {
    console.error('🔥 Login error:', error);
    res.status(500).json({
      success: false,
      message: APP_MESSAGES.SERVER_ERROR,
    });
  }
};
// @desc    Request vendor role
// @route   POST /api/auth/request-vendor
// @access  Private (Customer only)
export const requestVendorRole = async (req, res) => {
  try {
    console.log('📋 === VENDOR REQUEST START ===');
    console.log('👤 User ID:', req.user.id);
    console.log('📦 Full Request Body:', req.body);
    console.log('🏷️ Business Type received:', req.body.businessType);
    console.log('📅 Submission time:', new Date().toISOString());

    const user = await User.findById(req.user.id);
    
    if (!user) {
      console.error('❌ User not found');
      return res.status(404).json({
        success: false,
        message: 'User not found',
      });
    }

    console.log('✅ User found:', user.email);
    console.log('👥 Current role:', user.role);

    // Check if user is customer
    if (user.role !== 'customer') {
      console.error('❌ Only customers can request vendor role');
      return res.status(400).json({
        success: false,
        message: 'Only customers can request vendor role',
      });
    }

    // Check if already requested
    if (user.vendorRequest?.status === 'pending') {
      console.error('❌ Already has pending request');
      return res.status(400).json({
        success: false,
        message: 'Vendor request is already pending',
      });
    }

    // Check if already vendor
    if (user.role === 'vendor') {
      console.error('❌ Already a vendor');
      return res.status(400).json({
        success: false,
        message: 'You are already a vendor',
      });
    }

    console.log('🔍 Validating request data...');
    // Validate vendor request data
    const validation = validateVendorRequest(req.body);
    if (!validation.isValid) {
      console.error('❌ Validation failed:', validation.errors);
      return res.status(400).json({
        success: false,
        errors: validation.errors,
      });
    }

    console.log('✅ Validation passed');

    // ✅ EXTRACT ALL FIELDS INCLUDING businessType
    const { 
      businessName, 
      businessEmail, 
      businessPhone, 
      businessAddress, 
      businessType, // ✅ THIS IS CRITICAL
      taxId, 
      description 
    } = req.body;

    console.log('📝 Extracted data:', {
      businessName,
      businessType, // ✅ SHOULD BE "Mobile Phones & Accessories"
      businessEmail,
      businessPhone,
      hasAddress: !!businessAddress,
      hasDescription: !!description
    });

    // ✅ CREATE VENDOR PROFILE WITH businessType
    user.vendorProfile = {
      businessName: businessName?.trim() || '',
      businessType: businessType?.trim() || 'Other', // ✅ STORE BUSINESS TYPE
      businessEmail: businessEmail?.trim() || '',
      businessPhone: businessPhone?.trim() || '',
      businessAddress: businessAddress?.trim() || '',
      taxId: taxId?.trim() || '',
      description: description?.trim() || '',
      isVerified: false,
    };

    // ✅ CREATE VENDOR REQUEST WITH submittedAt
    user.vendorRequest = {
      status: 'pending',
      submittedAt: new Date(), // ✅ USE submittedAt NOT requestedAt
      reviewedAt: null,
      reviewedBy: null,
      rejectionReason: null,
    };

    console.log('💾 Saving user data...');
    await user.save();

    console.log('✅ User saved successfully');
    console.log('📊 Saved vendorProfile:', user.vendorProfile);
    console.log('📊 Saved vendorRequest:', user.vendorRequest);
    console.log('📋 === VENDOR REQUEST END ===');

    // ✅ RETURN COMPLETE DATA
    res.json({
      success: true,
      message: 'Vendor request submitted successfully. Admin will review your request.',
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        vendorProfile: {
          businessName: user.vendorProfile.businessName,
          businessType: user.vendorProfile.businessType, // ✅ RETURN BUSINESS TYPE
          businessEmail: user.vendorProfile.businessEmail,
          businessPhone: user.vendorProfile.businessPhone,
          businessAddress: user.vendorProfile.businessAddress,
          taxId: user.vendorProfile.taxId,
          description: user.vendorProfile.description,
        },
        vendorRequest: {
          status: user.vendorRequest.status,
          submittedAt: user.vendorRequest.submittedAt, // ✅ RETURN SUBMITTED DATE
          reviewedAt: user.vendorRequest.reviewedAt,
        },
      },
    });

  } catch (error) {
    console.error('🔥 Vendor request error:', error);
    res.status(500).json({
      success: false,
      message: APP_MESSAGES.SERVER_ERROR,
    });
  }
};


// @desc    Get current user
// @route   GET /api/auth/me
// @access  Private
export const getMe = async (req, res) => {
  try {
    const user = await User.findById(req.user.id).select('-password');
    
    res.json({
      success: true,
      user,
    });
  } catch (error) {
    console.error('Get me error:', error);
    res.status(500).json({
      success: false,
      message: APP_MESSAGES.SERVER_ERROR,
    });
  }
};

// @desc    Logout user
// @route   POST /api/auth/logout
// @access  Private
export const logout = (req, res) => {
  res.json({
    success: true,
    message: APP_MESSAGES.LOGOUT_SUCCESS,
  });
};