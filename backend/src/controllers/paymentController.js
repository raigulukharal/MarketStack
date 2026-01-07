import asyncHandler from 'express-async-handler';
import Order from '../models/Order.js';
import User from '../models/User.js';

// @desc    Create Stripe payment intent
// @route   POST /api/payments/stripe/create-payment-intent
// @access  Private
export const createStripePaymentIntent = asyncHandler(async (req, res) => {
  try {
    const { orderId, amount, currency = 'inr' } = req.body;

    console.log('💳 Creating Stripe payment intent for order:', orderId);
    console.log('💰 Amount:', amount, currency);

    // Find the order
    const order = await Order.findById(orderId);
    if (!order) {
      res.status(404);
      throw new Error('Order not found');
    }

    // Check if user owns this order
    if (order.customer.toString() !== req.user._id.toString()) {
      res.status(403);
      throw new Error('Not authorized to pay for this order');
    }

    // Check if order is already paid
    if (order.payment.status === 'completed') {
      res.status(400);
      throw new Error('Order is already paid');
    }

    // For test mode, generate mock payment intent
    const mockPaymentIntent = {
      id: `pi_test_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      object: 'payment_intent',
      amount: Math.round(amount * 100), // Convert to paisa
      currency: currency.toLowerCase(),
      status: 'requires_payment_method',
      client_secret: `pi_test_${Math.random().toString(36).substr(2, 20)}_secret_${Math.random().toString(36).substr(2, 20)}`,
      metadata: {
        orderId: orderId,
        userId: req.user._id.toString(),
        test_mode: 'true'
      },
      created: Math.floor(Date.now() / 1000),
      livemode: false,
      payment_method_types: ['card'],
      capture_method: 'automatic',
      confirmation_method: 'automatic',
      last_payment_error: null
    };

    console.log('✅ Mock payment intent created:', mockPaymentIntent.id);

    res.json({
      success: true,
      data: mockPaymentIntent,
      testCards: {
        success: '4242424242424242',
        requires_authentication: '4000002760003184',
        decline: '4000000000000002',
        insufficient_funds: '4000000000009995',
        lost_card: '4000000000009987',
        stolen_card: '4000000000009979',
        expired_card: '4000000000000069',
        incorrect_cvc: '4000000000000127',
        processing_error: '4000000000000119',
        instructions: 'Use these test cards. Any future expiry date and any 3-digit CVC.'
      }
    });

  } catch (error) {
    console.error('❌ Create payment intent error:', error);
    res.status(500).json({
      success: false,
      message: error.message || 'Error creating payment intent',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
});

// @desc    Confirm Stripe payment
// @route   POST /api/payments/stripe/confirm
// @access  Private
export const confirmStripePayment = asyncHandler(async (req, res) => {
  try {
    const { paymentIntentId, orderId, paymentMethod = 'stripe' } = req.body;

    console.log('✅ Confirming payment:', paymentIntentId);
    console.log('📦 Order ID:', orderId);
    console.log('💳 Payment Method:', paymentMethod);

    // Find the order
    const order = await Order.findById(orderId);
    if (!order) {
      res.status(404);
      throw new Error('Order not found');
    }

    // Check if user owns this order
    if (order.customer.toString() !== req.user._id.toString()) {
      res.status(403);
      throw new Error('Not authorized to update this order');
    }

    // Handle different payment methods
    if (paymentMethod === 'cod') {
      // For COD, just mark as pending
      order.payment.method = 'cod';
      order.payment.status = 'pending';
      order.status = 'confirmed';
    } else if (paymentMethod === 'stripe') {
      // For Stripe, mark as completed
      order.payment.method = 'stripe';
      order.payment.status = 'completed';
      order.payment.transactionId = paymentIntentId;
      order.status = 'confirmed';
    } else {
      res.status(400);
      throw new Error('Invalid payment method');
    }
    
    await order.save();

    console.log('✅ Order payment confirmed:', order._id);
    console.log('📊 Order status:', order.status);
    console.log('💰 Payment status:', order.payment.status);

    // Get populated order for response
    const populatedOrder = await Order.findById(order._id)
      .populate({
        path: 'items.product',
        select: 'name images'
      })
      .populate('customer', 'name email');

    res.json({
      success: true,
      message: 'Payment confirmed successfully',
      data: populatedOrder
    });

  } catch (error) {
    console.error('❌ Confirm payment error:', error);
    res.status(500).json({
      success: false,
      message: error.message || 'Error confirming payment',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
});

// @desc    Get payment intent status
// @route   GET /api/payments/stripe/payment-intent/:id
// @access  Private
export const getPaymentIntentStatus = asyncHandler(async (req, res) => {
  try {
    const { id } = req.params;

    // For test mode, return mock status
    const mockStatus = {
      id: id,
      status: 'succeeded',
      amount: 10000,
      currency: 'inr',
      created: Math.floor(Date.now() / 1000)
    };

    res.json({
      success: true,
      data: mockStatus
    });
  } catch (error) {
    console.error('Get payment intent status error:', error);
    res.status(500).json({
      success: false,
      message: error.message || 'Error fetching payment status'
    });
  }
});

// @desc    Get test cards for development
// @route   GET /api/payments/stripe/test-cards
// @access  Private
export const getTestCards = asyncHandler(async (req, res) => {
  try {
    const testCards = {
      success: '4242424242424242',
      requires_authentication: '4000002760003184',
      decline: '4000000000000002',
      insufficient_funds: '4000000000009995',
      lost_card: '4000000000009987',
      stolen_card: '4000000000009979',
      expired_card: '4000000000000069',
      incorrect_cvc: '4000000000000127',
      processing_error: '4000000000000119',
      instructions: 'Use these test card numbers for Stripe test mode. All other fields can be any valid future date and 3-digit CVC.'
    };

    res.json({
      success: true,
      data: testCards
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
});

// @desc    Create Stripe refund
// @route   POST /api/payments/stripe/refund
// @access  Private (Admin/Vendor)
export const createStripeRefund = asyncHandler(async (req, res) => {
  try {
    const { paymentIntentId, amount, reason } = req.body;

    console.log(`💰 Creating refund for: ${paymentIntentId}`);

    // Mock refund response
    const mockRefund = {
      id: `re_test_${Math.random().toString(36).substr(2, 9)}`,
      object: 'refund',
      amount: amount || 5000,
      currency: 'inr',
      payment_intent: paymentIntentId,
      status: 'succeeded',
      created: Math.floor(Date.now() / 1000),
      reason: reason || 'requested_by_customer'
    };

    res.json({
      success: true,
      data: mockRefund
    });
  } catch (error) {
    console.error('Refund error:', error);
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
});

// @desc    Handle Stripe webhook
// @route   POST /api/payments/stripe/webhook
// @access  Public
export const handleStripeWebhook = asyncHandler(async (req, res) => {
  try {
    const sig = req.headers['stripe-signature'];
    const payload = req.body;

    console.log('📩 Stripe webhook received:', payload.type);

    // For test mode, just log the event
    if (payload.type === 'payment_intent.succeeded') {
      console.log('✅ Webhook: Payment succeeded');
    } else if (payload.type === 'payment_intent.payment_failed') {
      console.log('❌ Webhook: Payment failed');
    }

    res.json({ received: true });
  } catch (error) {
    console.error('Webhook error:', error);
    res.status(400).json({
      success: false,
      error: error.message
    });
  }
});