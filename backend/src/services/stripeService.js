import Stripe from 'stripe';
import Order from '../models/Order.js';
import User from '../models/User.js';
import emailService from './emailService.js';

class StripeService {
  constructor() {
    this.stripe = new Stripe(process.env.STRIPE_SECRET_KEY, {
      apiVersion: '2023-10-16',
    });
    this.webhookSecret = process.env.STRIPE_WEBHOOK_SECRET;
    
    // Test mode configuration (for development)
    this.testMode = process.env.NODE_ENV !== 'production';
    
    if (this.testMode) {
      console.log('⚠️ Stripe running in TEST mode');
    }
  }

  // ========== CREATE PAYMENT INTENT ==========
  async createPaymentIntent(orderData) {
    try {
      const { orderId, amount, currency = 'inr', metadata = {} } = orderData;
      
      // Convert amount to cents (Stripe uses smallest currency unit)
      const amountInCents = Math.round(amount * 100);
      
      const paymentIntent = await this.stripe.paymentIntents.create({
        amount: amountInCents,
        currency: currency.toLowerCase(),
        metadata: {
          orderId,
          test_mode: this.testMode.toString(),
          ...metadata
        },
        // For cards
        payment_method_types: ['card'],
        // Enable 3D Secure if needed
        // capture_method: 'automatic',
        // confirmation_method: 'manual',
        // setup_future_usage: 'off_session',
        
        // Add shipping if available
        // shipping: orderData.shipping ? {
        //   name: orderData.shipping.fullName,
        //   address: {
        //     line1: orderData.shipping.addressLine1,
        //     line2: orderData.shipping.addressLine2,
        //     city: orderData.shipping.city,
        //     state: orderData.shipping.state,
        //     postal_code: orderData.shipping.postalCode,
        //     country: orderData.shipping.country,
        //   }
        // } : undefined,
      });

      console.log(`💳 Stripe Payment Intent Created: ${paymentIntent.id} for ₹${amount}`);
      
      return {
        success: true,
        paymentIntent: {
          id: paymentIntent.id,
          clientSecret: paymentIntent.client_secret,
          amount: paymentIntent.amount,
          currency: paymentIntent.currency,
          status: paymentIntent.status,
          metadata: paymentIntent.metadata,
          created: paymentIntent.created
        }
      };
    } catch (error) {
      console.error('❌ Stripe payment intent creation error:', error);
      return {
        success: false,
        error: error.message
      };
    }
  }

  // ========== CONFIRM PAYMENT ==========
  async confirmPayment(paymentData) {
    try {
      const { paymentIntentId, paymentMethodId, returnUrl } = paymentData;
      
      console.log('🔍 Confirming Stripe payment...');
      
      // Attach payment method if provided
      if (paymentMethodId) {
        try {
          const paymentMethod = await this.stripe.paymentMethods.attach(
            paymentMethodId,
            { payment_method: paymentMethodId }
          );
          console.log('✅ Payment method attached:', paymentMethod.id);
        } catch (attachError) {
          console.warn('⚠️ Could not attach payment method:', attachError.message);
        }
      }

      // Confirm the payment intent
      const paymentIntent = await this.stripe.paymentIntents.confirm(
        paymentIntentId,
        {
          payment_method: paymentMethodId,
          return_url: returnUrl || `${process.env.FRONTEND_URL}/order-success`,
        }
      );

      console.log(`✅ Stripe Payment Confirmed: ${paymentIntent.id}, Status: ${paymentIntent.status}`);

      return {
        success: true,
        paymentIntent: {
          id: paymentIntent.id,
          status: paymentIntent.status,
          amount: paymentIntent.amount,
          currency: paymentIntent.currency,
          charges: paymentIntent.charges?.data || [],
          metadata: paymentIntent.metadata,
        }
      };
    } catch (error) {
      console.error('❌ Stripe payment confirmation error:', error);
      return {
        success: false,
        error: error.message,
        paymentIntent: error.payment_intent || null
      };
    }
  }

  // ========== CAPTURE PAYMENT ==========
  async capturePayment(paymentIntentId) {
    try {
      const paymentIntent = await this.stripe.paymentIntents.capture(paymentIntentId);
      
      console.log(`💰 Stripe Payment Captured: ${paymentIntentId}`);
      
      return {
        success: true,
        paymentIntent: {
          id: paymentIntent.id,
          status: paymentIntent.status,
          amount_captured: paymentIntent.amount_captured,
          charges: paymentIntent.charges?.data || [],
        }
      };
    } catch (error) {
      console.error('❌ Stripe payment capture error:', error);
      return {
        success: false,
        error: error.message
      };
    }
  }

  // ========== CREATE PAYMENT METHOD ==========
  async createPaymentMethod(cardDetails) {
    try {
      const { number, exp_month, exp_year, cvc } = cardDetails;
      
      const paymentMethod = await this.stripe.paymentMethods.create({
        type: 'card',
        card: {
          number: number.replace(/\s/g, ''),
          exp_month: parseInt(exp_month),
          exp_year: parseInt(exp_year),
          cvc,
        },
      });

      console.log('✅ Payment method created:', paymentMethod.id);
      
      return {
        success: true,
        paymentMethod: {
          id: paymentMethod.id,
          type: paymentMethod.type,
          card: {
            brand: paymentMethod.card?.brand,
            last4: paymentMethod.card?.last4,
            exp_month: paymentMethod.card?.exp_month,
            exp_year: paymentMethod.card?.exp_year,
          }
        }
      };
    } catch (error) {
      console.error('❌ Payment method creation error:', error);
      return {
        success: false,
        error: error.message
      };
    }
  }

  // ========== GET PAYMENT INTENT STATUS ==========
  async getPaymentIntentStatus(paymentIntentId) {
    try {
      const paymentIntent = await this.stripe.paymentIntents.retrieve(paymentIntentId);
      
      return {
        success: true,
        paymentIntent: {
          id: paymentIntent.id,
          status: paymentIntent.status,
          amount: paymentIntent.amount,
          currency: paymentIntent.currency,
          charges: paymentIntent.charges?.data || [],
          metadata: paymentIntent.metadata,
          last_payment_error: paymentIntent.last_payment_error,
        }
      };
    } catch (error) {
      console.error('❌ Get payment intent error:', error);
      return {
        success: false,
        error: error.message
      };
    }
  }

  // ========== REFUND PAYMENT ==========
  async createRefund(paymentIntentId, amount = null) {
    try {
      const refund = await this.stripe.refunds.create({
        payment_intent: paymentIntentId,
        amount: amount ? Math.round(amount * 100) : undefined,
        reason: 'requested_by_customer',
      });

      console.log(`💰 Stripe Refund Created: ${refund.id}`);
      
      return {
        success: true,
        refund: {
          id: refund.id,
          amount: refund.amount,
          currency: refund.currency,
          status: refund.status,
          payment_intent: refund.payment_intent,
        }
      };
    } catch (error) {
      console.error('❌ Stripe refund error:', error);
      return {
        success: false,
        error: error.message
      };
    }
  }

  // ========== WEBHOOK HANDLER ==========
  async handleWebhook(payload, signature) {
    try {
      let event;

      // Verify webhook signature
      try {
        event = this.stripe.webhooks.constructEvent(
          payload,
          signature,
          this.webhookSecret
        );
      } catch (err) {
        console.error('❌ Webhook signature verification failed:', err.message);
        return { success: false, error: 'Invalid signature' };
      }

      console.log(`📩 Stripe Webhook: ${event.type}`);
      
      // Handle the event
      switch (event.type) {
        case 'payment_intent.succeeded':
          await this.handlePaymentIntentSucceeded(event.data.object);
          break;
          
        case 'payment_intent.payment_failed':
          await this.handlePaymentIntentFailed(event.data.object);
          break;
          
        case 'charge.refunded':
          await this.handleChargeRefunded(event.data.object);
          break;
          
        case 'charge.disputed':
          await this.handleChargeDisputed(event.data.object);
          break;
          
        default:
          console.log(`⚠️ Unhandled event type: ${event.type}`);
      }

      return { success: true, event: event.type };
    } catch (error) {
      console.error('❌ Stripe webhook error:', error);
      return { success: false, error: error.message };
    }
  }

  // ========== WEBHOOK EVENT HANDLERS ==========
  async handlePaymentIntentSucceeded(paymentIntent) {
    try {
      const orderId = paymentIntent.metadata.orderId;
      
      if (!orderId) {
        console.warn('⚠️ No orderId in payment intent metadata');
        return;
      }

      // Find and update the order
      const order = await Order.findById(orderId);
      
      if (!order) {
        console.error('❌ Order not found:', orderId);
        return;
      }

      // Update order payment status
      order.payment = {
        method: 'stripe',
        status: 'completed',
        transactionId: paymentIntent.id,
        paymentDetails: {
          amount: paymentIntent.amount / 100,
          currency: paymentIntent.currency,
          charges: paymentIntent.charges?.data || [],
        }
      };
      
      // Update order status
      order.status = 'confirmed';
      
      await order.save();
      
      // Send payment confirmation email
      const user = await User.findById(order.customer);
      if (user) {
        await emailService.sendPaymentConfirmationEmail(user, order);
      }

      console.log(`✅ Order ${order.orderNumber} payment confirmed via webhook`);
    } catch (error) {
      console.error('❌ Error handling payment_intent.succeeded:', error);
    }
  }

  async handlePaymentIntentFailed(paymentIntent) {
    try {
      const orderId = paymentIntent.metadata.orderId;
      
      if (!orderId) return;

      const order = await Order.findById(orderId);
      
      if (!order) return;

      // Update payment status
      order.payment = {
        ...order.payment,
        status: 'failed',
        error: paymentIntent.last_payment_error?.message || 'Payment failed',
      };

      await order.save();

      // Send payment failed email
      const user = await User.findById(order.customer);
      if (user) {
        await emailService.sendPaymentFailedEmail(
          user, 
          order, 
          paymentIntent.last_payment_error?.message || 'Payment failed'
        );
      }

      console.log(`❌ Order ${order.orderNumber} payment failed via webhook`);
    } catch (error) {
      console.error('❌ Error handling payment_intent.failed:', error);
    }
  }

  async handleChargeRefunded(charge) {
    try {
      const paymentIntentId = charge.payment_intent;
      
      if (!paymentIntentId) return;

      // Find order by payment intent ID
      const order = await Order.findOne({ 'payment.transactionId': paymentIntentId });
      
      if (!order) return;

      // Update order status
      order.status = 'refunded';
      order.payment.status = 'refunded';
      
      order.payment.refund = {
        id: charge.refunds?.data?.[0]?.id,
        amount: charge.amount_refunded / 100,
        reason: 'refunded',
        processed_at: new Date(),
      };

      await order.save();
      
      console.log(`💰 Order ${order.orderNumber} refunded via webhook`);
    } catch (error) {
      console.error('❌ Error handling charge.refunded:', error);
    }
  }

  async handleChargeDisputed(charge) {
    try {
      console.log(`⚠️ Charge disputed: ${charge.id}`);
      // Handle dispute logic here
    } catch (error) {
      console.error('❌ Error handling charge.disputed:', error);
    }
  }

  // ========== GET CUSTOMER PAYMENT METHODS ==========
  async getCustomerPaymentMethods(customerId) {
    try {
      const paymentMethods = await this.stripe.paymentMethods.list({
        customer: customerId,
        type: 'card',
      });

      return {
        success: true,
        paymentMethods: paymentMethods.data.map(pm => ({
          id: pm.id,
          type: pm.type,
          card: {
            brand: pm.card?.brand,
            last4: pm.card?.last4,
            exp_month: pm.card?.exp_month,
            exp_year: pm.card?.exp_year,
          }
        }))
      };
    } catch (error) {
      return {
        success: false,
        error: error.message
      };
    }
  }

  // ========== DETACH PAYMENT METHOD ==========
  async detachPaymentMethod(paymentMethodId) {
    try {
      await this.stripe.paymentMethods.detach(paymentMethodId);
      
      console.log(`✅ Payment method detached: ${paymentMethodId}`);
      
      return { success: true };
    } catch (error) {
      console.error('❌ Detach payment method error:', error);
      return {
        success: false,
        error: error.message
      };
    }
  }

  // ========== TEST MODE UTILITIES ==========
  getTestCards() {
    return {
      success: '4242424242424242',
      requires_authentication: '4000002760003184',
      decline: '4000000000000002',
      insufficient_funds: '4000000000009995',
      lost_card: '4000000000009987',
      stolen_card: '4000000000009979',
      expired_card: '4000000000000069',
      incorrect_cvc: '4000000000000127',
      processing_error: '4000000000000119'
    };
  }

  // ========== SIMULATE 3D SECURE ==========
  async simulate3DSecure(paymentIntentId, confirm = true) {
    try {
      if (confirm) {
        const paymentIntent = await this.stripe.paymentIntents.confirm(paymentIntentId, {
          payment_method: 'pm_card_threeDSecure2Required',
        });
        
        return {
          success: true,
          requires_action: paymentIntent.status === 'requires_action',
          next_action: paymentIntent.next_action,
          paymentIntent: paymentIntent
        };
      }
      
      return { success: true, message: '3D Secure simulation ready' };
    } catch (error) {
      return {
        success: false,
        error: error.message
      };
    }
  }

  // ========== CREATE CUSTOMER ==========
  async createCustomer(userData) {
    try {
      const { email, name, phone, metadata = {} } = userData;
      
      const customer = await this.stripe.customers.create({
        email,
        name,
        phone,
        metadata: {
          userId: metadata.userId || '',
          ...metadata
        }
      });

      console.log(`👤 Stripe Customer Created: ${customer.id}`);
      
      return {
        success: true,
        customer: {
          id: customer.id,
          email: customer.email,
          name: customer.name,
          metadata: customer.metadata,
        }
      };
    } catch (error) {
      console.error('❌ Create customer error:', error);
      return {
        success: false,
        error: error.message
      };
    }
  }

  // ========== UPDATE ORDER PAYMENT ==========
  async updateOrderPayment(orderId, paymentResult) {
    try {
      const order = await Order.findById(orderId);
      
      if (!order) {
        throw new Error('Order not found');
      }

      // Update payment information
      order.payment = {
        method: 'stripe',
        status: paymentResult.success ? 'completed' : 'failed',
        transactionId: paymentResult.paymentIntent?.id,
        paymentDetails: paymentResult.paymentIntent || paymentResult
      };

      // Update order status
      if (paymentResult.success) {
        order.status = 'confirmed';
        
        // Send payment confirmation email
        const user = await User.findById(order.customer);
        if (user) {
          await emailService.sendPaymentConfirmationEmail(user, order);
        }
      } else {
        order.status = 'pending';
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
}

export default new StripeService();