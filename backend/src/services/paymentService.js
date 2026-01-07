import axios from 'axios';
import crypto from 'crypto';
import Order from '../models/Order.js';
import User from '../models/User.js';
import emailService from './emailService.js';

class PaymentService {
  constructor() {
    this.razorpayConfig = {
      key_id: process.env.RAZORPAY_KEY_ID || 'rzp_test_mock_key_id',
      key_secret: process.env.RAZORPAY_KEY_SECRET || 'rzp_test_mock_key_secret'
    };
    
    this.stripeConfig = {
      publishableKey: process.env.STRIPE_PUBLISHABLE_KEY || 'pk_test_mock_key',
      secretKey: process.env.STRIPE_SECRET_KEY || 'sk_test_mock_key'
    };
  }

  // ========== RAZORPAY INTEGRATION ==========

  async createRazorpayOrder(orderData) {
    try {
      const { orderId, amount, currency = 'INR', notes = {} } = orderData;
      
      // In production, this would call Razorpay API
      // For demo, we'll mock the response
      
      const mockOrder = {
        id: `order_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
        entity: 'order',
        amount: Math.round(amount * 100), // Convert to paise
        amount_paid: 0,
        amount_due: Math.round(amount * 100),
        currency: currency,
        receipt: `receipt_${orderId}`,
        status: 'created',
        attempts: 0,
        notes: notes,
        created_at: Math.floor(Date.now() / 1000)
      };

      console.log(`🔐 Mock Razorpay Order Created: ${mockOrder.id} for ₹${amount}`);

      return {
        success: true,
        order: mockOrder,
        key: this.razorpayConfig.key_id
      };
    } catch (error) {
      console.error('❌ Razorpay order creation error:', error);
      return {
        success: false,
        error: error.message
      };
    }
  }

  async verifyRazorpayPayment(paymentData) {
    try {
      const { razorpay_order_id, razorpay_payment_id, razorpay_signature } = paymentData;
      
      // In production, verify the signature
      // const body = razorpay_order_id + "|" + razorpay_payment_id;
      // const expectedSignature = crypto
      //   .createHmac('sha256', this.razorpayConfig.key_secret)
      //   .update(body.toString())
      //   .digest('hex');
      
      // const isValid = expectedSignature === razorpay_signature;
      
      // For demo, always return valid
      const isValid = true;

      if (!isValid) {
        return {
          success: false,
          error: 'Invalid payment signature'
        };
      }

      // Mock payment details
      const paymentDetails = {
        id: razorpay_payment_id,
        entity: 'payment',
        amount: 10000, // Example amount in paise
        currency: 'INR',
        status: 'captured',
        order_id: razorpay_order_id,
        method: 'card',
        card_id: `card_${Math.random().toString(36).substr(2, 9)}`,
        bank: null,
        wallet: null,
        vpa: null,
        email: 'customer@example.com',
        contact: '+919876543210',
        notes: {},
        created_at: Math.floor(Date.now() / 1000)
      };

      console.log(`✅ Mock Razorpay Payment Verified: ${razorpay_payment_id}`);

      return {
        success: true,
        payment: paymentDetails
      };
    } catch (error) {
      console.error('❌ Razorpay payment verification error:', error);
      return {
        success: false,
        error: error.message
      };
    }
  }

  // ========== STRIPE INTEGRATION ==========

  async createStripePaymentIntent(orderData) {
    try {
      const { orderId, amount, currency = 'USD', metadata = {} } = orderData;
      
      // In production, this would call Stripe API
      // For demo, we'll mock the response
      
      const mockPaymentIntent = {
        id: `pi_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
        object: 'payment_intent',
        amount: Math.round(amount * 100), // Convert to cents
        currency: currency,
        status: 'requires_payment_method',
        client_secret: `pi_${Math.random().toString(36).substr(2, 20)}_secret_${Math.random().toString(36).substr(2, 20)}`,
        metadata: {
          orderId: orderId,
          ...metadata
        }
      };

      console.log(`💳 Mock Stripe Payment Intent Created: ${mockPaymentIntent.id} for $${amount}`);

      return {
        success: true,
        paymentIntent: mockPaymentIntent,
        publishableKey: this.stripeConfig.publishableKey
      };
    } catch (error) {
      console.error('❌ Stripe payment intent creation error:', error);
      return {
        success: false,
        error: error.message
      };
    }
  }

  async confirmStripePayment(paymentData) {
    try {
      const { paymentIntentId, paymentMethodId } = paymentData;
      
      // In production, this would confirm with Stripe API
      // For demo, we'll mock the response
      
      const mockPaymentIntent = {
        id: paymentIntentId,
        object: 'payment_intent',
        amount: 5000, // Example amount in cents
        currency: 'usd',
        status: 'succeeded',
        payment_method: paymentMethodId || `pm_${Math.random().toString(36).substr(2, 9)}`,
        charges: {
          data: [{
            id: `ch_${Math.random().toString(36).substr(2, 9)}`,
            amount: 5000,
            currency: 'usd',
            status: 'succeeded',
            payment_method_details: {
              card: {
                brand: 'visa',
                last4: '4242'
              }
            }
          }]
        }
      };

      console.log(`✅ Mock Stripe Payment Confirmed: ${paymentIntentId}`);

      return {
        success: true,
        paymentIntent: mockPaymentIntent
      };
    } catch (error) {
      console.error('❌ Stripe payment confirmation error:', error);
      return {
        success: false,
        error: error.message
      };
    }
  }

  // ========== PAYPAL INTEGRATION ==========

  async createPaypalOrder(orderData) {
    try {
      const { orderId, amount, currency = 'USD' } = orderData;
      
      // Mock PayPal order creation
      const mockOrder = {
        id: `PAYPAL-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
        status: 'CREATED',
        intent: 'CAPTURE',
        purchase_units: [{
          amount: {
            currency_code: currency,
            value: amount.toString()
          },
          reference_id: orderId
        }],
        create_time: new Date().toISOString(),
        links: [
          {
            href: `https://api-m.sandbox.paypal.com/v2/checkout/orders/${Date.now()}`,
            rel: 'self',
            method: 'GET'
          },
          {
            href: `https://www.sandbox.paypal.com/checkoutnow?token=${Date.now()}`,
            rel: 'approve',
            method: 'GET'
          }
        ]
      };

      console.log(`💰 Mock PayPal Order Created: ${mockOrder.id} for $${amount}`);

      return {
        success: true,
        order: mockOrder
      };
    } catch (error) {
      console.error('❌ PayPal order creation error:', error);
      return {
        success: false,
        error: error.message
      };
    }
  }

  async capturePaypalOrder(orderId) {
    try {
      // Mock PayPal order capture
      const mockCapture = {
        id: `CAPTURE-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
        status: 'COMPLETED',
        amount: {
          currency_code: 'USD',
          value: '100.00'
        },
        create_time: new Date().toISOString(),
        update_time: new Date().toISOString()
      };

      console.log(`✅ Mock PayPal Order Captured: ${orderId}`);

      return {
        success: true,
        capture: mockCapture
      };
    } catch (error) {
      console.error('❌ PayPal order capture error:', error);
      return {
        success: false,
        error: error.message
      };
    }
  }

  // ========== CASH ON DELIVERY ==========

  async processCOD(orderData) {
    try {
      const { orderId, amount } = orderData;
      
      // COD is simple - just mark as pending
      console.log(`📦 COD Payment Registered for Order: ${orderId}, Amount: $${amount}`);

      return {
        success: true,
        payment: {
          id: `cod_${Date.now()}_${orderId}`,
          method: 'cod',
          status: 'pending',
          amount: amount,
          orderId: orderId,
          created_at: new Date()
        }
      };
    } catch (error) {
      console.error('❌ COD processing error:', error);
      return {
        success: false,
        error: error.message
      };
    }
  }

  // ========== UNIFIED PAYMENT PROCESSING ==========

  async processPayment(paymentMethod, paymentData) {
    try {
      let result;

      switch (paymentMethod) {
        case 'razorpay':
          result = await this.createRazorpayOrder(paymentData);
          break;
        
        case 'stripe':
          result = await this.createStripePaymentIntent(paymentData);
          break;
        
        case 'paypal':
          result = await this.createPaypalOrder(paymentData);
          break;
        
        case 'cod':
          result = await this.processCOD(paymentData);
          break;
        
        default:
          throw new Error(`Unsupported payment method: ${paymentMethod}`);
      }

      return result;
    } catch (error) {
      console.error('❌ Payment processing error:', error);
      return {
        success: false,
        error: error.message
      };
    }
  }

  async verifyPayment(paymentMethod, verificationData) {
    try {
      let result;

      switch (paymentMethod) {
        case 'razorpay':
          result = await this.verifyRazorpayPayment(verificationData);
          break;
        
        case 'stripe':
          result = await this.confirmStripePayment(verificationData);
          break;
        
        case 'paypal':
          result = await this.capturePaypalOrder(verificationData.orderId);
          break;
        
        case 'cod':
          // COD doesn't need verification
          result = { success: true, payment: { status: 'pending' } };
          break;
        
        default:
          throw new Error(`Unsupported payment method: ${paymentMethod}`);
      }

      return result;
    } catch (error) {
      console.error('❌ Payment verification error:', error);
      return {
        success: false,
        error: error.message
      };
    }
  }

  // ========== PAYMENT STATUS MANAGEMENT ==========

  async updateOrderPayment(orderId, paymentResult) {
    try {
      const order = await Order.findById(orderId);
      
      if (!order) {
        throw new Error('Order not found');
      }

      // Update payment information
      order.payment = {
        method: paymentResult.method || order.payment.method,
        status: paymentResult.success ? 'completed' : 'failed',
        transactionId: paymentResult.transactionId || paymentResult.payment?.id,
        paymentDetails: paymentResult.payment || paymentResult
      };

      // Update order status if payment successful
      if (paymentResult.success) {
        order.status = 'confirmed';
        
        // Send payment confirmation email
        const user = await User.findById(order.customer);
        if (user) {
          await emailService.sendPaymentConfirmationEmail(user, order);
        }
      }

      await order.save();

      return {
        success: true,
        order: order
      };
    } catch (error) {
      console.error('❌ Order payment update error:', error);
      return {
        success: false,
        error: error.message
      };
    }
  }

  async refundPayment(orderId, refundAmount = null) {
    try {
      const order = await Order.findById(orderId);
      
      if (!order) {
        throw new Error('Order not found');
      }

      if (order.payment.status !== 'completed') {
        throw new Error('Cannot refund non-completed payment');
      }

      // Mock refund process
      const refundId = `ref_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
      
      order.payment.status = 'refunded';
      order.status = 'refunded';
      
      order.payment.refund = {
        id: refundId,
        amount: refundAmount || order.totalAmount,
        currency: 'INR',
        status: 'processed',
        processed_at: new Date()
      };

      await order.save();

      // Send refund notification email
      const user = await User.findById(order.customer);
      if (user) {
        await emailService.sendOrderCancellationEmail(user, order);
      }

      console.log(`💰 Refund processed: ${refundId} for Order: ${orderId}`);

      return {
        success: true,
        refund: order.payment.refund,
        order: order
      };
    } catch (error) {
      console.error('❌ Payment refund error:', error);
      return {
        success: false,
        error: error.message
      };
    }
  }

  // ========== PAYMENT WEBHOOK HANDLERS ==========

  async handleRazorpayWebhook(payload, signature) {
    try {
      // Verify webhook signature in production
      // const expectedSignature = crypto
      //   .createHmac('sha256', process.env.RAZORPAY_WEBHOOK_SECRET)
      //   .update(JSON.stringify(payload))
      //   .digest('hex');
      
      // if (expectedSignature !== signature) {
      //   throw new Error('Invalid webhook signature');
      // }

      const event = payload.event;
      const payment = payload.payload?.payment?.entity;

      if (event === 'payment.captured' && payment) {
        // Find order by payment ID or metadata
        const order = await Order.findOne({
          'payment.transactionId': payment.id
        });

        if (order) {
          order.payment.status = 'completed';
          order.status = 'confirmed';
          await order.save();

          // Send confirmation email
          const user = await User.findById(order.customer);
          if (user) {
            await emailService.sendPaymentConfirmationEmail(user, order);
          }

          console.log(`✅ Razorpay webhook: Payment captured for order ${order.orderNumber}`);
        }
      }

      return { success: true };
    } catch (error) {
      console.error('❌ Razorpay webhook error:', error);
      return { success: false, error: error.message };
    }
  }

  async handleStripeWebhook(payload, signature) {
    try {
      // Verify webhook signature in production
      // const stripe = require('stripe')(this.stripeConfig.secretKey);
      // const event = stripe.webhooks.constructEvent(payload, signature, process.env.STRIPE_WEBHOOK_SECRET);

      // For demo, just parse the payload
      const event = payload;

      if (event.type === 'payment_intent.succeeded') {
        const paymentIntent = event.data?.object;
        
        const order = await Order.findOne({
          'payment.transactionId': paymentIntent.id
        });

        if (order) {
          order.payment.status = 'completed';
          order.status = 'confirmed';
          await order.save();

          // Send confirmation email
          const user = await User.findById(order.customer);
          if (user) {
            await emailService.sendPaymentConfirmationEmail(user, order);
          }

          console.log(`✅ Stripe webhook: Payment succeeded for order ${order.orderNumber}`);
        }
      }

      return { success: true };
    } catch (error) {
      console.error('❌ Stripe webhook error:', error);
      return { success: false, error: error.message };
    }
  }

  // ========== PAYMENT METHODS CONFIG ==========

  getAvailablePaymentMethods(currency = 'INR') {
    const methods = [
      {
        id: 'razorpay',
        name: 'Razorpay',
        description: 'Pay via Credit/Debit Card, UPI, NetBanking',
        icon: '💳',
        supportedCurrencies: ['INR'],
        fees: '2% processing fee',
        isAvailable: true
      },
      {
        id: 'stripe',
        name: 'Stripe',
        description: 'International cards and payments',
        icon: '🌍',
        supportedCurrencies: ['USD', 'EUR', 'GBP', 'CAD', 'AUD'],
        fees: '2.9% + $0.30 per transaction',
        isAvailable: currency !== 'INR'
      },
      {
        id: 'paypal',
        name: 'PayPal',
        description: 'Pay with your PayPal account',
        icon: '💰',
        supportedCurrencies: ['USD', 'EUR', 'GBP', 'CAD', 'AUD'],
        fees: '2.9% + fixed fee',
        isAvailable: currency !== 'INR'
      },
      {
        id: 'cod',
        name: 'Cash on Delivery',
        description: 'Pay when you receive your order',
        icon: '📦',
        supportedCurrencies: ['INR', 'USD', 'EUR', 'GBP'],
        fees: 'No additional fees',
        isAvailable: true
      }
    ];

    return methods.filter(method => 
      method.isAvailable && 
      (method.supportedCurrencies.includes(currency) || method.id === 'cod')
    );
  }

  // ========== PAYMENT STATISTICS ==========

  async getPaymentStats(userId, startDate, endDate) {
    try {
      const matchQuery = {
        createdAt: {
          $gte: new Date(startDate),
          $lte: new Date(endDate)
        }
      };

      if (userId) {
        matchQuery.customer = userId;
      }

      const stats = await Order.aggregate([
        { $match: matchQuery },
        {
          $group: {
            _id: '$payment.method',
            totalOrders: { $sum: 1 },
            totalAmount: { $sum: '$totalAmount' },
            successfulPayments: {
              $sum: { $cond: [{ $eq: ['$payment.status', 'completed'] }, 1, 0] }
            },
            failedPayments: {
              $sum: { $cond: [{ $eq: ['$payment.status', 'failed'] }, 1, 0] }
            },
            pendingPayments: {
              $sum: { $cond: [{ $eq: ['$payment.status', 'pending'] }, 1, 0] }
            },
            averageAmount: { $avg: '$totalAmount' }
          }
        },
        { $sort: { totalAmount: -1 } }
      ]);

      // Calculate overall stats
      const overallStats = await Order.aggregate([
        { $match: matchQuery },
        {
          $group: {
            _id: null,
            totalRevenue: { $sum: '$totalAmount' },
            totalTransactions: { $sum: 1 },
            successRate: {
              $avg: { $cond: [{ $eq: ['$payment.status', 'completed'] }, 1, 0] }
            },
            averageOrderValue: { $avg: '$totalAmount' }
          }
        }
      ]);

      return {
        success: true,
        data: {
          methodStats: stats,
          overall: overallStats[0] || {},
          timeframe: { startDate, endDate }
        }
      };
    } catch (error) {
      console.error('❌ Payment stats error:', error);
      return {
        success: false,
        error: error.message
      };
    }
  }
}

export default new PaymentService();