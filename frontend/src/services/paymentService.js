import axios from 'axios';

class PaymentService {
  constructor() {
    // Test mode configuration (no real API keys needed)
    this.stripeTestConfig = {
      mode: 'test',
      publishableKey: 'pk_test_mock_key_123456',
      secretKey: 'sk_test_mock_key_123456',
      webhookSecret: 'whsec_mock_123456'
    };
    
    // Test card numbers for Stripe test mode
    this.testCards = {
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

  // ========== STRIPE INTEGRATION (TEST MODE) ==========

  async createStripePaymentIntent(orderData) {
    try {
      const { orderId, amount, currency = 'USD', metadata = {} } = orderData;
      
      // For test mode, generate mock payment intent
      const mockPaymentIntent = {
        id: `pi_test_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
        object: 'payment_intent',
        amount: Math.round(amount * 100), // Convert to cents
        currency: currency.toLowerCase(),
        status: 'requires_payment_method',
        client_secret: `pi_test_${Math.random().toString(36).substr(2, 20)}_secret_${Math.random().toString(36).substr(2, 20)}`,
        metadata: {
          orderId: orderId,
          test_mode: 'true',
          ...metadata
        },
        created: Math.floor(Date.now() / 1000),
        livemode: false,
        payment_method_types: ['card'],
        capture_method: 'automatic',
        confirmation_method: 'automatic',
        last_payment_error: null
      };

      console.log(`💳 Test Stripe Payment Intent Created: ${mockPaymentIntent.id} for $${amount}`);
      console.log('📝 Test Client Secret:', mockPaymentIntent.client_secret);

      return {
        success: true,
        paymentIntent: mockPaymentIntent,
        publishableKey: this.stripeTestConfig.publishableKey,
        testCards: this.testCards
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
      const { paymentIntentId, paymentMethodId, cardNumber } = paymentData;
      
      console.log('🔍 Processing Stripe payment in test mode...');
      console.log('📝 Payment Method ID:', paymentMethodId);
      console.log('💳 Card (last 4):', cardNumber?.slice(-4) || 'Test card');

      // Determine payment status based on test card number
      let paymentStatus = 'succeeded';
      let errorMessage = null;

      if (cardNumber) {
        const lastFour = cardNumber.slice(-4);
        const testCard = Object.values(this.testCards).find(card => card.endsWith(lastFour));
        
        if (testCard) {
          const cardType = Object.keys(this.testCards).find(key => this.testCards[key] === testCard);
          
          switch (cardType) {
            case 'decline':
              paymentStatus = 'requires_payment_method';
              errorMessage = 'Your card was declined.';
              break;
            case 'insufficient_funds':
              paymentStatus = 'requires_payment_method';
              errorMessage = 'Your card has insufficient funds.';
              break;
            case 'lost_card':
              paymentStatus = 'requires_payment_method';
              errorMessage = 'Your card was reported lost.';
              break;
            case 'stolen_card':
              paymentStatus = 'requires_payment_method';
              errorMessage = 'Your card was reported stolen.';
              break;
            case 'expired_card':
              paymentStatus = 'requires_payment_method';
              errorMessage = 'Your card has expired.';
              break;
            case 'incorrect_cvc':
              paymentStatus = 'requires_payment_method';
              errorMessage = 'Your card\'s security code is incorrect.';
              break;
            case 'processing_error':
              paymentStatus = 'requires_payment_method';
              errorMessage = 'An error occurred while processing your card.';
              break;
            case 'requires_authentication':
              paymentStatus = 'requires_action';
              errorMessage = 'Card requires authentication.';
              break;
            // 'success' card continues with default success status
          }
        }
      }

      // Mock successful payment response
      const mockPaymentIntent = {
        id: paymentIntentId || `pi_test_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
        object: 'payment_intent',
        amount: 5000, // Example: $50.00
        currency: 'usd',
        status: paymentStatus,
        payment_method: paymentMethodId || `pm_test_${Math.random().toString(36).substr(2, 9)}`,
        last_payment_error: errorMessage ? {
          code: 'card_declined',
          decline_code: 'generic_decline',
          doc_url: 'https://stripe.com/docs/error-codes/card-declined',
          message: errorMessage,
          type: 'card_error'
        } : null,
        charges: {
          object: 'list',
          data: [{
            id: `ch_test_${Math.random().toString(36).substr(2, 9)}`,
            object: 'charge',
            amount: 5000,
            currency: 'usd',
            status: paymentStatus === 'succeeded' ? 'succeeded' : 'failed',
            payment_method_details: {
              card: {
                brand: 'visa',
                last4: cardNumber ? cardNumber.slice(-4) : '4242',
                exp_month: 12,
                exp_year: new Date().getFullYear() + 1,
                country: 'US',
                funding: 'credit',
                network: 'visa'
              },
              type: 'card'
            },
            billing_details: {
              address: {
                city: 'San Francisco',
                country: 'US',
                line1: '510 Townsend St',
                line2: null,
                postal_code: '94103',
                state: 'CA'
              },
              email: 'test@example.com',
              name: 'Test Customer',
              phone: null
            }
          }]
        },
        client_secret: `pi_test_${Math.random().toString(36).substr(2, 20)}_secret_${Math.random().toString(36).substr(2, 20)}`,
        livemode: false,
        next_action: paymentStatus === 'requires_action' ? {
          type: 'use_stripe_sdk',
          use_stripe_sdk: {
            type: 'three_d_secure_redirect',
            stripe_js: 'https://hooks.stripe.com/redirect/authenticate/...',
            source: 'src_test_123'
          }
        } : null
      };

      console.log(`✅ Test Stripe Payment Status: ${paymentStatus.toUpperCase()}`);
      if (errorMessage) {
        console.log(`⚠️ Test Error: ${errorMessage}`);
      }

      return {
        success: paymentStatus === 'succeeded',
        paymentIntent: mockPaymentIntent,
        error: errorMessage
      };
    } catch (error) {
      console.error('❌ Stripe payment confirmation error:', error);
      return {
        success: false,
        error: error.message
      };
    }
  }

  // ========== STRIPE WEBHOOK HANDLER (TEST) ==========

  async handleStripeWebhook(payload, signature) {
    try {
      // For test mode, just log and process
      console.log('📩 Test Stripe Webhook Received:', payload.type);
      
      const event = payload;
      
      if (event.type === 'payment_intent.succeeded') {
        console.log('✅ Test Webhook: Payment succeeded');
        return { success: true, event: 'payment_intent.succeeded' };
      }
      
      if (event.type === 'payment_intent.payment_failed') {
        console.log('❌ Test Webhook: Payment failed');
        return { success: true, event: 'payment_intent.payment_failed' };
      }
      
      return { success: true, event: event.type };
    } catch (error) {
      console.error('❌ Stripe webhook error:', error);
      return { success: false, error: error.message };
    }
  }

  // ========== GET TEST CARD INFO ==========

  getTestCards() {
    return {
      ...this.testCards,
      instructions: 'Use these test card numbers for Stripe test mode. All other fields can be any valid future date and 3-digit CVC.'
    };
  }

  // ========== SIMULATE 3D SECURE ==========

  async simulate3DSecure(paymentIntentId) {
    try {
      // Mock 3D Secure simulation
      console.log('🔒 Simulating 3D Secure authentication...');
      
      // Simulate network delay
      await new Promise(resolve => setTimeout(resolve, 1500));
      
      return {
        success: true,
        paymentIntent: {
          id: paymentIntentId,
          status: 'succeeded',
          next_action: null
        }
      };
    } catch (error) {
      return {
        success: false,
        error: '3D Secure authentication failed'
      };
    }
  }

  // ========== REFUND (TEST MODE) ==========

  async createStripeRefund(paymentIntentId, amount = null) {
    try {
      console.log(`💰 Test Stripe Refund for: ${paymentIntentId}`);
      
      // Mock refund
      const mockRefund = {
        id: `re_test_${Math.random().toString(36).substr(2, 9)}`,
        object: 'refund',
        amount: amount || 5000,
        currency: 'usd',
        payment_intent: paymentIntentId,
        status: 'succeeded',
        created: Math.floor(Date.now() / 1000),
        balance_transaction: `txn_test_${Math.random().toString(36).substr(2, 9)}`
      };

      return {
        success: true,
        refund: mockRefund
      };
    } catch (error) {
      console.error('❌ Stripe refund error:', error);
      return {
        success: false,
        error: error.message
      };
    }
  }

  // ========== PAYMENT METHODS (TEST) ==========

  async getStripePaymentMethods(customerId = null) {
    try {
      // Mock payment methods for test
      const mockPaymentMethods = [
        {
          id: 'pm_card_visa',
          object: 'payment_method',
          card: {
            brand: 'visa',
            last4: '4242',
            exp_month: 12,
            exp_year: new Date().getFullYear() + 2
          },
          type: 'card'
        },
        {
          id: 'pm_card_mastercard',
          object: 'payment_method',
          card: {
            brand: 'mastercard',
            last4: '5555',
            exp_month: 10,
            exp_year: new Date().getFullYear() + 1
          },
          type: 'card'
        },
        {
          id: 'pm_card_amex',
          object: 'payment_method',
          card: {
            brand: 'american_express',
            last4: '0005',
            exp_month: 8,
            exp_year: new Date().getFullYear() + 3
          },
          type: 'card'
        }
      ];

      return {
        success: true,
        paymentMethods: mockPaymentMethods
      };
    } catch (error) {
      return {
        success: false,
        error: error.message
      };
    }
  }

  async verifyPayment(verificationData) {
  try {
    console.log('🔐 Verifying payment:', verificationData);
    // For test mode, simulate a successful verification
    await new Promise(resolve => setTimeout(resolve, 800)); // Simulate network delay
    
    return {
      success: true,
      message: 'Payment verified successfully (Test Mode)',
      order: {
        _id: verificationData.orderId,
        status: 'confirmed',
        payment: {
          status: 'completed',
          method: verificationData.paymentMethod || 'stripe'
        }
      }
    };
  } catch (error) {
    console.error('Payment verification error:', error);
    throw error;
  }
}

  // ========== CREATE PAYMENT METHOD (TEST) ==========

  async createStripePaymentMethod(cardDetails) {
    try {
      const { number, exp_month, exp_year, cvc } = cardDetails;
      
      console.log('💳 Creating test payment method...');
      console.log('📝 Card (last 4):', number.slice(-4));
      
      // Validate test card
      const isTestCard = Object.values(this.testCards).some(testCard => 
        number.replace(/\s/g, '') === testCard
      );

      if (!isTestCard && number.replace(/\s/g, '') !== '4242424242424242') {
        console.warn('⚠️ Using non-test card number in test mode');
      }

      const mockPaymentMethod = {
        id: `pm_test_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
        object: 'payment_method',
        card: {
          brand: this.getCardBrand(number),
          last4: number.slice(-4),
          exp_month: parseInt(exp_month),
          exp_year: parseInt(exp_year),
          country: 'US',
          funding: 'credit'
        },
        type: 'card',
        created: Math.floor(Date.now() / 1000),
        livemode: false
      };

      return {
        success: true,
        paymentMethod: mockPaymentMethod
      };
    } catch (error) {
      return {
        success: false,
        error: error.message
      };
    }
  }

  // ========== HELPER METHODS ==========

  getCardBrand(cardNumber) {
    const cleaned = cardNumber.replace(/\s/g, '');
    
    if (/^4/.test(cleaned)) return 'visa';
    if (/^5[1-5]/.test(cleaned)) return 'mastercard';
    if (/^3[47]/.test(cleaned)) return 'american_express';
    if (/^6(?:011|5)/.test(cleaned)) return 'discover';
    if (/^3(?:0[0-5]|[68])/.test(cleaned)) return 'diners_club';
    if (/^35/.test(cleaned)) return 'jcb';
    
    return 'unknown';
  }

  // ========== TEST MODE UTILITIES ==========

  async simulateNetworkDelay(ms = 1000) {
    await new Promise(resolve => setTimeout(resolve, ms));
  }

  generateTestReceipt(paymentIntent) {
    return {
      id: `receipt_${Date.now()}`,
      payment_intent: paymentIntent.id,
      amount: paymentIntent.amount,
      currency: paymentIntent.currency,
      status: paymentIntent.status,
      created: new Date().toISOString(),
      receipt_url: `https://dashboard.stripe.com/test/payments/${paymentIntent.id}`,
      hosted_invoice_url: `https://invoice.stripe.com/test/...`,
      invoice_pdf: `https://pay.stripe.com/test/invoice/.../pdf`
    };
  }
}

export default new PaymentService();