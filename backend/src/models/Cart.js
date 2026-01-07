import mongoose from 'mongoose';

const cartItemSchema = new mongoose.Schema({
  product: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Product',
    required: true
  },
  quantity: {
    type: Number,
    required: true,
    min: 1,
    default: 1
  },
  priceAtAddition: {
    type: Number,
    required: true
  },
  vendor: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  }
}, {
  timestamps: true
});

const cartSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
    unique: true
  },
  items: [cartItemSchema],
  total: {
    type: Number,
    default: 0
  },
  itemCount: {
    type: Number,
    default: 0
  }
}, {
  timestamps: true
});

// ✅ FIXED: Instance methods for cart operations
cartSchema.methods.updateItemQuantity = async function(productId, quantity) {
  try {
    const itemIndex = this.items.findIndex(item => 
      item.product.toString() === productId.toString()
    );
    
    if (itemIndex === -1) {
      throw new Error('Item not found in cart');
    }
    
    if (quantity <= 0) {
      // Remove item if quantity is 0
      this.items.splice(itemIndex, 1);
    } else {
      // Update quantity
      this.items[itemIndex].quantity = quantity;
    }
    
    // Recalculate totals
    this.calculateTotals();
    
    await this.save();
    return this;
  } catch (error) {
    throw error;
  }
};

cartSchema.methods.removeItemFromCart = async function(itemId) {
  try {
    // Remove item by cart item ID (not product ID)
    this.items = this.items.filter(item => 
      item._id.toString() !== itemId.toString()
    );
    
    // Recalculate totals
    this.calculateTotals();
    
    await this.save();
    return this;
  } catch (error) {
    throw error;
  }
};

// ✅ FIXED: Helper method to calculate totals
cartSchema.methods.calculateTotals = function() {
  let itemCount = 0;
  let total = 0;
  
  this.items.forEach(item => {
    const price = item.priceAtAddition || 0;
    const quantity = item.quantity || 0;
    itemCount += quantity;
    total += price * quantity;
  });
  
  this.itemCount = itemCount;
  this.total = parseFloat(total.toFixed(2));
  
  return this;
};

// ✅ FIXED: Pre-save middleware - SIMPLIFIED VERSION
cartSchema.pre('save', function() {
  // Only calculate totals if items were modified
  if (this.isModified('items')) {
    this.calculateTotals();
  }
});

const Cart = mongoose.model('Cart', cartSchema);
export default Cart;