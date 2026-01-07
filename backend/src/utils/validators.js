import { APP_MESSAGES } from './messages.js';

export const validateRegistration = (data) => {
  const errors = {};

  // Name validation
  if (!data.name || data.name.trim() === '') {
    errors.name = APP_MESSAGES.NAME_REQUIRED;
  }

  // Email validation
  if (!data.email || data.email.trim() === '') {
    errors.email = APP_MESSAGES.EMAIL_REQUIRED;
  } else if (!/\S+@\S+\.\S+/.test(data.email)) {
    errors.email = APP_MESSAGES.EMAIL_INVALID;
  }

  // Password validation
  if (!data.password || data.password.trim() === '') {
    errors.password = APP_MESSAGES.PASSWORD_REQUIRED;
  } else if (data.password.length < 6) {
    errors.password = APP_MESSAGES.PASSWORD_MIN;
  }

  // REMOVE confirmPassword validation from backend
  // Frontend should handle confirmPassword validation
  // if (data.password !== data.confirmPassword) {
  //   errors.confirmPassword = 'Passwords do not match';
  // }

  // Role validation - Only allow customer if provided
  if (data.role && data.role !== 'customer') {
    errors.role = 'Only customer registration is allowed initially';
  }

  return {
    isValid: Object.keys(errors).length === 0,
    errors,
  };
};

export const validateLogin = (data) => {
  const errors = {};

  if (!data.email || data.email.trim() === '') {
    errors.email = APP_MESSAGES.EMAIL_REQUIRED;
  }

  if (!data.password || data.password.trim() === '') {
    errors.password = APP_MESSAGES.PASSWORD_REQUIRED;
  }

  return {
    isValid: Object.keys(errors).length === 0,
    errors,
  };
};

export const validateVendorRequest = (data) => {
  const errors = {};

  if (!data.businessName || data.businessName.trim() === '') {
    errors.businessName = 'Business name is required';
  }

  if (!data.businessEmail || data.businessEmail.trim() === '') {
    errors.businessEmail = 'Business email is required';
  } else if (!/\S+@\S+\.\S+/.test(data.businessEmail)) {
    errors.businessEmail = 'Please enter a valid business email';
  }

  if (!data.businessPhone || data.businessPhone.trim() === '') {
    errors.businessPhone = 'Business phone is required';
  }

  return {
    isValid: Object.keys(errors).length === 0,
    errors,
  };
};