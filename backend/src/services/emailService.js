import nodemailer from 'nodemailer';
import { APP_MESSAGES, WEBSITE_FEATURES, EMAIL_TEMPLATES } from '../utils/messages.js';

class EmailService {
  constructor() {
    this.transporter = nodemailer.createTransport({
      host: process.env.EMAIL_HOST || 'smtp.gmail.com',
      port: parseInt(process.env.EMAIL_PORT) || 587,
      secure: process.env.EMAIL_SECURE === 'true',
      auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASS,
      },
      tls: {
        rejectUnauthorized: false
      }
    });
    
    this.testConnection();
  }

  async testConnection() {
    try {
      await this.transporter.verify();
      console.log('✅ Email server connection verified');
    } catch (error) {
      console.warn('⚠️ Email server connection failed:', error.message);
      console.log('📝 Email will be logged to console instead');
    }
  }

  async sendWelcomeEmail(user) {
    try {
      const features = WEBSITE_FEATURES[user.role.toUpperCase()] || WEBSITE_FEATURES.CUSTOMER;
      
      const htmlContent = EMAIL_TEMPLATES.WELCOME_EMAIL(
        user.name,
        user.role,
        features
      );

      const mailOptions = {
        from: `"MarketStack" <${process.env.EMAIL_FROM || process.env.EMAIL_USER || 'noreply@marketstack.com'}>`,
        to: user.email,
        subject: APP_MESSAGES.WELCOME_SUBJECT,
        html: htmlContent,
        text: this.generateTextVersion(user.name, user.role, features),
      };

      return await this.sendEmail(mailOptions, user.email, 'welcome');
      
    } catch (error) {
      console.error('❌ Welcome email error:', error.message);
      return { success: false, error: error.message };
    }
  }

  async sendVerificationEmail(user, verificationToken) {
    try {
      const verificationUrl = `${process.env.FRONTEND_URL || 'http://localhost:3000'}/verify-email/${verificationToken}`;
      
      const htmlContent = `
        <!DOCTYPE html>
        <html>
        <head>
          <style>
            body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
            .container { max-width: 600px; margin: 0 auto; padding: 20px; }
            .header { background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); color: white; padding: 30px; text-align: center; border-radius: 10px 10px 0 0; }
            .content { background: #f9f9f9; padding: 30px; }
            .button { background: #667eea; color: white; padding: 12px 30px; text-decoration: none; border-radius: 5px; display: inline-block; margin: 20px 0; }
            .footer { text-align: center; padding: 20px; color: #666; font-size: 12px; }
          </style>
        </head>
        <body>
          <div class="container">
            <div class="header">
              <h1>📧 Verify Your Email</h1>
              <p>MarketStack Account Verification</p>
            </div>
            
            <div class="content">
              <h2>Hello ${user.name},</h2>
              <p>Thank you for registering with MarketStack! Please verify your email address to complete your registration.</p>
              
              <p>Click the button below to verify your email:</p>
              
              <a href="${verificationUrl}" class="button">
                Verify Email Address
              </a>
              
              <p>Or copy and paste this link in your browser:</p>
              <p style="background: #f0f0f0; padding: 10px; border-radius: 5px; word-break: break-all;">
                ${verificationUrl}
              </p>
              
              <p>This verification link will expire in 24 hours.</p>
              
              <p>If you didn't create an account with MarketStack, please ignore this email.</p>
            </div>
            
            <div class="footer">
              <p>© ${new Date().getFullYear()} MarketStack. All rights reserved.</p>
            </div>
          </div>
        </body>
        </html>
      `;

      const mailOptions = {
        from: `"MarketStack" <${process.env.EMAIL_FROM || process.env.EMAIL_USER || 'noreply@marketstack.com'}>`,
        to: user.email,
        subject: '✅ Verify Your MarketStack Email Address',
        html: htmlContent,
        text: `Hello ${user.name},\n\nPlease verify your email by clicking: ${verificationUrl}\n\nThis link expires in 24 hours.`,
      };

      return await this.sendEmail(mailOptions, user.email, 'verification');
      
    } catch (error) {
      console.error('❌ Verification email error:', error.message);
      return { success: false, error: error.message };
    }
  }

  async sendPasswordResetEmail(user, resetToken) {
    try {
      const resetUrl = `${process.env.FRONTEND_URL || 'http://localhost:3000'}/reset-password/${resetToken}`;
      
      const htmlContent = `
        <!DOCTYPE html>
        <html>
        <head>
          <style>
            body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
            .container { max-width: 600px; margin: 0 auto; padding: 20px; }
            .header { background: linear-gradient(135deg, #dc2626 0%, #ef4444 100%); color: white; padding: 30px; text-align: center; border-radius: 10px 10px 0 0; }
            .content { background: #f9f9f9; padding: 30px; }
            .button { background: #dc2626; color: white; padding: 12px 30px; text-decoration: none; border-radius: 5px; display: inline-block; margin: 20px 0; }
            .footer { text-align: center; padding: 20px; color: #666; font-size: 12px; }
            .warning { background: #fef3c7; border-left: 4px solid #f59e0b; padding: 15px; margin: 20px 0; }
          </style>
        </head>
        <body>
          <div class="container">
            <div class="header">
              <h1>🔒 Reset Your Password</h1>
              <p>MarketStack Password Reset Request</p>
            </div>
            
            <div class="content">
              <h2>Hello ${user.name},</h2>
              <p>We received a request to reset your MarketStack account password.</p>
              
              <p>Click the button below to reset your password:</p>
              
              <a href="${resetUrl}" class="button">
                Reset Password
              </a>
              
              <p>Or copy and paste this link in your browser:</p>
              <p style="background: #f0f0f0; padding: 10px; border-radius: 5px; word-break: break-all;">
                ${resetUrl}
              </p>
              
              <div class="warning">
                <p><strong>⚠️ Important:</strong></p>
                <p>• This link will expire in 1 hour</p>
                <p>• If you didn't request a password reset, please ignore this email</p>
                <p>• Your password will not change until you click the link above</p>
              </div>
              
              <p>For security reasons, we recommend choosing a strong password that you haven't used before.</p>
            </div>
            
            <div class="footer">
              <p>© ${new Date().getFullYear()} MarketStack. All rights reserved.</p>
              <p>This is an automated email. Please do not reply.</p>
            </div>
          </div>
        </body>
        </html>
      `;

      const mailOptions = {
        from: `"MarketStack Security" <${process.env.EMAIL_FROM || process.env.EMAIL_USER || 'security@marketstack.com'}>`,
        to: user.email,
        subject: '🔐 Reset Your MarketStack Password',
        html: htmlContent,
        text: `Hello ${user.name},\n\nReset your password by clicking: ${resetUrl}\n\nThis link expires in 1 hour.\n\nIf you didn't request this, please ignore.`,
      };

      return await this.sendEmail(mailOptions, user.email, 'password-reset');
      
    } catch (error) {
      console.error('❌ Password reset email error:', error.message);
      return { success: false, error: error.message };
    }
  }

  async sendVerificationSuccessEmail(user) {
    try {
      const htmlContent = `
        <!DOCTYPE html>
        <html>
        <head>
          <style>
            body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
            .container { max-width: 600px; margin: 0 auto; padding: 20px; }
            .header { background: linear-gradient(135deg, #10b981 0%, #059669 100%); color: white; padding: 30px; text-align: center; border-radius: 10px 10px 0 0; }
            .content { background: #f9f9f9; padding: 30px; }
            .footer { text-align: center; padding: 20px; color: #666; font-size: 12px; }
          </style>
        </head>
        <body>
          <div class="container">
            <div class="header">
              <h1>✅ Email Verified Successfully!</h1>
              <p>Your MarketStack Account is Now Active</p>
            </div>
            
            <div class="content">
              <h2>Congratulations ${user.name}!</h2>
              <p>Your email address has been successfully verified.</p>
              
              <p style="background: #d1fae5; padding: 15px; border-radius: 8px; border-left: 4px solid #10b981;">
                <strong>🎉 Your account is now fully activated!</strong><br>
                You can access all features of MarketStack.
              </p>
              
              <p><strong>What's next?</strong></p>
              <ul>
                <li>Complete your profile</li>
                <li>Browse products from multiple vendors</li>
                <li>Start shopping or request vendor status</li>
                <li>Set up your notification preferences</li>
              </ul>
              
              <p>Thank you for joining MarketStack!</p>
            </div>
            
            <div class="footer">
              <p>© ${new Date().getFullYear()} MarketStack. All rights reserved.</p>
            </div>
          </div>
        </body>
        </html>
      `;

      const mailOptions = {
        from: `"MarketStack" <${process.env.EMAIL_FROM || process.env.EMAIL_USER || 'noreply@marketstack.com'}>`,
        to: user.email,
        subject: '🎉 Email Verified Successfully!',
        html: htmlContent,
        text: `Hello ${user.name},\n\nYour email has been verified successfully!\n\nYour MarketStack account is now fully activated.\n\nThank you for joining us!`,
      };

      return await this.sendEmail(mailOptions, user.email, 'verification-success');
      
    } catch (error) {
      console.error('❌ Verification success email error:', error.message);
      return { success: false, error: error.message };
    }
  }

  async sendPasswordChangeEmail(user) {
    try {
      const htmlContent = `
        <!DOCTYPE html>
        <html>
        <head>
          <style>
            body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
            .container { max-width: 600px; margin: 0 auto; padding: 20px; }
            .header { background: linear-gradient(135deg, #3b82f6 0%, #1d4ed8 100%); color: white; padding: 30px; text-align: center; border-radius: 10px 10px 0 0; }
            .content { background: #f9f9f9; padding: 30px; }
            .warning { background: #fef3c7; border-left: 4px solid #f59e0b; padding: 15px; margin: 20px 0; }
            .footer { text-align: center; padding: 20px; color: #666; font-size: 12px; }
          </style>
        </head>
        <body>
          <div class="container">
            <div class="header">
              <h1>🔐 Password Changed</h1>
              <p>MarketStack Security Notification</p>
            </div>
            
            <div class="content">
              <h2>Hello ${user.name},</h2>
              <p>Your MarketStack account password was recently changed.</p>
              
              <div class="warning">
                <p><strong>📅 Change Details:</strong></p>
                <p>• Time: ${new Date().toLocaleString()}</p>
                <p>• Account: ${user.email}</p>
              </div>
              
              <p><strong>If you made this change:</strong></p>
              <p>You can safely ignore this email. Your new password is now active.</p>
              
              <p><strong>If you didn't make this change:</strong></p>
              <ul>
                <li>Immediately reset your password using the "Forgot Password" option</li>
                <li>Check your account for any suspicious activity</li>
                <li>Contact our support team if you need assistance</li>
              </ul>
              
              <p>For security, we recommend:</p>
              <ul>
                <li>Using a unique password for MarketStack</li>
                <li>Enabling two-factor authentication (coming soon)</li>
                <li>Regularly updating your password</li>
              </ul>
            </div>
            
            <div class="footer">
              <p>© ${new Date().getFullYear()} MarketStack. All rights reserved.</p>
              <p>This is an automated security notification. Please do not reply.</p>
            </div>
          </div>
        </body>
        </html>
      `;

      const mailOptions = {
        from: `"MarketStack Security" <${process.env.EMAIL_FROM || process.env.EMAIL_USER || 'security@marketstack.com'}>`,
        to: user.email,
        subject: '🔐 Your MarketStack Password Was Changed',
        html: htmlContent,
        text: `Hello ${user.name},\n\nYour password was changed on ${new Date().toLocaleString()}.\n\nIf you didn't make this change, please reset your password immediately.\n\nThank you,\nMarketStack Security Team`,
      };

      return await this.sendEmail(mailOptions, user.email, 'password-change');
      
    } catch (error) {
      console.error('❌ Password change email error:', error.message);
      return { success: false, error: error.message };
    }
  }

  // ========== PHASE 4: ORDER & CHECKOUT EMAILS ==========

  async sendOrderConfirmationEmail(user, order, invoiceUrl) {
    try {
      const frontendUrl = process.env.FRONTEND_URL || 'http://localhost:3000';
      const orderUrl = `${frontendUrl}/orders/${order._id}`;
      
      const htmlContent = `
        <!DOCTYPE html>
        <html>
        <head>
          <style>
            body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
            .container { max-width: 600px; margin: 0 auto; padding: 20px; }
            .header { background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); color: white; padding: 30px; text-align: center; border-radius: 10px 10px 0 0; }
            .content { background: #f9f9f9; padding: 30px; }
            .order-details { background: white; border: 1px solid #e0e0e0; border-radius: 8px; padding: 20px; margin: 20px 0; }
            .order-item { display: flex; justify-content: space-between; padding: 10px 0; border-bottom: 1px solid #eee; }
            .button { background: #667eea; color: white; padding: 12px 30px; text-decoration: none; border-radius: 5px; display: inline-block; margin: 10px; }
            .button.secondary { background: #10b981; }
            .footer { text-align: center; padding: 20px; color: #666; font-size: 12px; }
            .status-badge { display: inline-block; padding: 4px 12px; background: #dbeafe; color: #1e40af; border-radius: 20px; font-size: 14px; margin-left: 10px; }
          </style>
        </head>
        <body>
          <div class="container">
            <div class="header">
              <h1>🎉 Order Confirmed!</h1>
              <p>Thank you for your purchase</p>
              <p><strong>Order #: ${order.orderNumber}</strong></p>
            </div>
            
            <div class="content">
              <h2>Hello ${user.name},</h2>
              <p>Your order has been confirmed and is being processed.</p>
              <p><strong>Status:</strong> <span class="status-badge">${order.status}</span></p>
              
              <div class="order-details">
                <h3 style="margin-top: 0;">Order Summary</h3>
                ${order.items.map(item => `
                  <div class="order-item">
                    <div style="flex: 1;">
                      <strong>${item.name}</strong><br>
                      <small>Qty: ${item.quantity} × $${item.price.toFixed(2)}</small>
                    </div>
                    <div style="font-weight: bold;">$${(item.price * item.quantity).toFixed(2)}</div>
                  </div>
                `).join('')}
                
                <div style="margin-top: 20px; padding-top: 20px; border-top: 2px solid #667eea;">
                  <div class="order-item">
                    <div>Subtotal</div>
                    <div>$${order.subtotal.toFixed(2)}</div>
                  </div>
                  <div class="order-item">
                    <div>Shipping</div>
                    <div>$${order.shippingFee.toFixed(2)}</div>
                  </div>
                  <div class="order-item">
                    <div>Tax</div>
                    <div>$${order.taxAmount.toFixed(2)}</div>
                  </div>
                  <div class="order-item" style="font-weight: bold; font-size: 1.2em; border-top: 2px solid #667eea; padding-top: 15px; margin-top: 15px;">
                    <div>Total Amount</div>
                    <div>$${order.totalAmount.toFixed(2)}</div>
                  </div>
                </div>
              </div>
              
              <div style="margin: 25px 0; padding: 20px; background: #f0f9ff; border-radius: 8px;">
                <h4 style="margin-top: 0;">Shipping Address</h4>
                <p style="margin: 5px 0;">
                  <strong>${order.shippingAddress.fullName}</strong><br>
                  ${order.shippingAddress.addressLine1}<br>
                  ${order.shippingAddress.addressLine2 ? order.shippingAddress.addressLine2 + '<br>' : ''}
                  ${order.shippingAddress.city}, ${order.shippingAddress.state} ${order.shippingAddress.postalCode}<br>
                  ${order.shippingAddress.country}<br>
                  📞 ${order.shippingAddress.phone}
                </p>
              </div>
              
              <div style="text-align: center; margin: 30px 0;">
                <a href="${orderUrl}" class="button">View Order Details</a>
                ${invoiceUrl ? `<a href="${invoiceUrl}" class="button secondary">Download Invoice</a>` : ''}
              </div>
              
              <p style="text-align: center; color: #666; font-size: 14px;">
                You can track your order status from your account dashboard.<br>
                Estimated delivery: ${order.estimatedDelivery ? new Date(order.estimatedDelivery).toLocaleDateString() : '3-5 business days'}
              </p>
            </div>
            
            <div class="footer">
              <p>© ${new Date().getFullYear()} MarketStack. All rights reserved.</p>
              <p>This is an automated email. Please do not reply.</p>
            </div>
          </div>
        </body>
        </html>
      `;

      const mailOptions = {
        from: `"MarketStack Orders" <${process.env.EMAIL_FROM || process.env.EMAIL_USER || 'orders@marketstack.com'}>`,
        to: user.email,
        subject: `✅ Order Confirmed: ${order.orderNumber}`,
        html: htmlContent,
        text: `Order ${order.orderNumber} confirmed. Total: $${order.totalAmount.toFixed(2)}. View order: ${orderUrl}${invoiceUrl ? ` Download invoice: ${invoiceUrl}` : ''}`
      };

      return await this.sendEmail(mailOptions, user.email, 'order-confirmation');
      
    } catch (error) {
      console.error('❌ Order confirmation email error:', error);
      return { success: false, error: error.message };
    }
  }

  async sendVendorOrderNotification(vendor, order) {
    try {
      const frontendUrl = process.env.FRONTEND_URL || 'http://localhost:3000';
      const vendorOrderUrl = `${frontendUrl}/vendor/orders/${order._id}`;
      
      // Filter items for this specific vendor
      const vendorItems = order.items.filter(item => 
        item.vendor && item.vendor.toString() === vendor._id.toString()
      );
      
      if (vendorItems.length === 0) {
        console.log(`No items found for vendor ${vendor._id} in order ${order._id}`);
        return { success: true, message: 'No items for this vendor' };
      }
      
      const vendorTotal = vendorItems.reduce((sum, item) => 
        sum + (item.price * item.quantity), 0
      ).toFixed(2);

      const htmlContent = `
        <!DOCTYPE html>
        <html>
        <head>
          <style>
            body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
            .container { max-width: 600px; margin: 0 auto; padding: 20px; }
            .header { background: linear-gradient(135deg, #10b981 0%, #059669 100%); color: white; padding: 30px; text-align: center; border-radius: 10px 10px 0 0; }
            .content { background: #f9f9f9; padding: 30px; }
            .button { background: #10b981; color: white; padding: 12px 30px; text-decoration: none; border-radius: 5px; display: inline-block; margin: 20px 0; }
            .footer { text-align: center; padding: 20px; color: #666; font-size: 12px; }
            .alert { background: #fef3c7; border-left: 4px solid #f59e0b; padding: 15px; margin: 20px 0; }
            .item-list { margin: 20px 0; }
            .item { padding: 10px; border-bottom: 1px solid #eee; }
          </style>
        </head>
        <body>
          <div class="container">
            <div class="header">
              <h1>📦 New Order Received!</h1>
              <p>Order #${order.orderNumber}</p>
            </div>
            
            <div class="content">
              <h2>Hello ${vendor.name || vendor.storeName || 'Vendor'},</h2>
              <p>You have received a new order on MarketStack.</p>
              
              <div class="alert">
                <p><strong>🕒 Action Required:</strong> Please process this order within 24 hours.</p>
              </div>
              
              <h3>Customer Information</h3>
              <p>
                <strong>Name:</strong> ${order.customer?.name || 'N/A'}<br>
                <strong>Order Date:</strong> ${new Date(order.createdAt).toLocaleDateString()}<br>
                <strong>Shipping Address:</strong><br>
                ${order.shippingAddress?.fullName || 'N/A'}<br>
                ${order.shippingAddress?.addressLine1 || ''}<br>
                ${order.shippingAddress?.city || ''}, ${order.shippingAddress?.state || ''} ${order.shippingAddress?.postalCode || ''}
              </p>
              
              <h3>Your Items in this Order</h3>
              <div class="item-list">
                ${vendorItems.map(item => `
                  <div class="item">
                    <strong>${item.name}</strong><br>
                    <small>SKU/ID: ${item.product || 'N/A'}</small><br>
                    <strong>Quantity:</strong> ${item.quantity}<br>
                    <strong>Price:</strong> $${item.price.toFixed(2)} each<br>
                    <strong>Item Total:</strong> $${(item.price * item.quantity).toFixed(2)}
                  </div>
                `).join('')}
              </div>
              
              <div style="background: white; padding: 15px; border-radius: 8px; margin: 20px 0;">
                <h4 style="margin-top: 0;">Order Summary</h4>
                <p><strong>Total Items:</strong> ${vendorItems.length}</p>
                <p><strong>Total Quantity:</strong> ${vendorItems.reduce((sum, item) => sum + item.quantity, 0)}</p>
                <p><strong>Your Revenue:</strong> <strong style="color: #10b981; font-size: 1.2em;">$${vendorTotal}</strong></p>
              </div>
              
              <div style="text-align: center;">
                <a href="${vendorOrderUrl}" class="button">View & Process Order</a>
                <p style="margin-top: 10px; font-size: 14px; color: #666;">
                  <small>You can update order status, add tracking information, and communicate with the customer.</small>
                </p>
              </div>
              
              <p style="margin-top: 30px; padding-top: 20px; border-top: 1px solid #ddd; font-size: 14px;">
                <strong>Important Notes:</strong><br>
                • Prepare items for shipping within 24 hours<br>
                • Update order status when shipped<br>
                • Add tracking information if available<br>
                • Contact customer if there are any issues
              </p>
            </div>
            
            <div class="footer">
              <p>© ${new Date().getFullYear()} MarketStack. All rights reserved.</p>
              <p>This is an automated notification. Please do not reply.</p>
            </div>
          </div>
        </body>
        </html>
      `;

      const mailOptions = {
        from: `"MarketStack Vendor" <${process.env.EMAIL_FROM || process.env.EMAIL_USER || 'vendor@marketstack.com'}>`,
        to: vendor.email,
        subject: `📦 New Order #${order.orderNumber} - Action Required`,
        html: htmlContent,
        text: `New order ${order.orderNumber} received. Total: $${vendorTotal}. Please process within 24 hours. View order: ${vendorOrderUrl}`
      };

      return await this.sendEmail(mailOptions, vendor.email, 'vendor-order-notification');
      
    } catch (error) {
      console.error('❌ Vendor order notification error:', error);
      return { success: false, error: error.message };
    }
  }

  async sendOrderStatusUpdateEmail(user, order) {
    try {
      const frontendUrl = process.env.FRONTEND_URL || 'http://localhost:3000';
      const orderUrl = `${frontendUrl}/orders/${order._id}`;
      
      const statusMessages = {
        pending: 'Your order is pending confirmation',
        confirmed: 'Your order has been confirmed',
        processing: 'Your order is being processed',
        shipped: 'Your order has been shipped',
        delivered: 'Your order has been delivered',
        cancelled: 'Your order has been cancelled',
        refunded: 'Your order has been refunded'
      };
      
      const statusColors = {
        pending: '#f59e0b',
        confirmed: '#3b82f6',
        processing: '#8b5cf6',
        shipped: '#10b981',
        delivered: '#059669',
        cancelled: '#dc2626',
        refunded: '#6b7280'
      };

      const htmlContent = `
        <!DOCTYPE html>
        <html>
        <head>
          <style>
            body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
            .container { max-width: 600px; margin: 0 auto; padding: 20px; }
            .header { background: linear-gradient(135deg, ${statusColors[order.status] || '#3b82f6'} 0%, ${statusColors[order.status] || '#1d4ed8'} 100%); color: white; padding: 30px; text-align: center; border-radius: 10px 10px 0 0; }
            .content { background: #f9f9f9; padding: 30px; }
            .status-badge { display: inline-block; padding: 8px 16px; background: ${statusColors[order.status] || '#3b82f6'}; color: white; border-radius: 20px; font-size: 16px; font-weight: bold; margin: 10px 0; }
            .button { background: ${statusColors[order.status] || '#3b82f6'}; color: white; padding: 12px 30px; text-decoration: none; border-radius: 5px; display: inline-block; margin: 20px 0; }
            .footer { text-align: center; padding: 20px; color: #666; font-size: 12px; }
            .info-box { background: white; border: 1px solid #e0e0e0; border-radius: 8px; padding: 15px; margin: 15px 0; }
          </style>
        </head>
        <body>
          <div class="container">
            <div class="header">
              <h1>📦 Order Status Updated</h1>
              <p>Order #${order.orderNumber}</p>
            </div>
            
            <div class="content">
              <h2>Hello ${user.name},</h2>
              
              <div style="text-align: center; margin: 20px 0;">
                <div class="status-badge">
                  ${order.status.toUpperCase()}
                </div>
                <h3>${statusMessages[order.status] || 'Order status has been updated'}</h3>
              </div>
              
              <div class="info-box">
                <p><strong>Order Number:</strong> ${order.orderNumber}</p>
                <p><strong>Updated Date:</strong> ${new Date().toLocaleDateString()} ${new Date().toLocaleTimeString()}</p>
                <p><strong>Total Amount:</strong> $${order.totalAmount.toFixed(2)}</p>
                
                ${order.trackingNumber ? `
                  <p><strong>Tracking Number:</strong> ${order.trackingNumber}</p>
                ` : ''}
                
                ${order.carrier ? `
                  <p><strong>Carrier:</strong> ${order.carrier}</p>
                ` : ''}
                
                ${order.estimatedDelivery ? `
                  <p><strong>Estimated Delivery:</strong> ${new Date(order.estimatedDelivery).toLocaleDateString()}</p>
                ` : ''}
              </div>
              
              ${order.status === 'shipped' && order.trackingNumber ? `
                <div style="background: #d1fae5; padding: 15px; border-radius: 8px; margin: 20px 0;">
                  <h4 style="margin-top: 0;">📦 Package Shipped!</h4>
                  <p>Your order is on its way. You can track your package using the tracking number above.</p>
                </div>
              ` : ''}
              
              ${order.status === 'delivered' ? `
                <div style="background: #dcfce7; padding: 15px; border-radius: 8px; margin: 20px 0; text-align: center;">
                  <h3 style="margin-top: 0;">🎉 Delivery Confirmed!</h3>
                  <p>Your order has been successfully delivered. We hope you enjoy your purchase!</p>
                  <p><small>Delivered on: ${order.deliveredAt ? new Date(order.deliveredAt).toLocaleDateString() : 'N/A'}</small></p>
                </div>
              ` : ''}
              
              <div style="text-align: center;">
                <a href="${orderUrl}" class="button">View Order Details</a>
              </div>
              
              ${order.status === 'delivered' ? `
                <p style="text-align: center; margin-top: 20px; color: #666;">
                  Please consider leaving a review for your purchased items.
                </p>
              ` : ''}
            </div>
            
            <div class="footer">
              <p>© ${new Date().getFullYear()} MarketStack. All rights reserved.</p>
              <p>This is an automated status update. Please do not reply.</p>
            </div>
          </div>
        </body>
        </html>
      `;

      const mailOptions = {
        from: `"MarketStack Orders" <${process.env.EMAIL_FROM || process.env.EMAIL_USER || 'orders@marketstack.com'}>`,
        to: user.email,
        subject: `📦 Order ${order.orderNumber} Status: ${order.status.toUpperCase()}`,
        html: htmlContent,
        text: `Order ${order.orderNumber} status updated to ${order.status}.${order.trackingNumber ? ` Tracking: ${order.trackingNumber}` : ''} View order: ${orderUrl}`
      };

      return await this.sendEmail(mailOptions, user.email, 'order-status-update');
      
    } catch (error) {
      console.error('❌ Order status update email error:', error);
      return { success: false, error: error.message };
    }
  }

  async sendPaymentConfirmationEmail(user, order) {
    try {
      const frontendUrl = process.env.FRONTEND_URL || 'http://localhost:3000';
      const orderUrl = `${frontendUrl}/orders/${order._id}`;
      
      const htmlContent = `
        <!DOCTYPE html>
        <html>
        <head>
          <style>
            body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
            .container { max-width: 600px; margin: 0 auto; padding: 20px; }
            .header { background: linear-gradient(135deg, #10b981 0%, #059669 100%); color: white; padding: 30px; text-align: center; border-radius: 10px 10px 0 0; }
            .content { background: #f9f9f9; padding: 30px; }
            .button { background: #10b981; color: white; padding: 12px 30px; text-decoration: none; border-radius: 5px; display: inline-block; margin: 20px 0; }
            .footer { text-align: center; padding: 20px; color: #666; font-size: 12px; }
            .receipt { background: white; border: 1px solid #e0e0e0; border-radius: 8px; padding: 20px; margin: 20px 0; }
            .receipt-item { display: flex; justify-content: space-between; padding: 8px 0; border-bottom: 1px solid #eee; }
          </style>
        </head>
        <body>
          <div class="container">
            <div class="header">
              <h1>✅ Payment Confirmed</h1>
              <p>Order #${order.orderNumber}</p>
            </div>
            
            <div class="content">
              <h2>Hello ${user.name},</h2>
              
              <div style="text-align: center; margin: 20px 0; padding: 20px; background: #d1fae5; border-radius: 8px;">
                <h3 style="margin-top: 0; color: #065f46;">Payment Successful!</h3>
                <p style="font-size: 1.2em; color: #065f46;">
                  <strong>$${order.totalAmount.toFixed(2)}</strong> has been received.
                </p>
                <p>Your order is now being processed.</p>
              </div>
              
              <div class="receipt">
                <h4 style="margin-top: 0;">Payment Receipt</h4>
                
                <div class="receipt-item">
                  <div>Order Number</div>
                  <div>${order.orderNumber}</div>
                </div>
                
                <div class="receipt-item">
                  <div>Payment Date</div>
                  <div>${new Date().toLocaleDateString()}</div>
                </div>
                
                <div class="receipt-item">
                  <div>Payment Method</div>
                  <div>${order.payment.method?.toUpperCase() || 'N/A'}</div>
                </div>
                
                ${order.payment.transactionId ? `
                  <div class="receipt-item">
                    <div>Transaction ID</div>
                    <div><small>${order.payment.transactionId}</small></div>
                  </div>
                ` : ''}
                
                <div class="receipt-item">
                  <div>Amount Paid</div>
                  <div style="font-weight: bold; font-size: 1.1em;">$${order.totalAmount.toFixed(2)}</div>
                </div>
                
                <div style="margin-top: 20px; padding-top: 20px; border-top: 2px solid #10b981;">
                  <div class="receipt-item">
                    <div>Payment Status</div>
                    <div style="color: #10b981; font-weight: bold;">${order.payment.status?.toUpperCase() || 'COMPLETED'}</div>
                  </div>
                </div>
              </div>
              
              <div style="text-align: center;">
                <a href="${orderUrl}" class="button">View Order Details</a>
              </div>
              
              <p style="text-align: center; color: #666; margin-top: 20px;">
                A confirmation email with order details has also been sent to your email.<br>
                You'll receive updates as your order progresses.
              </p>
            </div>
            
            <div class="footer">
              <p>© ${new Date().getFullYear()} MarketStack. All rights reserved.</p>
              <p>This is your payment receipt. Please keep it for your records.</p>
            </div>
          </div>
        </body>
        </html>
      `;

      const mailOptions = {
        from: `"MarketStack Payments" <${process.env.EMAIL_FROM || process.env.EMAIL_USER || 'payments@marketstack.com'}>`,
        to: user.email,
        subject: `✅ Payment Confirmed for Order #${order.orderNumber}`,
        html: htmlContent,
        text: `Payment of $${order.totalAmount.toFixed(2)} confirmed for order ${order.orderNumber}. Transaction ID: ${order.payment.transactionId || 'N/A'}. View order: ${orderUrl}`
      };

      return await this.sendEmail(mailOptions, user.email, 'payment-confirmation');
      
    } catch (error) {
      console.error('❌ Payment confirmation email error:', error);
      return { success: false, error: error.message };
    }
  }

  async sendOrderCancellationEmail(user, order) {
    try {
      const frontendUrl = process.env.FRONTEND_URL || 'http://localhost:3000';
      
      const htmlContent = `
        <!DOCTYPE html>
        <html>
        <head>
          <style>
            body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
            .container { max-width: 600px; margin: 0 auto; padding: 20px; }
            .header { background: linear-gradient(135deg, #dc2626 0%, #991b1b 100%); color: white; padding: 30px; text-align: center; border-radius: 10px 10px 0 0; }
            .content { background: #f9f9f9; padding: 30px; }
            .footer { text-align: center; padding: 20px; color: #666; font-size: 12px; }
            .info-box { background: white; border: 1px solid #e0e0e0; border-radius: 8px; padding: 20px; margin: 20px 0; }
            .refund-notice { background: #fef3c7; border-left: 4px solid #f59e0b; padding: 15px; margin: 20px 0; }
          </style>
        </head>
        <body>
          <div class="container">
            <div class="header">
              <h1>❌ Order Cancelled</h1>
              <p>Order #${order.orderNumber}</p>
            </div>
            
            <div class="content">
              <h2>Hello ${user.name},</h2>
              
              <div style="text-align: center; margin: 20px 0; padding: 20px; background: #fee2e2; border-radius: 8px;">
                <h3 style="margin-top: 0; color: #991b1b;">Order Cancelled</h3>
                <p>Your order has been cancelled as requested.</p>
              </div>
              
              <div class="info-box">
                <h4 style="margin-top: 0;">Cancellation Details</h4>
                <p><strong>Order Number:</strong> ${order.orderNumber}</p>
                <p><strong>Cancellation Date:</strong> ${new Date(order.cancelledAt || new Date()).toLocaleDateString()}</p>
                <p><strong>Order Total:</strong> $${order.totalAmount.toFixed(2)}</p>
                <p><strong>Cancelled By:</strong> ${order.cancelledBy || 'Customer'}</p>
              </div>
              
              ${order.payment.status === 'refunded' || order.payment.status === 'pending' ? `
                <div class="refund-notice">
                  <h4 style="margin-top: 0;">💰 Refund Information</h4>
                  <p><strong>Refund Status:</strong> ${order.payment.status === 'refunded' ? 'Refunded' : 'Refund Pending'}</p>
                  <p><strong>Refund Amount:</strong> $${order.totalAmount.toFixed(2)}</p>
                  ${order.payment.status === 'refunded' ? `
                    <p>The refund has been processed to your original payment method.</p>
                    <p><small>It may take 3-5 business days for the refund to appear in your account.</small></p>
                  ` : `
                    <p>Your refund is being processed and will be completed within 5-7 business days.</p>
                  `}
                </div>
              ` : ''}
              
              <div style="margin-top: 30px; padding-top: 20px; border-top: 1px solid #ddd;">
                <p><strong>What happens next?</strong></p>
                <ul>
                  <li>Any reserved stock has been released back to inventory</li>
                  <li>${order.payment.status === 'refunded' ? 'Refund has been processed' : 'Refund will be processed shortly'}</li>
                  <li>You'll receive a confirmation once the refund is complete</li>
                </ul>
              </div>
              
              <p style="text-align: center; color: #666; margin-top: 30px;">
                We're sorry to see you go. We hope to serve you better in the future.
              </p>
            </div>
            
            <div class="footer">
              <p>© ${new Date().getFullYear()} MarketStack. All rights reserved.</p>
              <p>If you didn't request this cancellation, please contact our support team immediately.</p>
            </div>
          </div>
        </body>
        </html>
      `;

      const mailOptions = {
        from: `"MarketStack Orders" <${process.env.EMAIL_FROM || process.env.EMAIL_USER || 'orders@marketstack.com'}>`,
        to: user.email,
        subject: `❌ Order #${order.orderNumber} Cancelled`,
        html: htmlContent,
        text: `Order ${order.orderNumber} has been cancelled.${order.payment.status === 'refunded' ? ` Refund of $${order.totalAmount.toFixed(2)} has been processed.` : ''}`
      };

      return await this.sendEmail(mailOptions, user.email, 'order-cancellation');
      
    } catch (error) {
      console.error('❌ Order cancellation email error:', error);
      return { success: false, error: error.message };
    }
  }

  async sendAbandonedCartReminder(user, cart) {
    try {
      const frontendUrl = process.env.FRONTEND_URL || 'http://localhost:3000';
      const cartUrl = `${frontendUrl}/cart`;
      
      const htmlContent = `
        <!DOCTYPE html>
        <html>
        <head>
          <style>
            body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
            .container { max-width: 600px; margin: 0 auto; padding: 20px; }
            .header { background: linear-gradient(135deg, #f59e0b 0%, #d97706 100%); color: white; padding: 30px; text-align: center; border-radius: 10px 10px 0 0; }
            .content { background: #f9f9f9; padding: 30px; }
            .button { background: #f59e0b; color: white; padding: 12px 30px; text-decoration: none; border-radius: 5px; display: inline-block; margin: 20px 0; }
            .footer { text-align: center; padding: 20px; color: #666; font-size: 12px; }
            .cart-item { display: flex; justify-content: space-between; padding: 10px 0; border-bottom: 1px solid #eee; }
            .special-offer { background: #fef3c7; border: 2px dashed #f59e0b; padding: 15px; border-radius: 8px; margin: 20px 0; text-align: center; }
          </style>
        </head>
        <body>
          <div class="container">
            <div class="header">
              <h1>🛒 Don't Forget Your Cart!</h1>
              <p>Items are waiting for you</p>
            </div>
            
            <div class="content">
              <h2>Hello ${user.name},</h2>
              
              <p>We noticed you left some items in your shopping cart on MarketStack.</p>
              
              <div class="special-offer">
                <h3 style="margin-top: 0; color: #d97706;">⏰ Limited Time Offer!</h3>
                <p>Complete your purchase within 24 hours and get <strong>FREE Shipping</strong> on your order!</p>
                <p style="font-size: 0.9em; margin-top: 10px;">Use code: <strong>CART24</strong> at checkout</p>
              </div>
              
              <h3>Your Cart Items</h3>
              ${cart.items && cart.items.length > 0 ? `
                ${cart.items.slice(0, 5).map(item => `
                  <div class="cart-item">
                    <div>${item.product?.name || 'Item'}</div>
                    <div>$${item.priceAtAddition?.toFixed(2) || '0.00'} × ${item.quantity || 1}</div>
                  </div>
                `).join('')}
                ${cart.items.length > 5 ? `<p style="text-align: center; color: #666;">...and ${cart.items.length - 5} more items</p>` : ''}
                
                <div style="margin-top: 20px; padding-top: 20px; border-top: 2px solid #f59e0b;">
                  <div class="cart-item" style="font-weight: bold; font-size: 1.2em;">
                    <div>Cart Total</div>
                    <div>$${cart.total?.toFixed(2) || '0.00'}</div>
                  </div>
                </div>
              ` : '<p>Your cart items could not be loaded.</p>'}
              
              <div style="text-align: center; margin: 30px 0;">
                <a href="${cartUrl}" class="button">Complete Your Purchase</a>
                <p style="margin-top: 10px; font-size: 14px; color: #666;">
                  <small>Items in cart may sell out or prices may change.</small>
                </p>
              </div>
              
              <p style="text-align: center;">
                Need help? Have questions?<br>
                Reply to this email or contact our support team.
              </p>
            </div>
            
            <div class="footer">
              <p>© ${new Date().getFullYear()} MarketStack. All rights reserved.</p>
              <p>This is an automated reminder. To unsubscribe from cart reminders, update your notification preferences in your account.</p>
            </div>
          </div>
        </body>
        </html>
      `;

      const mailOptions = {
        from: `"MarketStack Cart Reminder" <${process.env.EMAIL_FROM || process.env.EMAIL_USER || 'reminders@marketstack.com'}>`,
        to: user.email,
        subject: '🛒 Complete Your Purchase - Items Waiting in Cart',
        html: htmlContent,
        text: `You have items in your cart totaling $${cart.total?.toFixed(2) || '0.00'}. Complete your purchase now with FREE shipping using code CART24. ${cartUrl}`
      };

      return await this.sendEmail(mailOptions, user.email, 'abandoned-cart-reminder');
      
    } catch (error) {
      console.error('❌ Abandoned cart reminder email error:', error);
      return { success: false, error: error.message };
    }
  }
  async sendPaymentConfirmationEmail(user, order) {
  try {
    const frontendUrl = process.env.FRONTEND_URL || 'http://localhost:3000';
    const orderUrl = `${frontendUrl}/orders/${order._id}`;
    
    const paymentMethod = order.payment.method || 'N/A';
    const transactionId = order.payment.transactionId || 'N/A';
    const paymentDate = new Date().toLocaleDateString();

    const htmlContent = `
      <!DOCTYPE html>
      <html>
      <head>
        <style>
          body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
          .container { max-width: 600px; margin: 0 auto; padding: 20px; }
          .header { background: linear-gradient(135deg, #10b981 0%, #059669 100%); color: white; padding: 30px; text-align: center; border-radius: 10px 10px 0 0; }
          .content { background: #f9f9f9; padding: 30px; }
          .receipt { background: white; border: 1px solid #e0e0e0; border-radius: 8px; padding: 20px; margin: 20px 0; }
          .receipt-row { display: flex; justify-content: space-between; padding: 10px 0; border-bottom: 1px solid #eee; }
          .success-badge { display: inline-block; padding: 8px 16px; background: #10b981; color: white; border-radius: 20px; font-weight: bold; }
          .button { background: #10b981; color: white; padding: 12px 30px; text-decoration: none; border-radius: 5px; display: inline-block; margin: 20px 0; }
          .footer { text-align: center; padding: 20px; color: #666; font-size: 12px; }
        </style>
      </head>
      <body>
        <div class="container">
          <div class="header">
            <h1>✅ Payment Successful!</h1>
            <p>Order #${order.orderNumber}</p>
          </div>
          
          <div class="content">
            <h2>Hello ${user.name},</h2>
            
            <div style="text-align: center; margin: 20px 0;">
              <div class="success-badge">
                PAYMENT CONFIRMED
              </div>
              <h3 style="color: #059669;">Thank you for your payment!</h3>
            </div>
            
            <div class="receipt">
              <h4 style="margin-top: 0;">Payment Receipt</h4>
              
              <div class="receipt-row">
                <div><strong>Order Number</strong></div>
                <div>${order.orderNumber}</div>
              </div>
              
              <div class="receipt-row">
                <div><strong>Payment Date</strong></div>
                <div>${paymentDate}</div>
              </div>
              
              <div class="receipt-row">
                <div><strong>Payment Method</strong></div>
                <div>${paymentMethod.toUpperCase()}</div>
              </div>
              
              <div class="receipt-row">
                <div><strong>Transaction ID</strong></div>
                <div><small>${transactionId}</small></div>
              </div>
              
              <div class="receipt-row">
                <div><strong>Amount Paid</strong></div>
                <div style="font-size: 1.2em; font-weight: bold; color: #059669;">
                  $${order.totalAmount.toFixed(2)}
                </div>
              </div>
              
              <div style="margin-top: 20px; padding-top: 20px; border-top: 2px solid #10b981;">
                <div class="receipt-row">
                  <div><strong>Payment Status</strong></div>
                  <div style="color: #10b981; font-weight: bold;">COMPLETED</div>
                </div>
              </div>
            </div>
            
            <p style="text-align: center;">
              Your order is now being processed. You'll receive another email with order details and tracking information.
            </p>
            
            <div style="text-align: center;">
              <a href="${orderUrl}" class="button">View Order Details</a>
            </div>
            
            <p style="text-align: center; color: #666; font-size: 14px;">
              This email serves as your payment receipt. Please keep it for your records.
            </p>
          </div>
          
          <div class="footer">
            <p>© ${new Date().getFullYear()} MarketStack. All rights reserved.</p>
            <p>This is an automated payment confirmation. Please do not reply.</p>
          </div>
        </div>
      </body>
      </html>
    `;

    const mailOptions = {
      from: `"MarketStack Payments" <${process.env.EMAIL_FROM || 'payments@marketstack.com'}>`,
      to: user.email,
      subject: `✅ Payment Confirmed - Order #${order.orderNumber}`,
      html: htmlContent,
      text: `Payment of $${order.totalAmount.toFixed(2)} confirmed for order ${order.orderNumber}. Transaction ID: ${transactionId}. Thank you for your purchase!`
    };

    return await this.sendEmail(mailOptions, user.email, 'payment-confirmation');
    
  } catch (error) {
    console.error('❌ Payment confirmation email error:', error);
    return { success: false, error: error.message };
  }
}

async sendPaymentFailedEmail(user, order, errorMessage) {
  try {
    const frontendUrl = process.env.FRONTEND_URL || 'http://localhost:3000';
    const retryUrl = `${frontendUrl}/checkout/${order._id}`;
    
    const htmlContent = `
      <!DOCTYPE html>
      <html>
      <head>
        <style>
          body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
          .container { max-width: 600px; margin: 0 auto; padding: 20px; }
          .header { background: linear-gradient(135deg, #dc2626 0%, #991b1b 100%); color: white; padding: 30px; text-align: center; border-radius: 10px 10px 0 0; }
          .content { background: #f9f9f9; padding: 30px; }
          .alert-box { background: #fee2e2; border-left: 4px solid #dc2626; padding: 15px; margin: 20px 0; }
          .button { background: #dc2626; color: white; padding: 12px 30px; text-decoration: none; border-radius: 5px; display: inline-block; margin: 20px 0; }
          .footer { text-align: center; padding: 20px; color: #666; font-size: 12px; }
        </style>
      </head>
      <body>
        <div class="container">
          <div class="header">
            <h1>❌ Payment Failed</h1>
            <p>Order #${order.orderNumber}</p>
          </div>
          
          <div class="content">
            <h2>Hello ${user.name},</h2>
            
            <div class="alert-box">
              <h3 style="margin-top: 0; color: #991b1b;">Payment Unsuccessful</h3>
              <p>We were unable to process your payment for order <strong>${order.orderNumber}</strong>.</p>
              ${errorMessage ? `<p><strong>Reason:</strong> ${errorMessage}</p>` : ''}
            </div>
            
            <p><strong>Don't worry, your order is still saved!</strong></p>
            <p>You can retry the payment with a different payment method.</p>
            
            <div style="background: white; padding: 15px; border-radius: 8px; margin: 20px 0;">
              <p><strong>Order Details:</strong></p>
              <p>Order Number: ${order.orderNumber}</p>
              <p>Total Amount: <strong>$${order.totalAmount.toFixed(2)}</strong></p>
              <p>Items in order: ${order.items.length} item(s)</p>
            </div>
            
            <div style="text-align: center;">
              <a href="${retryUrl}" class="button">Retry Payment</a>
            </div>
            
            <p style="text-align: center; color: #666; font-size: 14px;">
              If you continue to experience issues, please contact our support team.
            </p>
            
            <div style="margin-top: 30px; padding-top: 20px; border-top: 1px solid #ddd;">
              <p><strong>Common payment issues:</strong></p>
              <ul>
                <li>Insufficient funds in your account</li>
                <li>Incorrect card details</li>
                <li>Card expired or blocked</li>
                <li>Daily transaction limit reached</li>
              </ul>
              <p>Try using a different payment method or contact your bank for assistance.</p>
            </div>
          </div>
          
          <div class="footer">
            <p>© ${new Date().getFullYear()} MarketStack. All rights reserved.</p>
            <p>Need help? Contact support@marketstack.com</p>
          </div>
        </div>
      </body>
      </html>
    `;

    const mailOptions = {
      from: `"MarketStack Payments" <${process.env.EMAIL_FROM || 'payments@marketstack.com'}>`,
      to: user.email,
      subject: `❌ Payment Failed - Order #${order.orderNumber}`,
      html: htmlContent,
      text: `Payment failed for order ${order.orderNumber}. Error: ${errorMessage || 'Unknown error'}. Retry payment: ${retryUrl}`
    };

    return await this.sendEmail(mailOptions, user.email, 'payment-failed');
    
  } catch (error) {
    console.error('❌ Payment failed email error:', error);
    return { success: false, error: error.message };
  }
}

  // Helper method to send emails
  async sendEmail(mailOptions, toEmail, emailType) {
    const hasEmailConfig = process.env.EMAIL_USER && process.env.EMAIL_PASS;
    
    if (!hasEmailConfig) {
      console.log(`\n📧 ========== ${emailType.toUpperCase()} EMAIL LOGGED ========== 📧`);
      console.log('To:', toEmail);
      console.log('Subject:', mailOptions.subject);
      console.log('\n⚠️ To send real emails, configure EMAIL_USER and EMAIL_PASS in .env');
      console.log('📧 =============================================================== 📧\n');
      
      await this.saveEmailPreview(toEmail, mailOptions.html, emailType);
      return { success: true, message: 'Email logged (no credentials configured)' };
    }

    try {
      console.log(`📤 Attempting to send ${emailType} email to: ${toEmail}`);
      
      const info = await this.transporter.sendMail(mailOptions);
      
      console.log(`✅ ${emailType} email sent successfully!`);
      console.log('📧 Message ID:', info.messageId);
      
      if (nodemailer.getTestMessageUrl) {
        console.log('📧 Preview URL:', nodemailer.getTestMessageUrl(info));
      }
      
      await this.saveEmailPreview(toEmail, mailOptions.html, emailType);
      
      return { 
        success: true, 
        messageId: info.messageId,
        previewUrl: nodemailer.getTestMessageUrl ? nodemailer.getTestMessageUrl(info) : null
      };
      
    } catch (error) {
      console.error(`❌ ${emailType} email sending failed:`, error.message);
      
      console.log(`\n📧 ========== ${emailType.toUpperCase()} EMAIL FAILED ========== 📧`);
      console.log('To:', toEmail);
      console.log('Subject:', mailOptions.subject);
      console.log('Error:', error.message);
      console.log('📧 ========================================== 📧\n');
      
      await this.saveEmailPreview(toEmail, 
        `<h1>${emailType} Email Failed to Send</h1>
         <p>Error: ${error.message}</p>
         <p>To: ${toEmail}</p>
         <p>Subject: ${mailOptions.subject}</p>`, 
        `${emailType}-failed`);
      
      return { 
        success: false, 
        error: error.message,
        message: `Email sending failed but operation completed`
      };
    }
  }

  generateTextVersion(name, role, features) {
    return `
Welcome to MarketStack, ${name}!

Thank you for registering as a ${role} on MarketStack - your multi-vendor eCommerce platform.

YOUR ACCOUNT FEATURES:
${features.map((feature, index) => `${index + 1}. ${feature}`).join('\n')}

GET STARTED:
1. Complete your profile
2. Explore the dashboard
3. Start ${role === 'customer' ? 'shopping' : 'selling'}!

Login to your account: ${process.env.FRONTEND_URL || 'http://localhost:3000'}/login

Need help? Contact us at support@marketstack.com

Best regards,
The MarketStack Team
    `;
  }

  async saveEmailPreview(email, htmlContent, emailType) {
    try {
      const fs = await import('fs');
      const path = await import('path');
      
      const emailsDir = path.join(process.cwd(), 'email_previews');
      if (!fs.existsSync(emailsDir)) {
        fs.mkdirSync(emailsDir, { recursive: true });
      }
      
      const filename = `${emailType}_${Date.now()}_${email.replace('@', '_at_')}.html`;
      const filepath = path.join(emailsDir, filename);
      
      fs.writeFileSync(filepath, htmlContent);
      console.log(`📄 ${emailType} email preview saved to: ${filepath}`);
      
      this.updateEmailPreviewIndex(emailsDir, filename, email, emailType);
      
    } catch (error) {
      console.log('Note: Could not save email preview file');
    }
  }
  async sendDeliverySuccessEmail(user, order) {
  try {
    console.log('📧 Preparing delivery success email...');
    console.log('   Customer:', user.email);
    console.log('   Order #:', order.orderNumber);
    
    const hasEmailConfig = process.env.EMAIL_USER && process.env.EMAIL_PASS;
    
    if (!hasEmailConfig) {
      console.log('\n⚠️ Email credentials not configured');
      console.log('   Delivery email will be logged to console only\n');
    }
    
    const frontendUrl = process.env.FRONTEND_URL || 'http://localhost:3000';
    const orderUrl = `${frontendUrl}/orders/${order._id}`;
    
    const htmlContent = `
      <!DOCTYPE html>
      <html>
      <head>
        <style>
          body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
          .container { max-width: 600px; margin: 0 auto; padding: 20px; }
          .header { background: linear-gradient(135deg, #10b981 0%, #059669 100%); color: white; padding: 30px; text-align: center; border-radius: 10px 10px 0 0; }
          .content { background: #f9f9f9; padding: 30px; }
          .delivery-box { background: #dcfce7; border: 2px solid #10b981; border-radius: 10px; padding: 20px; margin: 20px 0; text-align: center; }
          .button { background: #10b981; color: white; padding: 12px 30px; text-decoration: none; border-radius: 5px; display: inline-block; margin: 10px; }
          .footer { text-align: center; padding: 20px; color: #666; font-size: 12px; }
          .thank-you { text-align: center; font-size: 1.2em; color: #059669; margin: 20px 0; }
        </style>
      </head>
      <body>
        <div class="container">
          <div class="header">
            <h1>🎉 Your Order Has Been Delivered!</h1>
            <p>Order #${order.orderNumber}</p>
            <p>Thank you for shopping with MarketStack!</p>
          </div>
          
          <div class="content">
            <div class="delivery-box">
              <h2 style="margin-top: 0; color: #065f46;">✅ Delivery Successful</h2>
              <p><strong>Delivered on:</strong> ${new Date(order.deliveredAt || new Date()).toLocaleDateString()}</p>
              <p><strong>Order Number:</strong> ${order.orderNumber}</p>
              <p><strong>Total Amount:</strong> ₹${order.totalAmount?.toFixed(2) || '0.00'}</p>
            </div>
            
            <div class="thank-you">
              <p>Thank you for your purchase! We hope you're enjoying your new items.</p>
            </div>
            
            <!-- Simple Thanks Section -->
            <div style="text-align: center; margin: 25px 0; padding: 20px; background: #f0f9ff; border-radius: 8px;">
              <h3 style="margin-top: 0; color: #1d4ed8;">💝 Thanks for shopping with us!</h3>
              <p>We appreciate your business and hope to see you again soon.</p>
              <p><strong>Need anything else? Shop more great products:</strong></p>
            </div>
            
            <!-- Action Buttons -->
            <div style="text-align: center; margin: 30px 0;">
              <a href="${orderUrl}" class="button">View Order Details</a>
              <a href="${frontendUrl}/products" class="button" style="background: #3b82f6;">Browse More Products</a>
            </div>
            
            <!-- Simple Note -->
            <p style="text-align: center; color: #666; font-size: 14px;">
              If you have any questions about your order, please contact our support team.
            </p>
          </div>
          
          <div class="footer">
            <p>© ${new Date().getFullYear()} MarketStack. All rights reserved.</p>
            <p>Thank you for choosing MarketStack. We look forward to serving you again!</p>
          </div>
        </div>
      </body>
      </html>
    `;

    const mailOptions = {
      from: `"MarketStack Deliveries" <${process.env.EMAIL_FROM || process.env.EMAIL_USER || 'deliveries@marketstack.com'}>`,
      to: user.email,
      subject: `🎉 Your Order #${order.orderNumber} Has Been Delivered!`,
      html: htmlContent,
      text: `Your order ${order.orderNumber} has been delivered! Thank you for shopping with MarketStack. View order: ${orderUrl}`
    };

    const result = await this.sendEmail(mailOptions, user.email, 'delivery-success');
    
    if (result.success) {
      console.log('✅ Delivery email sent successfully!');
      if (result.previewUrl) {
        console.log('   Preview URL:', result.previewUrl);
      }
    } else {
      console.log('⚠️ Delivery email result:', result);
    }
    
    return result;
    
  } catch (error) {
    console.error('❌ Delivery success email error:', error);
    return { success: false, error: error.message };
  }
}

  async sendOrderConfirmationEmail(user, order, invoiceUrl = null) {
  try {
    console.log('📧 Preparing order confirmation email...');
    console.log('   Customer:', user.email);
    console.log('   Order #:', order.orderNumber);
    console.log('   Total:', order.totalAmount);
    
    // Check if we have email credentials
    const hasEmailConfig = process.env.EMAIL_USER && process.env.EMAIL_PASS;
    
    if (!hasEmailConfig) {
      console.log('\n⚠️ EMAIL CONFIGURATION CHECK:');
      console.log('   EMAIL_USER:', process.env.EMAIL_USER ? 'Configured ✓' : 'Not Configured ✗');
      console.log('   EMAIL_PASS:', process.env.EMAIL_PASS ? 'Configured ✓' : 'Not Configured ✗');
      console.log('   ➤ Emails will be logged to console only');
      console.log('   ➤ To send real emails, add credentials to .env\n');
    }
    
    const frontendUrl = process.env.FRONTEND_URL || 'http://localhost:3000';
    const orderUrl = `${frontendUrl}/orders/${order._id}`;
    
    // Create a simple HTML email
    const htmlContent = `
      <!DOCTYPE html>
      <html>
      <head>
        <style>
          body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
          .container { max-width: 600px; margin: 0 auto; padding: 20px; }
          .header { background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); color: white; padding: 30px; text-align: center; border-radius: 10px 10px 0 0; }
          .content { background: #f9f9f9; padding: 30px; }
          .order-details { background: white; border: 1px solid #e0e0e0; border-radius: 8px; padding: 20px; margin: 20px 0; }
          .order-item { display: flex; justify-content: space-between; padding: 10px 0; border-bottom: 1px solid #eee; }
          .button { background: #667eea; color: white; padding: 12px 30px; text-decoration: none; border-radius: 5px; display: inline-block; margin: 10px; }
          .footer { text-align: center; padding: 20px; color: #666; font-size: 12px; }
          .status-badge { display: inline-block; padding: 4px 12px; background: #dbeafe; color: #1e40af; border-radius: 20px; font-size: 14px; margin-left: 10px; }
        </style>
      </head>
      <body>
        <div class="container">
          <div class="header">
            <h1>🎉 Order Confirmed!</h1>
            <p>Thank you for your purchase</p>
            <p><strong>Order #: ${order.orderNumber}</strong></p>
          </div>
          
          <div class="content">
            <h2>Hello ${user.name},</h2>
            <p>Your order has been confirmed and is being processed.</p>
            <p><strong>Status:</strong> <span class="status-badge">${order.status}</span></p>
            
            <div class="order-details">
              <h3 style="margin-top: 0;">Order Summary</h3>
              ${order.items.map(item => `
                <div class="order-item">
                  <div style="flex: 1;">
                    <strong>${item.name}</strong><br>
                    <small>Qty: ${item.quantity} × ₹${item.price?.toFixed(2) || '0.00'}</small>
                  </div>
                  <div style="font-weight: bold;">₹${(item.price * item.quantity).toFixed(2)}</div>
                </div>
              `).join('')}
              
              <div style="margin-top: 20px; padding-top: 20px; border-top: 2px solid #667eea;">
                <div class="order-item">
                  <div>Subtotal</div>
                  <div>₹${order.subtotal?.toFixed(2) || '0.00'}</div>
                </div>
                <div class="order-item">
                  <div>Shipping</div>
                  <div>₹${order.shippingFee?.toFixed(2) || '0.00'}</div>
                </div>
                <div class="order-item">
                  <div>Tax (GST 18%)</div>
                  <div>₹${order.taxAmount?.toFixed(2) || '0.00'}</div>
                </div>
                <div class="order-item" style="font-weight: bold; font-size: 1.2em; border-top: 2px solid #667eea; padding-top: 15px; margin-top: 15px;">
                  <div>Total Amount</div>
                  <div>₹${order.totalAmount?.toFixed(2) || '0.00'}</div>
                </div>
              </div>
            </div>
            
            <div style="margin: 25px 0; padding: 20px; background: #f0f9ff; border-radius: 8px;">
              <h4 style="margin-top: 0;">Shipping Address</h4>
              <p style="margin: 5px 0;">
                <strong>${order.shippingAddress?.fullName || 'N/A'}</strong><br>
                ${order.shippingAddress?.addressLine1 || 'N/A'}<br>
                ${order.shippingAddress?.addressLine2 ? order.shippingAddress.addressLine2 + '<br>' : ''}
                ${order.shippingAddress?.city || 'N/A'}, ${order.shippingAddress?.state || 'N/A'} ${order.shippingAddress?.postalCode || 'N/A'}<br>
                ${order.shippingAddress?.country || 'India'}<br>
                📞 ${order.shippingAddress?.phone || 'N/A'}
              </p>
            </div>
            
            <div style="text-align: center; margin: 30px 0;">
              <a href="${orderUrl}" class="button">View Order Details</a>
              ${invoiceUrl ? `<a href="${invoiceUrl}" class="button" style="background: #10b981;">Download Invoice</a>` : ''}
            </div>
            
            <p style="text-align: center; color: #666; font-size: 14px;">
              You can track your order status from your account dashboard.<br>
              Estimated delivery: 3-5 business days
            </p>
          </div>
          
          <div class="footer">
            <p>© ${new Date().getFullYear()} MarketStack. All rights reserved.</p>
            <p>This is an automated email. Please do not reply.</p>
          </div>
        </div>
      </body>
      </html>
    `;

    const mailOptions = {
      from: `"MarketStack Orders" <${process.env.EMAIL_FROM || process.env.EMAIL_USER || 'orders@marketstack.com'}>`,
      to: user.email,
      subject: `✅ Order Confirmed: ${order.orderNumber}`,
      html: htmlContent,
      text: `Order ${order.orderNumber} confirmed. Total: ₹${order.totalAmount?.toFixed(2) || '0.00'}. View order: ${orderUrl}`
    };

    // Send the email using your existing sendEmail method
    const result = await this.sendEmail(mailOptions, user.email, 'order-confirmation');
    
    if (result.success) {
      console.log('✅ Email sent successfully!');
      if (result.previewUrl) {
        console.log('   Preview URL:', result.previewUrl);
      }
    } else {
      console.log('⚠️ Email result:', result);
    }
    
    return result;
    
  } catch (error) {
    console.error('❌ Order confirmation email error:', error);
    console.error('   Error details:', error.message);
    return { success: false, error: error.message };
  }
}

  async updateEmailPreviewIndex(emailsDir, newFile, email, emailType) {
    try {
      const fs = await import('fs');
      const path = await import('path');
      
      const indexPath = path.join(emailsDir, 'index.html');
      
      let indexContent = '';
      if (fs.existsSync(indexPath)) {
        indexContent = fs.readFileSync(indexPath, 'utf8');
        // Remove closing tags
        indexContent = indexContent.replace('</body></html>', '');
      } else {
        indexContent = `
<!DOCTYPE html>
<html>
<head>
    <title>MarketStack Email Previews</title>
    <style>
        body { font-family: Arial, sans-serif; margin: 40px; }
        h1 { color: #333; }
        .email { margin: 20px 0; padding: 15px; border: 1px solid #ddd; border-radius: 5px; }
        .email-type { display: inline-block; padding: 3px 8px; border-radius: 3px; font-size: 12px; margin-right: 10px; }
        .welcome { background: #dbeafe; color: #1e40af; }
        .verification { background: #d1fae5; color: #065f46; }
        .password-reset { background: #fee2e2; color: #991b1b; }
        .order-confirmation { background: #d1fae5; color: #065f46; }
        .vendor-notification { background: #f0f9ff; color: #0369a1; }
        .order-status { background: #fef3c7; color: #92400e; }
        .payment-confirmation { background: #dcfce7; color: #166534; }
        .cart-reminder { background: #fef3c7; color: #92400e; }
        a { color: #0066cc; text-decoration: none; }
        a:hover { text-decoration: underline; }
        .email-list { display: grid; grid-template-columns: repeat(auto-fill, minmax(300px, 1fr)); gap: 20px; }
    </style>
</head>
<body>
    <h1>📧 MarketStack Email Previews</h1>
    <p>Latest emails saved for testing (${new Date().toLocaleString()}):</p>
    <div class="email-list">
`;
      }
      
      const typeClass = {
        'welcome': 'welcome',
        'verification': 'verification',
        'password-reset': 'password-reset',
        'verification-success': 'verification',
        'password-change': 'password-reset',
        'order-confirmation': 'order-confirmation',
        'vendor-order-notification': 'vendor-notification',
        'order-status-update': 'order-status',
        'payment-confirmation': 'payment-confirmation',
        'order-cancellation': 'password-reset',
        'abandoned-cart-reminder': 'cart-reminder'
      }[emailType] || '';
      
      const emailTypeDisplay = emailType.replace(/-/g, ' ').replace(/\b\w/g, l => l.toUpperCase());
      
      indexContent += `
        <div class="email">
            <span class="email-type ${typeClass}">${emailTypeDisplay}</span><br>
            <strong>To:</strong> ${email}<br>
            <strong>Time:</strong> ${new Date().toLocaleString()}<br>
            <a href="${newFile}" target="_blank">📄 View Email Preview</a>
        </div>
`;
      
      // Add closing tags
      indexContent += `    </div>\n</body>\n</html>`;
      
      fs.writeFileSync(indexPath, indexContent);
      console.log(`📋 Email preview index updated: file://${indexPath}`);
      
    } catch (error) {
      // Ignore index update errors
    }
  }
}

export default new EmailService();