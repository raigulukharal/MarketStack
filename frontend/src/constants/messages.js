export const APP_MESSAGES = {
  // Auth
  WELCOME: 'Welcome to MarketStack!',
  REGISTER_SUCCESS: 'Registration successful as customer! Check your email for welcome message.',
  LOGIN_SUCCESS: 'Login successful! Redirecting...',
  LOGOUT_SUCCESS: 'Logged out successfully.',
  VENDOR_REQUEST_SUCCESS: 'Vendor request submitted successfully! Admin will review your request.',
  VENDOR_REQUEST_PENDING: 'You have a pending vendor request. Please wait for admin approval.',
  VENDOR_REQUEST_REJECTED: 'Your vendor request was rejected.',
  
  // Errors
  NETWORK_ERROR: 'Network error. Please check your connection.',
  SERVER_ERROR: 'Server error. Please try again later.',
  VALIDATION_ERROR: 'Please fix the errors below.',
  
  // Form Labels
  NAME_LABEL: 'Full Name',
  EMAIL_LABEL: 'Email Address',
  PASSWORD_LABEL: 'Password',
  CONFIRM_PASSWORD_LABEL: 'Confirm Password',
  ROLE_LABEL: 'Account Type',
  PHONE_LABEL: 'Phone Number',
  BUSINESS_NAME_LABEL: 'Business Name',
  BUSINESS_EMAIL_LABEL: 'Business Email',
  BUSINESS_PHONE_LABEL: 'Business Phone',
  BUSINESS_ADDRESS_LABEL: 'Business Address',
  TAX_ID_LABEL: 'Tax ID / GSTIN',
  DESCRIPTION_LABEL: 'Business Description',
  REMEMBER_ME_LABEL: 'Remember me',
};

// Updated: Only customer registration
export const ROLE_OPTIONS = [
  { value: 'customer', label: '👤 Customer - Shop from multiple vendors' },
];

// Vendor request status messages
export const VENDOR_REQUEST_STATUS = {
  PENDING: 'pending',
  APPROVED: 'approved',
  REJECTED: 'rejected',
  NONE: 'none',
};

export const VENDOR_STATUS_MESSAGES = {
  pending: '⏳ Vendor request pending approval',
  approved: '✅ Vendor request approved',
  rejected: '❌ Vendor request rejected',
  none: '🚀 Become a vendor to start selling',
};