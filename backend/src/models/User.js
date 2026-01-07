import mongoose from 'mongoose';
import crypto from 'crypto'; // Add this import

const userSchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, 'Name is required'],
    trim: true,
  },
  email: {
    type: String,
    required: [true, 'Email is required'],
    unique: true,
    lowercase: true,
    trim: true,
  },
  password: {
    type: String,
    required: [true, 'Password is required'],
    minlength: [6, 'Password must be at least 6 characters'],
  },
  role: {
    type: String,
    enum: ['admin', 'vendor', 'customer'],
    default: 'customer',
  },
  phone: {
    type: String,
    trim: true,
  },
  avatar: {
    type: String,
    default: 'https://res.cloudinary.com/demo/image/upload/v1633456789/avatar_default.png',
  },
  vendorProfile: {
    businessName: String,
    businessType: String,
    businessAddress: String,
    businessPhone: String,
    businessEmail: String,
    taxId: String,
    description: String,
    isVerified: {
      type: Boolean,
      default: false,
    },
    documents: [{
      type: { type: String },
      url: String,
      uploadedAt: Date,
    }],
  },
  address: {
    street: String,
    city: String,
    state: String,
    country: String,
    zipCode: String,
  },
  isActive: {
    type: Boolean,
    default: true,
  },
  emailVerified: {
    type: Boolean,
    default: false,
  },
  emailVerificationToken: String,
  emailVerificationExpires: Date,
  
  // Password Reset
  resetPasswordToken: String,
  resetPasswordExpires: Date,
  
  lastLogin: {
    type: Date,
  },
  // Vendor request status
  vendorRequest: {
    status: {
      type: String,
      enum: ['pending', 'approved', 'rejected', 'none'],
      default: 'none',
    },
    submittedAt: Date,
    requestedAt: Date,
    reviewedAt: Date,
    reviewedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
    },
    rejectionReason: String,
  },
  
  // Profile fields
  profile: {
    bio: String,
    website: String,
    socialLinks: {
      facebook: String,
      twitter: String,
      instagram: String,
      linkedin: String,
    },
    notificationSettings: {
      emailNotifications: { type: Boolean, default: true },
      orderUpdates: { type: Boolean, default: true },
      promotionalEmails: { type: Boolean, default: true },
    }
  },
  
  // Account security
  lastPasswordChange: Date,
  loginAttempts: { type: Number, default: 0 },
  lockUntil: Date,
  
}, {
  timestamps: true,
});

// Compare password method
userSchema.methods.comparePassword = async function(candidatePassword) {
  try {
    const bcrypt = await import('bcryptjs');
    return await bcrypt.compare(candidatePassword, this.password);
  } catch (error) {
    console.error('Password comparison error:', error);
    throw new Error('Password comparison failed');
  }
};

// Generate email verification token
userSchema.methods.generateEmailVerificationToken = function() {
  // Use crypto directly (already imported)
  const verificationToken = crypto.randomBytes(20).toString('hex');
  
  this.emailVerificationToken = crypto
    .createHash('sha256')
    .update(verificationToken)
    .digest('hex');
  
  this.emailVerificationExpires = Date.now() + 24 * 60 * 60 * 1000; // 24 hours
  
  return verificationToken;
};

// Generate password reset token
userSchema.methods.generatePasswordResetToken = function() {
  // Use crypto directly (already imported)
  const resetToken = crypto.randomBytes(20).toString('hex');
  
  this.resetPasswordToken = crypto
    .createHash('sha256')
    .update(resetToken)
    .digest('hex');
  
  this.resetPasswordExpires = Date.now() + 1 * 60 * 60 * 1000; // 1 hour
  
  return resetToken;
};

// Remove password from JSON response
userSchema.methods.toJSON = function() {
  const user = this.toObject();
  delete user.password;
  delete user.emailVerificationToken;
  delete user.resetPasswordToken;
  delete user.resetPasswordExpires;
  delete user.loginAttempts;
  delete user.lockUntil;
  return user;
};

const User = mongoose.model('User', userSchema);
export default User;