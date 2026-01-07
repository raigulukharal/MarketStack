export const APP_MESSAGES = {
  // Auth Messages
  REGISTER_SUCCESS: 'Registration successful! Welcome to MarketStack.',
  LOGIN_SUCCESS: 'Login successful!',
  LOGOUT_SUCCESS: 'Logged out successfully.',
  INVALID_CREDENTIALS: 'Invalid email or password.',
  EMAIL_EXISTS: 'Email already registered.',
  USER_NOT_FOUND: 'User not found.',
  UNAUTHORIZED: 'Unauthorized access.',
  FORBIDDEN: 'Access forbidden for this role.',
  
  // Validation Messages
  NAME_REQUIRED: 'Name is required.',
  EMAIL_REQUIRED: 'Email is required.',
  EMAIL_INVALID: 'Please enter a valid email.',
  PASSWORD_REQUIRED: 'Password is required.',
  PASSWORD_MIN: 'Password must be at least 6 characters.',
  ROLE_INVALID: 'Invalid role selected.',
  
  // Server Messages
  SERVER_ERROR: 'Internal server error. Please try again.',
  DATABASE_ERROR: 'Database connection error.',
  
  // Email Messages
  WELCOME_SUBJECT: '🎉 Welcome to MarketStack - Your Multi-Vendor eCommerce Journey Begins!',
};

export const WEBSITE_FEATURES = {
  CUSTOMER: [
    '🛍️ **Browse & Shop**: Explore thousands of products from multiple verified vendors',
    '⭐ **Reviews & Ratings**: Make informed decisions with genuine customer feedback',
    '🛒 **Smart Cart**: Save items, compare prices, and checkout securely',
    '📦 **Real-time Tracking**: Track your orders from dispatch to delivery',
    '💳 **Multiple Payment Options**: Pay via Credit Card, UPI, Net Banking, or COD',
    '🔒 **100% Secure**: Bank-level security for all transactions',
    '📱 **Mobile-First Design**: Seamless shopping experience on any device',
    '🚚 **Fast Delivery**: Same-day & next-day delivery options available',
    '🔄 **Easy Returns**: 7-day return policy on most products',
    '💬 **24/7 Support**: Chat, email, or phone support always available',
    '🎁 **Exclusive Deals**: Member-only discounts and early access to sales',
    '📈 **Price Alerts**: Get notified when prices drop on saved items',
    '❤️ **Wishlist**: Save products for later and share with friends',
    '📊 **Order History**: Keep track of all your past purchases'
  ],
  
  VENDOR: [
    '🏪 **Your Online Storefront**: Customizable store with your branding',
    '📊 **Vendor Dashboard**: Real-time analytics on sales, visitors, and performance',
    '🔄 **Product Management**: Bulk upload, inventory tracking, and SKU management',
    '💰 **Secure Payments**: Direct bank settlements with transparent fee structure',
    '📈 **Sales Reports**: Detailed insights on bestsellers, revenue, and trends',
    '⭐ **Review Management**: Respond to customer reviews and build reputation',
    '📦 **Order Management**: Process orders, print labels, and update status',
    '🚚 **Shipping Integration**: Multiple courier partners with discounted rates',
    '📱 **Mobile Vendor App**: Manage your store on-the-go (coming soon)',
    '🖼️ **Media Library**: Cloud storage for product images with CDN',
    '🏷️ **Promotion Tools**: Create discounts, coupons, and flash sales',
    '📧 **Customer Notifications**: Automated emails for orders and shipping',
    '📞 **Vendor Support**: Dedicated account manager for premium vendors',
    '🌍 **Multi-Language**: Reach customers in their preferred language'
  ],
  
  ADMIN: [
    '👥 **User Management**: Manage customers, vendors, and staff accounts',
    '🏪 **Vendor Verification**: Approve, suspend, or remove vendor accounts',
    '📊 **Platform Analytics**: Monitor overall performance and growth metrics',
    '⚙️ **System Configuration**: Configure payment gateways, shipping, taxes',
    '🔧 **Category Management**: Create and manage product categories',
    '📈 **Sales Dashboard**: View platform-wide sales and revenue reports',
    '🛡️ **Security Center**: Monitor security, handle disputes, and fraud prevention',
    '📢 **Marketing Tools**: Send broadcast emails and push notifications',
    '💰 **Commission Management**: Set and collect vendor commission rates',
    '📋 **Order Oversight**: View and manage all platform orders',
    '⭐ **Review Moderation**: Moderate product reviews and ratings',
    '📱 **App Management**: Control mobile app settings and updates',
    '🌐 **Multi-Currency**: Set up and manage multiple currency options',
    '🔔 **Alert System**: Get notified about critical platform events'
  ]
};

export const EMAIL_TEMPLATES = {
  WELCOME_EMAIL: (name, role, features) => `
    <!DOCTYPE html>
    <html>
    <head>
      <meta charset="UTF-8">
      <meta name="viewport" content="width=device-width, initial-scale=1.0">
      <title>Welcome to MarketStack</title>
      <style>
        * {
          margin: 0;
          padding: 0;
          box-sizing: border-box;
        }
        
        body {
          font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Oxygen, Ubuntu, sans-serif;
          line-height: 1.6;
          color: #333;
          background-color: #f9fafb;
        }
        
        .container {
          max-width: 600px;
          margin: 0 auto;
          background: white;
          border-radius: 12px;
          overflow: hidden;
          box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.1), 0 2px 4px -1px rgba(0, 0, 0, 0.06);
        }
        
        .header {
          background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
          color: white;
          padding: 40px 30px;
          text-align: center;
        }
        
        .logo {
          font-size: 32px;
          font-weight: bold;
          margin-bottom: 10px;
        }
        
        .logo span {
          color: #fbbf24;
        }
        
        .welcome-text {
          font-size: 24px;
          font-weight: 600;
          margin: 20px 0;
        }
        
        .content {
          padding: 40px 30px;
        }
        
        .greeting {
          font-size: 18px;
          margin-bottom: 20px;
          color: #4b5563;
        }
        
        .role-badge {
          display: inline-block;
          background: #dbeafe;
          color: #1e40af;
          padding: 6px 16px;
          border-radius: 20px;
          font-weight: 600;
          margin: 10px 0;
          font-size: 14px;
        }
        
        .features-section {
          background: #f8fafc;
          border-radius: 10px;
          padding: 25px;
          margin: 30px 0;
          border: 1px solid #e2e8f0;
        }
        
        .features-title {
          font-size: 20px;
          font-weight: 600;
          color: #1e293b;
          margin-bottom: 20px;
          display: flex;
          align-items: center;
          gap: 10px;
        }
        
        .features-title:before {
          content: "✨";
          font-size: 24px;
        }
        
        .feature-list {
          list-style: none;
        }
        
        .feature-item {
          padding: 12px 0;
          border-bottom: 1px solid #e2e8f0;
          display: flex;
          align-items: flex-start;
          gap: 12px;
        }
        
        .feature-item:last-child {
          border-bottom: none;
        }
        
        .feature-icon {
          color: #10b981;
          font-size: 18px;
          flex-shrink: 0;
          margin-top: 2px;
        }
        
        .feature-text {
          color: #4b5563;
          font-size: 15px;
        }
        
        .cta-button {
          display: block;
          width: 100%;
          background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
          color: white;
          text-align: center;
          padding: 16px;
          text-decoration: none;
          border-radius: 8px;
          font-weight: 600;
          font-size: 16px;
          margin: 30px 0;
          transition: transform 0.2s, box-shadow 0.2s;
        }
        
        .cta-button:hover {
          transform: translateY(-2px);
          box-shadow: 0 10px 15px -3px rgba(0, 0, 0, 0.1);
        }
        
        .next-steps {
          background: #fef3c7;
          border-left: 4px solid #f59e0b;
          padding: 20px;
          border-radius: 0 8px 8px 0;
          margin: 30px 0;
        }
        
        .next-steps-title {
          font-weight: 600;
          color: #92400e;
          margin-bottom: 10px;
          font-size: 16px;
        }
        
        .next-steps-list {
          color: #92400e;
          padding-left: 20px;
          font-size: 14px;
        }
        
        .footer {
          text-align: center;
          padding: 25px;
          background: #f8fafc;
          color: #6b7280;
          font-size: 14px;
          border-top: 1px solid #e5e7eb;
        }
        
        .social-links {
          display: flex;
          justify-content: center;
          gap: 20px;
          margin: 20px 0;
        }
        
        .social-link {
          color: #6b7280;
          text-decoration: none;
          font-size: 14px;
        }
        
        .social-link:hover {
          color: #667eea;
        }
        
        @media (max-width: 600px) {
          .header {
            padding: 30px 20px;
          }
          
          .content {
            padding: 30px 20px;
          }
          
          .features-section {
            padding: 20px;
          }
        }
      </style>
    </head>
    <body>
      <div class="container">
        <div class="header">
          <div class="logo">Market<span>Stack</span></div>
          <div class="welcome-text">Welcome Aboard, ${name}!</div>
          <p>Your multi-vendor eCommerce journey starts now</p>
        </div>
        
        <div class="content">
          <div class="greeting">
            Hello <strong>${name}</strong>,
            <br><br>
            Thank you for choosing MarketStack! We're thrilled to have you as part of our growing community.
          </div>
          
          <div class="role-badge">
            ${role.charAt(0).toUpperCase() + role.slice(1)} Account
          </div>
          
          <div class="features-section">
            <div class="features-title">
              Here's What You Can Do with Your ${role} Account:
            </div>
            
            <ul class="feature-list">
              ${features.map(feature => `
                <li class="feature-item">
                  <span class="feature-icon">✓</span>
                  <span class="feature-text">${feature}</span>
                </li>
              `).join('')}
            </ul>
          </div>
          
          ${role === 'vendor' ? `
            <div class="next-steps">
              <div class="next-steps-title">🚀 Quick Start for Vendors:</div>
              <ol class="next-steps-list">
                <li>Complete your store profile</li>
                <li>Add your first 5 products</li>
                <li>Set up payment methods</li>
                <li>Configure shipping options</li>
                <li>Launch your store!</li>
              </ol>
            </div>
          ` : ''}
          
          <a href="${process.env.FRONTEND_URL || 'http://localhost:3000'}/dashboard" class="cta-button">
            🚀 Launch Your Dashboard
          </a>
          
          <div style="text-align: center; color: #6b7280; font-size: 14px; margin-top: 20px;">
            Need help? Email us at 
            <a href="mailto:support@marketstack.com" style="color: #667eea; text-decoration: none;">
              support@marketstack.com
            </a>
            <br>
            or call us at +1 (555) 123-4567
          </div>
        </div>
        
        <div class="footer">
          <div class="social-links">
            <a href="#" class="social-link">Website</a>
            <a href="#" class="social-link">Twitter</a>
            <a href="#" class="social-link">Facebook</a>
            <a href="#" class="social-link">Instagram</a>
            <a href="#" class="social-link">LinkedIn</a>
          </div>
          
          <p>© ${new Date().getFullYear()} MarketStack. All rights reserved.</p>
          <p>123 Commerce Street, New York, NY 10001</p>
          <p style="margin-top: 10px; font-size: 12px;">
            This is an automated email. Please do not reply to this message.
            <br>
            You're receiving this email because you signed up for MarketStack.
          </p>
        </div>
      </div>
    </body>
    </html>
  `
};