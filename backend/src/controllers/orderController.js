import Order from '../models/Order.js';
import Cart from '../models/Cart.js';
import Product from '../models/Product.js';
import User from '../models/User.js';
import mongoose from 'mongoose';
import { generateOrderInvoice } from '../utils/invoiceGenerator.js';
import emailService from '../services/emailService.js';
import asyncHandler from 'express-async-handler';


// @desc    Create new order from cart
// @route   POST /api/orders
// @access  Private
export const createOrder = asyncHandler(async (req, res) => {
  try {
    const { 
      shippingAddress, 
      billingAddress, 
      paymentMethod, 
      customerNotes 
    } = req.body;

    console.log('=== CREATE ORDER START ===');
    console.log('User:', req.user._id);
    console.log('Shipping Address:', shippingAddress);
    console.log('Payment Method:', paymentMethod);

    // Get user's cart with proper population
    const cart = await Cart.findOne({ user: req.user._id }).populate({
      path: 'items.product',
      populate: [
        {
          path: 'vendor',
          model: 'User',
          select: '_id name email storeName businessName'
        },
        {
          path: 'images',
          select: 'url isPrimary'
        }
      ]
    });

    if (!cart || cart.items.length === 0) {
      res.status(400);
      throw new Error('Your cart is empty');
    }

    console.log('Cart items:', cart.items.length);
    console.log('Cart items details:', JSON.stringify(cart.items, null, 2));

    // Check stock availability and validate prices
    const orderItems = [];
    const vendors = new Set();
    let subtotal = 0;
    let stockErrors = [];

    for (const cartItem of cart.items) {
      const product = cartItem.product;

      if (!product) {
        console.warn('Product not found for cart item:', cartItem);
        continue;
      }

      console.log(`Processing product: ${product.name}`);
      console.log(`Product vendor:`, product.vendor);
      console.log(`Vendor ID:`, product.vendor?._id);
      console.log(`Vendor details:`, JSON.stringify(product.vendor, null, 2));

      // Check stock
      if (product.quantity < cartItem.quantity) {
        stockErrors.push(`${product.name}: Only ${product.quantity} available (requested ${cartItem.quantity})`);
        continue;
      }

      // Get primary image
      const primaryImage = product.images?.find(img => img.isPrimary) || product.images?.[0];
      const imageUrl = primaryImage?.url || '/images/default-product.jpg';

      // Calculate item total
      const itemTotal = product.price * cartItem.quantity;

      // Extract vendor ID - multiple ways to get it
      let vendorId = null;
      
      if (product.vendor?._id) {
        vendorId = product.vendor._id;
      } else if (product.vendor) {
        vendorId = product.vendor; // Direct ObjectId
      } else if (product.vendorId) {
        vendorId = product.vendorId;
      } else {
        console.warn(`⚠️ No vendor found for product: ${product.name}`);
        // For testing, you can use a dummy vendor ID
        vendorId = new mongoose.Types.ObjectId('000000000000000000000000');
      }

      if (!vendorId) {
        console.error(`❌ Vendor ID is null for product: ${product.name}`);
        continue;
      }

      // Add to order items
      const orderItem = {
        product: product._id,
        vendor: vendorId,
        name: product.name,
        image: imageUrl,
        price: product.price,
        quantity: cartItem.quantity,
        total: itemTotal
      };

      console.log('Order item prepared:', orderItem);

      orderItems.push(orderItem);
      vendors.add(vendorId.toString());
      subtotal += itemTotal;
    }

    // Check if there were stock errors
    if (stockErrors.length > 0) {
      res.status(400);
      throw new Error(`Stock issues: ${stockErrors.join('; ')}`);
    }

    if (orderItems.length === 0) {
      res.status(400);
      throw new Error('No valid items in cart');
    }

    console.log('Order items prepared:', orderItems.length);
    console.log('Order items:', JSON.stringify(orderItems, null, 2));
    console.log('Vendors:', Array.from(vendors));

    // ✅ CALCULATE TOTALS IN CONTROLLER (not in middleware)
    const shippingFee = subtotal > 499 ? 0 : 99; // Free shipping over Rs. 499
    const taxAmount = subtotal * 0.18; // 18% GST for Pakistan
    const totalAmount = subtotal + shippingFee + taxAmount;

    console.log('Totals:', {
      subtotal,
      shippingFee,
      taxAmount,
      totalAmount
    });

    // ✅ Generate order number in controller
    const date = new Date();
    const year = date.getFullYear();
    const month = (date.getMonth() + 1).toString().padStart(2, '0');
    const day = date.getDate().toString().padStart(2, '0');
    const random = Math.floor(1000 + Math.random() * 9000);
    const orderNumber = `ORD-${year}${month}${day}-${random}`;

    console.log('Generated order number:', orderNumber);

    // ✅ Create order object with all calculated fields
    const orderData = {
      orderNumber,
      customer: req.user._id,
      items: orderItems,
      shippingAddress,
      billingAddress: billingAddress || shippingAddress,
      payment: {
        method: paymentMethod,
        status: paymentMethod === 'cod' ? 'pending' : 'completed'
      },
      subtotal,
      shippingFee,
      taxAmount,
      totalAmount,
      customerNotes: customerNotes || '',
      status: 'pending',
      vendors: Array.from(vendors).map(id => new mongoose.Types.ObjectId(id))
    };

    console.log('Creating order with data:', {
      orderNumber: orderData.orderNumber,
      items: orderData.items.length,
      total: orderData.totalAmount,
      vendors: orderData.vendors
    });

    // ✅ Create and save order WITHOUT middleware calculations
    console.log('Saving order...');
    const order = new Order(orderData);
    await order.save();
    console.log('✅ Order saved successfully:', order._id);

    // ✅ Reduce product quantities
    console.log('Reducing product quantities...');
    for (const item of orderItems) {
      await Product.findByIdAndUpdate(
        item.product,
        { $inc: { quantity: -item.quantity } },
        { new: true }
      );
      console.log(`Reduced stock for product ${item.product} by ${item.quantity}`);
    }

    // ✅ Clear cart
    console.log('Clearing cart...');
    await Cart.findOneAndUpdate(
      { user: req.user._id },
      { items: [], itemCount: 0, total: 0 }
    );
    console.log('Cart cleared');

    // ✅ Populate order for email and response
    console.log('Populating order...');
    const populatedOrder = await Order.findById(order._id)
      .populate({
        path: 'items.product',
        select: 'name images description'
      })
      .populate({
        path: 'vendors',
        select: 'name storeName email'
      })
      .populate('customer', 'name email');

    console.log('Order populated successfully');

    // ✅ ========== EMAIL SENDING STARTS HERE ==========
    console.log('\n📧 ========== EMAIL PROCESSING ==========');
    
    // 1. Send order confirmation email to customer
    try {
      const customer = {
        name: req.user.name,
        email: req.user.email
      };
      
      console.log('📤 Sending order confirmation to:', customer.email);
      await emailService.sendOrderConfirmationEmail(customer, populatedOrder);
      console.log('✅ Order confirmation email sent to customer');
    } catch (emailError) {
      console.warn('⚠️ Customer email failed:', emailError.message);
      // Don't fail the whole order if email fails
    }

    // 2. Send payment confirmation email (if payment is completed immediately)
    if (paymentMethod === 'cod' || paymentMethod === 'stripe') {
      try {
        const customer = {
          name: req.user.name,
          email: req.user.email
        };
        
        console.log('💰 Sending payment confirmation email...');
        await emailService.sendPaymentConfirmationEmail(customer, populatedOrder);
        console.log('✅ Payment confirmation email sent');
      } catch (paymentEmailError) {
        console.warn('⚠️ Payment email failed:', paymentEmailError.message);
      }
    }

    // 3. Send notifications to vendors
    console.log('\n📦 Sending vendor notifications...');
    for (const vendorId of Array.from(vendors)) {
      try {
        const vendor = await User.findById(vendorId);
        if (vendor && vendor.email) {
          console.log(`   📤 Notifying vendor: ${vendor.email}`);
          await emailService.sendVendorOrderNotification(vendor, populatedOrder);
          console.log(`   ✅ Vendor notified: ${vendor.email}`);
        }
      } catch (vendorEmailError) {
        console.warn(`   ⚠️ Vendor email failed for ${vendorId}:`, vendorEmailError.message);
      }
    }
    
    console.log('📧 ========== EMAIL PROCESSING COMPLETE ==========\n');
    // ✅ ========== EMAIL SENDING ENDS HERE ==========

    // ✅ Send response to frontend
    console.log('=== CREATE ORDER END ===');

    res.status(201).json({
      success: true,
      message: 'Order placed successfully',
      data: populatedOrder
    });

  } catch (error) {
    console.error('❌ Create order error:', error);
    console.error('Error stack:', error.stack);
    
    // Send appropriate error response
    res.status(error.statusCode || 500).json({
      success: false,
      message: error.message || 'Error creating order',
      error: process.env.NODE_ENV === 'development' ? error.stack : undefined
    });
  }
});

// @desc    Get user orders
// @route   GET /api/orders
// @access  Private
export const getMyOrders = asyncHandler(async (req, res) => {
  try {
    const orders = await Order.find({ customer: req.user._id })
      .sort({ createdAt: -1 })
      .populate({
        path: 'items.product',
        select: 'name images'
      })
      .populate({
        path: 'vendors',
        select: 'name storeName'
      });

    res.json({
      success: true,
      count: orders.length,
      data: orders
    });
  } catch (error) {
    console.error('Get my orders error:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching orders',
      error: error.message
    });
  }
});

// @desc    Get single order
// @route   GET /api/orders/:id
// @access  Private
export const getOrderById = asyncHandler(async (req, res) => {
  try {
    const order = await Order.findById(req.params.id)
      .populate({
        path: 'items.product',
        select: 'name images description'
      })
      .populate({
        path: 'vendors',
        select: 'name storeName email'
      })
      .populate('customer', 'name email phone');

    if (!order) {
      res.status(404);
      throw new Error('Order not found');
    }

    // Check authorization
    const isCustomer = order.customer._id.toString() === req.user._id.toString();
    const isVendor = order.vendors.some(v => v._id.toString() === req.user._id.toString());
    const isAdmin = req.user.role === 'admin';

    if (!isCustomer && !isVendor && !isAdmin) {
      res.status(403);
      throw new Error('Not authorized to view this order');
    }

    // Track viewing
    if (isCustomer) {
      order.viewedByCustomer = true;
      await order.save();
    }

    res.json({
      success: true,
      data: order
    });
  } catch (error) {
    console.error('Get order by ID error:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching order',
      error: error.message
    });
  }
});

// @desc    Get vendor orders
// @route   GET /api/orders/vendor/mine
// @access  Private (Vendor)
export const getVendorOrders = asyncHandler(async (req, res) => {
  try {
    const { status, page = 1, limit = 20 } = req.query;
    
    const query = { 
      'items.vendor': req.user._id 
    };
    
    if (status) {
      query.status = status;
    }

    const orders = await Order.find(query)
      .sort({ createdAt: -1 })
      .populate({
        path: 'customer',
        select: 'name email phone'
      })
      .skip((page - 1) * limit)
      .limit(parseInt(limit));

    const total = await Order.countDocuments(query);

    res.json({
      success: true,
      data: orders,
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        total,
        pages: Math.ceil(total / limit)
      }
    });
  } catch (error) {
    console.error('Get vendor orders error:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching vendor orders',
      error: error.message
    });
  }
});

// @desc    Update order status
// @route   PUT /api/orders/:id/status
// @access  Private (Vendor/Admin)
export const updateOrderStatus = asyncHandler(async (req, res) => {
  try {
    const { status, trackingNumber, carrier, adminNotes } = req.body;
    
    console.log('=== UPDATE ORDER STATUS START ===');
    console.log('Order ID:', req.params.id);
    console.log('User:', req.user._id, req.user.role);
    console.log('Current Status:', req.body.currentStatus);
    console.log('New Status:', status);
    console.log('Tracking:', trackingNumber);
    console.log('Carrier:', carrier);

    const order = await Order.findById(req.params.id);

    if (!order) {
      res.status(404);
      throw new Error('Order not found');
    }

    console.log('Order found. Current DB status:', order.status);

    // Check if user is vendor of items in this order or admin
    const isVendor = order.items.some(item => 
      item.vendor.toString() === req.user._id.toString()
    );
    const isAdmin = req.user.role === 'admin';

    if (!isVendor && !isAdmin) {
      res.status(403);
      throw new Error('Not authorized to update this order');
    }

    // ✅ FIX: Don't validate if status is the same (no actual change)
    if (status === order.status) {
      console.log('Status is the same, updating other fields only');
      
      // Update tracking/carrier if provided
      if (trackingNumber) {
        order.trackingNumber = trackingNumber;
      }
      
      if (carrier) {
        order.carrier = carrier;
      }
      
      if (adminNotes && isAdmin) {
        order.adminNotes = adminNotes;
      }
      
      await order.save();
      
      console.log('=== UPDATE ORDER STATUS END (NO STATUS CHANGE) ===');
      
      return res.json({
        success: true,
        message: 'Order details updated successfully',
        data: order
      });
    }

    // ✅ FIXED: Updated valid transitions with proper restrictions
    const validTransitions = {
      pending: ['confirmed', 'processing', 'cancelled'],
      confirmed: ['processing', 'shipped', 'cancelled'],
      processing: ['shipped', 'cancelled'],
      shipped: ['delivered', 'cancelled'],
      delivered: ['cancelled'], // Only admin can cancel delivered orders
      cancelled: [], // Can't change from cancelled once cancelled
      refunded: []
    };

    // Special case: Admin can override some restrictions
    if (isAdmin) {
      // Admin can change from cancelled to processing/shipped if needed
      if (order.status === 'cancelled' && ['processing', 'shipped', 'delivered'].includes(status)) {
        validTransitions.cancelled = ['processing', 'shipped', 'delivered'];
      }
      // Admin can change delivered status
      if (order.status === 'delivered' && ['shipped', 'processing'].includes(status)) {
        validTransitions.delivered = ['shipped', 'processing'];
      }
    }

    // Check if transition is valid
    if (!validTransitions[order.status]?.includes(status)) {
      console.error('Invalid transition:', {
        from: order.status,
        to: status,
        valid: validTransitions[order.status]
      });
      res.status(400);
      throw new Error(`Invalid status transition from ${order.status} to ${status}`);
    }

    console.log('Status transition validated successfully');

    // Handle cancellation logic
    if (status === 'cancelled') {
      console.log('Processing cancellation...');
      
      // Only allow cancellation if order hasn't been delivered yet OR admin is cancelling
      if (order.status === 'delivered' && !isAdmin) {
        res.status(400);
        throw new Error('Cannot cancel delivered order');
      }

      // Restore product stock if not already delivered
      if (order.status !== 'delivered') {
        console.log('Restoring stock for items...');
        for (const item of order.items) {
          // Only restore stock for items belonging to this vendor
          if (item.vendor.toString() === req.user._id.toString() || isAdmin) {
            await Product.findByIdAndUpdate(
              item.product,
              { $inc: { quantity: item.quantity } },
              { new: true }
            );
            console.log(`Restored stock for product ${item.product} by ${item.quantity}`);
          }
        }
      }

      // Update payment status for cancelled orders
      if (order.payment.status === 'completed') {
        order.payment.status = 'refunded';
        order.refundedAt = new Date();
        
        // If admin, add refund notes
        if (isAdmin && adminNotes) {
          order.refundNotes = adminNotes;
        }
      }

      // Set cancellation details
      order.cancelledAt = new Date();
      order.cancelledBy = req.user._id;
      order.cancellationReason = adminNotes || (isVendor ? 'Vendor cancelled' : 'Customer cancelled');
      
      console.log('Order cancelled successfully');
    }

    // Handle uncancellation (admin only)
    if (order.status === 'cancelled' && status !== 'cancelled' && isAdmin) {
      console.log('Processing uncancellation (admin override)...');
      
      // Deduct stock again when uncancelling
      for (const item of order.items) {
        await Product.findByIdAndUpdate(
          item.product,
          { $inc: { quantity: -item.quantity } },
          { new: true }
        );
        console.log(`Deducted stock for product ${item.product} by ${item.quantity}`);
      }
      
      // Clear cancellation details
      order.cancelledAt = null;
      order.cancelledBy = null;
      order.cancellationReason = '';
      
      // Reset payment status if it was refunded
      if (order.payment.status === 'refunded') {
        order.payment.status = 'pending';
        order.refundedAt = null;
      }
    }

    // Update order status
    const oldStatus = order.status;
    order.status = status;
    
    if (trackingNumber) {
      order.trackingNumber = trackingNumber;
    }
    
    if (carrier) {
      order.carrier = carrier;
    }
    
    if (adminNotes && isAdmin) {
      order.adminNotes = adminNotes;
    }

    // Add status history
    if (!order.statusHistory) {
      order.statusHistory = [];
    }
    
    order.statusHistory.push({
      status: status,
      updatedBy: req.user._id,
      updatedAt: new Date(),
      notes: adminNotes || '',
      trackingNumber: trackingNumber || '',
      carrier: carrier || '',
      role: req.user.role,
      fromStatus: oldStatus
    });

    // ✅ Special handling for delivered status - WITH DELIVERY SUCCESS EMAIL
    if (status === 'delivered') {
      order.deliveredAt = new Date();
      order.payment.status = 'completed';
      console.log('Order marked as delivered');
    }

    // Mark as viewed by vendor if vendor is updating
    if (isVendor) {
      if (!order.viewedByVendors) {
        order.viewedByVendors = [];
      }
      
      const vendorViewIndex = order.viewedByVendors.findIndex(
        v => v.vendor.toString() === req.user._id.toString()
      );
      
      if (vendorViewIndex === -1) {
        order.viewedByVendors.push({
          vendor: req.user._id,
          viewedAt: new Date()
        });
      } else {
        order.viewedByVendors[vendorViewIndex].viewedAt = new Date();
      }
    }

    await order.save();
    console.log('Order saved successfully');

    // ✅ Send status update email to customer
    if (order.customer.toString() !== req.user._id.toString()) {
      const customer = await User.findById(order.customer);
      if (customer) {
        try {
          console.log(`Sending status update email to customer: ${customer.email}`);
          await emailService.sendOrderStatusUpdateEmail(customer, order, req.user.name);
          console.log(`Status update email sent to customer: ${customer.email}`);
        } catch (emailError) {
          console.warn('Failed to send status update email:', emailError.message);
        }
      }
    }

    // ✅ Send delivery success email if order was delivered
    if (status === 'delivered') {
      const customer = await User.findById(order.customer);
      if (customer) {
        try {
          console.log(`Sending delivery success email to customer: ${customer.email}`);
          
          // Try to get vendor/store information for personalized email
          let vendorStore = null;
          if (order.vendors && order.vendors.length > 0) {
            // Get the first vendor (or primary vendor)
            const vendorId = order.vendors[0];
            vendorStore = await User.findById(vendorId).select('name storeName email');
          }
          
          // Send the delivery success email
          await emailService.sendDeliverySuccessEmail(customer, order, vendorStore);
          console.log(`Delivery success email sent to customer: ${customer.email}`);
          
        } catch (deliveryEmailError) {
          console.warn('Failed to send delivery success email:', deliveryEmailError.message);
        }
      }
    }

    // ✅ Send cancellation email if order was cancelled
    if (status === 'cancelled') {
      const customer = await User.findById(order.customer);
      if (customer) {
        try {
          console.log(`Sending cancellation email to customer: ${customer.email}`);
          await emailService.sendOrderCancellationEmail(customer, order);
          console.log(`Cancellation email sent to customer: ${customer.email}`);
        } catch (emailError) {
          console.warn('Failed to send cancellation email:', emailError.message);
        }
      }
    }

    // ✅ Send payment confirmation email if payment is completed
    if (status === 'delivered' && order.payment.status === 'completed') {
      const customer = await User.findById(order.customer);
      if (customer) {
        try {
          console.log(`Sending payment confirmation email to customer: ${customer.email}`);
          await emailService.sendPaymentConfirmationEmail(customer, order);
          console.log(`Payment confirmation email sent to customer: ${customer.email}`);
        } catch (paymentEmailError) {
          console.warn('Failed to send payment confirmation email:', paymentEmailError.message);
        }
      }
    }

    console.log('=== UPDATE ORDER STATUS END ===');

    res.json({
      success: true,
      message: 'Order status updated successfully',
      data: order
    });
  } catch (error) {
    console.error('Update order status error:', error);
    res.status(500).json({
      success: false,
      message: error.message || 'Error updating order status',
      error: process.env.NODE_ENV === 'development' ? error.stack : undefined
    });
  }
});

// @desc    Cancel order (Customer initiated)
// @route   POST /api/orders/:id/cancel-customer
// @access  Private
export const cancelOrderCustomer = asyncHandler(async (req, res) => {
  try {
    const order = await Order.findById(req.params.id);
    
    if (!order) {
      res.status(404);
      throw new Error('Order not found');
    }

    // Check authorization - only customer who placed the order
    if (order.customer.toString() !== req.user._id.toString()) {
      res.status(403);
      throw new Error('Not authorized to cancel this order');
    }

    // Check if order can be cancelled by customer
    const customerCancellableStatuses = ['pending', 'confirmed'];
    if (!customerCancellableStatuses.includes(order.status)) {
      res.status(400);
      throw new Error(`Order cannot be cancelled in ${order.status} status. Please contact support.`);
    }

    // Restore product stock
    for (const item of order.items) {
      await Product.findByIdAndUpdate(
        item.product,
        { $inc: { quantity: item.quantity } },
        { new: true }
      );
    }

    // Update order status
    order.status = 'cancelled';
    order.cancelledAt = new Date();
    order.cancelledBy = req.user._id;
    order.cancellationReason = req.body.reason || 'Customer cancelled';
    
    if (order.payment.status === 'completed') {
      order.payment.status = 'refunded';
      order.refundedAt = new Date();
    }
    
    // Add to status history
    if (!order.statusHistory) {
      order.statusHistory = [];
    }
    
    order.statusHistory.push({
      status: 'cancelled',
      updatedBy: req.user._id,
      updatedAt: new Date(),
      notes: req.body.reason || 'Customer requested cancellation',
      role: 'customer'
    });

    await order.save();

    // Send cancellation email
    const customer = await User.findById(order.customer);
    if (customer) {
      await emailService.sendOrderCancellationEmail(customer, order);
    }

    // Notify vendors about cancellation
    for (const vendorId of order.vendors) {
      try {
        const vendor = await User.findById(vendorId);
        if (vendor && vendor.email) {
          await emailService.sendVendorOrderCancellationNotification(vendor, order);
        }
      } catch (vendorEmailError) {
        console.warn(`Vendor notification failed:`, vendorEmailError.message);
      }
    }

    res.json({
      success: true,
      message: 'Order cancelled successfully',
      data: order
    });
  } catch (error) {
    console.error('Cancel order error:', error);
    res.status(500).json({
      success: false,
      message: 'Error cancelling order',
      error: error.message
    });
  }
});

// @desc    Cancel order
// @route   POST /api/orders/:id/cancel
// @access  Private
export const cancelOrder = asyncHandler(async (req, res) => {
  try {
    const order = await Order.findById(req.params.id);
    
    if (!order) {
      res.status(404);
      throw new Error('Order not found');
    }

    // Check authorization
    const isCustomer = order.customer.toString() === req.user._id.toString();
    const isAdmin = req.user.role === 'admin';

    if (!isCustomer && !isAdmin) {
      res.status(403);
      throw new Error('Not authorized to cancel this order');
    }

    // Check if order can be cancelled
    const cancellableStatuses = ['pending', 'confirmed'];
    if (!cancellableStatuses.includes(order.status)) {
      res.status(400);
      throw new Error(`Order cannot be cancelled in ${order.status} status`);
    }

    // Restore product stock
    for (const item of order.items) {
      await Product.findByIdAndUpdate(
        item.product,
        { $inc: { quantity: item.quantity } },
        { new: true }
      );
    }

    order.status = 'cancelled';
    order.cancelledAt = new Date();
    
    if (order.payment.status === 'completed') {
      order.payment.status = 'refunded';
    }
    
    await order.save();

    // Send cancellation email
    const customer = await User.findById(order.customer);
    if (customer) {
      await emailService.sendOrderCancellationEmail(customer, order);
    }

    res.json({
      success: true,
      message: 'Order cancelled successfully',
      data: order
    });
  } catch (error) {
    console.error('Cancel order error:', error);
    res.status(500).json({
      success: false,
      message: 'Error cancelling order',
      error: error.message
    });
  }
});

// @desc    Process payment webhook
// @route   POST /api/orders/payment/webhook
// @access  Public (called by payment provider)
export const processPaymentWebhook = asyncHandler(async (req, res) => {
  try {
    const { event, data } = req.body;
    
    // Verify webhook signature (implementation depends on payment provider)
    // For now, we'll trust the webhook
    
    if (event === 'payment.completed') {
      const order = await Order.findOne({ 'payment.transactionId': data.transactionId });
      
      if (order) {
        order.payment.status = 'completed';
        order.status = 'confirmed';
        await order.save();
        
        // Send payment confirmation email
        const customer = await User.findById(order.customer);
        if (customer) {
          await emailService.sendPaymentConfirmationEmail(customer, order);
        }
      }
    }

    res.json({ received: true });
  } catch (error) {
    console.error('Payment webhook error:', error);
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

// @desc    Get order statistics
// @route   GET /api/orders/stats
// @access  Private (Admin/Vendor)
export const getOrderStats = asyncHandler(async (req, res) => {
  try {
    const { startDate, endDate } = req.query;
    
    let matchQuery = {};
    
    // Vendor-specific stats
    if (req.user.role === 'vendor') {
      matchQuery = { 'items.vendor': req.user._id };
    }
    
    // Date range
    if (startDate || endDate) {
      matchQuery.createdAt = {};
      if (startDate) matchQuery.createdAt.$gte = new Date(startDate);
      if (endDate) matchQuery.createdAt.$lte = new Date(endDate);
    }

    const stats = await Order.aggregate([
      { $match: matchQuery },
      {
        $group: {
          _id: null,
          totalOrders: { $sum: 1 },
          totalRevenue: { $sum: '$totalAmount' },
          pendingOrders: {
            $sum: { $cond: [{ $eq: ['$status', 'pending'] }, 1, 0] }
          },
          completedOrders: {
            $sum: { $cond: [{ $eq: ['$status', 'delivered'] }, 1, 0] }
          },
          cancelledOrders: {
            $sum: { $cond: [{ $eq: ['$status', 'cancelled'] }, 1, 0] }
          },
          averageOrderValue: { $avg: '$totalAmount' }
        }
      }
    ]);

    // Monthly stats
    const monthlyStats = await Order.aggregate([
      { $match: matchQuery },
      {
        $group: {
          _id: {
            year: { $year: '$createdAt' },
            month: { $month: '$createdAt' }
          },
          orders: { $sum: 1 },
          revenue: { $sum: '$totalAmount' }
        }
      },
      { $sort: { '_id.year': -1, '_id.month': -1 } },
      { $limit: 12 }
    ]);

    res.json({
      success: true,
      data: {
        ...stats[0] || {},
        monthlyStats
      }
    });
  } catch (error) {
    console.error('Get order stats error:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching order statistics',
      error: error.message
    });
  }
});

// @desc    Update order item status (vendor specific)
// @route   PUT /api/orders/:id/items/:itemId/status
// @access  Private (Vendor)
export const updateOrderItemStatus = asyncHandler(async (req, res) => {
  try {
    const { status } = req.body;
    
    const order = await Order.findById(req.params.id);
    
    if (!order) {
      res.status(404);
      throw new Error('Order not found');
    }

    const item = order.items.id(req.params.itemId);
    
    if (!item) {
      res.status(404);
      throw new Error('Order item not found');
    }

    // Check if user is the vendor of this item
    if (item.vendor.toString() !== req.user._id.toString()) {
      res.status(403);
      throw new Error('Not authorized to update this item');
    }

    item.status = status;
    await order.save();

    res.json({
      success: true,
      message: 'Item status updated successfully',
      data: item
    });
  } catch (error) {
    console.error('Update order item status error:', error);
    res.status(500).json({
      success: false,
      message: 'Error updating item status',
      error: error.message
    });
  }
});