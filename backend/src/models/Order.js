import mongoose from 'mongoose';

const orderItemSchema = new mongoose.Schema({
  product: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Product',
    required: true
  },
  vendor: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  name: String,
  image: String,
  price: Number,
  quantity: Number,
  total: Number,
  status: {
    type: String,
    enum: ['pending', 'processing', 'shipped', 'delivered', 'cancelled'],
    default: 'pending'
  }
});

const addressSchema = new mongoose.Schema({
  fullName: String,
  addressLine1: String,
  addressLine2: String,
  city: String,
  state: String,
  postalCode: String,
  country: {
    type: String,
    default: 'Pakistan' // Changed to Pakistan
  },
  phone: String
});

const paymentSchema = new mongoose.Schema({
  method: String,
  status: {
    type: String,
    default: 'pending'
  },
  transactionId: String,
  paymentDetails: mongoose.Schema.Types.Mixed
});

const orderSchema = new mongoose.Schema({
  orderNumber: {
    type: String,
    unique: true,
    required: true
  },
  customer: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  items: [orderItemSchema],
  shippingAddress: addressSchema,
  billingAddress: addressSchema,
  payment: paymentSchema,
  subtotal: Number,
  shippingFee: Number,
  taxAmount: Number,
  totalAmount: Number,
  status: {
    type: String,
    default: 'pending'
  },
  trackingNumber: String,
  carrier: String,
  vendors: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  }],
  estimatedDelivery: Date,
  deliveredAt: Date,
  cancelledAt: Date,
  customerNotes: String,
  adminNotes: String,
  invoiceUrl: String,
  viewedByCustomer: {
    type: Boolean,
    default: false
  }
}, {
  timestamps: true
});

// ✅ NO pre-save middleware - handle everything in controller
const Order = mongoose.model('Order', orderSchema);

export default Order;