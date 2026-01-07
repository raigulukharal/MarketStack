export const API_ENDPOINTS = {
  AUTH: {
    REGISTER: '/auth/register',
    LOGIN: '/auth/login',
    LOGOUT: '/auth/logout',
    ME: '/auth/me',
    REQUEST_VENDOR: '/auth/request-vendor',
    FORGOT_PASSWORD: '/auth/forgot-password',
    RESET_PASSWORD: '/auth/reset-password/:token',
    VALIDATE_RESET_TOKEN: '/auth/validate-reset-token/:token',
    CHANGE_PASSWORD: '/auth/change-password',
    
    SEND_VERIFICATION: '/auth/send-verification',
    VERIFY_EMAIL: '/auth/verify-email/:token',
    CHECK_VERIFICATION: '/auth/check-verification',
  },
  
  PROFILE: {
    BASE: '/profile',
    SETTINGS: '/profile/settings',
    NOTIFICATION_SETTINGS: '/profile/notification-settings',
    AVATAR: '/profile/avatar',
  },
  
  ADMIN: {
    VENDOR_REQUESTS: '/admin/vendor-requests',
    APPROVE_VENDOR: '/admin/vendor-requests/:userId/approve',
    REJECT_VENDOR: '/admin/vendor-requests/:userId/reject',
    USERS: '/admin/users',
  },
  
  // Phase 2 & 3 - Product Management
  PRODUCTS: {
    BASE: '/products',
    SINGLE: '/products/:id',
    VENDOR_PRODUCTS: '/products/vendor/mine',
    TOGGLE_PUBLISH: '/products/:id/toggle-publish',
    IMAGES: {
      DELETE: '/products/:productId/images/:imageId',
      ORDER: '/products/:productId/images/order',
    },
  },
  
  CATEGORIES: {
    BASE: '/categories',
    SINGLE: '/categories/:id',
    TREE: '/categories/tree',
    VENDOR_CATEGORIES: '/vendor/categories',
    PRODUCTS: '/categories/:id/products', // NEW
  },
  
  // Phase 3 - Cart Management
  CART: {
    BASE: '/cart',
    ADD: '/cart/add',
    CLEAR: '/cart/clear',
    ITEM: '/cart/:itemId', // For update/delete
  },
  
  VENDOR: {
    DASHBOARD_STATS: '/vendor/dashboard/stats',
    CATEGORIES: '/vendor/categories',
  },
  
  UPLOAD: {
    IMAGE: '/upload/image',
  },
  
   ORDERS: {
    BASE: '/orders',
    VENDOR: '/orders/vendor/mine',
    STATS: '/orders/stats',
  },
  
  // Phase 4 - Payment Management
  PAYMENTS: {
    CREATE: '/payments/create',
    VERIFY: '/payments/verify',
    METHODS: '/payments/methods',
    ORDER_DETAILS: '/payments/order/:orderId',
    REFUND: '/payments/:orderId/refund',
    STATS: '/payments/stats',
    USER_STATS: '/payments/stats/:userId',
  }
};