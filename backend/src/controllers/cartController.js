import Cart from '../models/Cart.js';
import Product from '../models/Product.js';
import asyncHandler from 'express-async-handler';

// Helper function to calculate cart totals
const calculateCartTotals = (items) => {
  let itemCount = 0;
  let total = 0;
  
  for (const item of items) {
    const price = item.priceAtAddition || 0;
    itemCount += item.quantity;
    total += price * item.quantity;
  }
  
  return {
    itemCount,
    total: parseFloat(total.toFixed(2))
  };
};

// @desc    Get user's cart
// @route   GET /api/cart
// @access  Private
export const getCart = asyncHandler(async (req, res) => {
  try {
    console.log('GET CART for user:', req.user._id);
    
    let cart = await Cart.findOne({ user: req.user._id });
    
    if (!cart) {
      console.log('Cart not found, creating new...');
      cart = await Cart.create({
        user: req.user._id,
        items: [],
        total: 0,
        itemCount: 0
      });
    }
    
    // Populate product details
    const populatedCart = await Cart.findById(cart._id)
      .populate({
        path: 'items.product',
        select: 'name price images slug quantity vendor',
        populate: {
          path: 'vendor',
          select: 'name storeName'
        }
      })
      .populate('items.vendor', 'name storeName');
    
    console.log('Cart retrieved:', {
      id: populatedCart._id,
      items: populatedCart.items.length,
      total: populatedCart.total
    });
    
    res.json({
      success: true,
      data: populatedCart
    });
    
  } catch (error) {
    console.error('Get cart error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to get cart',
      error: error.message
    });
  }
});

// @desc    Add item to cart
// @route   POST /api/cart/add
// @access  Private
export const addToCart = asyncHandler(async (req, res) => {
  console.log('ADD TO CART:', req.body);
  
  if (!req.user) {
    return res.status(401).json({
      success: false,
      message: 'Authentication required'
    });
  }

  const { productId, quantity = 1 } = req.body;

  if (!productId) {
    return res.status(400).json({
      success: false,
      message: 'Product ID is required'
    });
  }

  try {
    // Find product
    const product = await Product.findById(productId);
    
    if (!product) {
      return res.status(404).json({
        success: false,
        message: 'Product not found'
      });
    }

    if (product.quantity < quantity) {
      return res.status(400).json({
        success: false,
        message: `Only ${product.quantity} items available`
      });
    }

    // Find or create cart
    let cart = await Cart.findOne({ user: req.user._id });
    
    if (!cart) {
      console.log('Creating new cart...');
      cart = new Cart({
        user: req.user._id,
        items: []
      });
    }

    // Check if item already exists
    const itemIndex = cart.items.findIndex(item => 
      item.product.toString() === productId.toString()
    );

    if (itemIndex > -1) {
      // Update existing item
      cart.items[itemIndex].quantity += quantity;
      console.log('Updated existing item');
    } else {
      // Add new item
      cart.items.push({
        product: product._id,
        quantity: quantity,
        priceAtAddition: product.price,
        vendor: product.vendor?._id || product.vendor
      });
      console.log('Added new item');
    }

    // ✅ MANUAL CALCULATION (no hooks)
    const totals = calculateCartTotals(cart.items);
    cart.itemCount = totals.itemCount;
    cart.total = totals.total;

    // Save cart
    await cart.save();
    console.log('✅ Cart saved:', {
      id: cart._id,
      items: cart.items.length,
      total: cart.total
    });

    // Get populated cart for response
    const populatedCart = await Cart.findById(cart._id)
      .populate({
        path: 'items.product',
        select: 'name price images slug vendor quantity'
      })
      .populate('items.vendor', 'name storeName');

    res.json({
      success: true,
      message: 'Product added to cart',
      data: populatedCart
    });

  } catch (error) {
    console.error('Add to cart error:', error);
    res.status(500).json({
      success: false,
      message: error.message || 'Failed to add to cart'
    });
  }
});

// @desc    Update cart item quantity
// @route   PUT /api/cart/:itemId
// @access  Private
export const updateCartItem = asyncHandler(async (req, res) => {
  const { quantity } = req.body;
  const { itemId } = req.params;

  console.log('UPDATE CART ITEM (Server):', { itemId, quantity });

  if (quantity === undefined || quantity < 0) {
    return res.status(400).json({
      success: false,
      message: 'Valid quantity is required'
    });
  }

  try {
    const cart = await Cart.findOne({ user: req.user._id });
    
    if (!cart) {
      return res.status(404).json({
        success: false,
        message: 'Cart not found'
      });
    }

    // Find the item by cart item ID
    const cartItem = cart.items.find(
      item => item._id.toString() === itemId.toString()
    );

    if (!cartItem) {
      return res.status(404).json({
        success: false,
        message: 'Item not found in cart'
      });
    }

    // Check product availability if quantity > 0
    if (quantity > 0) {
      const product = await Product.findById(cartItem.product);
      if (!product) {
        return res.status(404).json({
          success: false,
          message: 'Product not found'
        });
      }

      if (product.quantity < quantity) {
        return res.status(400).json({
          success: false,
          message: `Only ${product.quantity} items available`
        });
      }
    }

    // ✅ FIXED: Use instance method to update quantity
    if (quantity === 0) {
      await cart.removeItemFromCart(itemId);
    } else {
      // Update the quantity directly
      cartItem.quantity = quantity;
      cart.calculateTotals(); // Recalculate
      await cart.save();
    }

    // Get populated cart for response
    const populatedCart = await Cart.findById(cart._id)
      .populate({
        path: 'items.product',
        select: 'name price images slug vendor quantity',
        populate: {
          path: 'vendor',
          select: 'name storeName'
        }
      })
      .populate('items.vendor', 'name storeName');

    console.log('✅ Cart updated successfully:', {
      cartId: cart._id,
      items: cart.items.length,
      total: cart.total
    });

    res.json({
      success: true,
      message: quantity === 0 ? 'Item removed from cart' : 'Cart updated',
      data: populatedCart,
    });

  } catch (error) {
    console.error('❌ Update cart item error:', error);
    res.status(500).json({
      success: false,
      message: error.message || 'Failed to update cart'
    });
  }
});

// @desc    Remove item from cart
// @route   DELETE /api/cart/:itemId
// @access  Private
export const removeFromCart = asyncHandler(async (req, res) => {
  const { itemId } = req.params;

  console.log('REMOVE FROM CART (Server):', itemId);

  try {
    // Find the cart
    const cart = await Cart.findOne({ user: req.user._id });
    
    if (!cart) {
      return res.status(404).json({
        success: false,
        message: 'Cart not found'
      });
    }

    // ✅ FIXED: Use the instance method OR manual removal
    // Option 1: Using the instance method
    await cart.removeItemFromCart(itemId);
    
    // Option 2: Manual removal (alternative)
    /*
    const initialLength = cart.items.length;
    cart.items = cart.items.filter(item => 
      item._id.toString() !== itemId.toString()
    );
    
    if (cart.items.length === initialLength) {
      return res.status(404).json({
        success: false,
        message: 'Item not found in cart'
      });
    }
    
    // Manually calculate totals
    let itemCount = 0;
    let total = 0;
    
    cart.items.forEach(item => {
      const price = item.priceAtAddition || 0;
      itemCount += item.quantity;
      total += price * item.quantity;
    });
    
    cart.itemCount = itemCount;
    cart.total = parseFloat(total.toFixed(2));
    
    await cart.save();
    */

    // Get populated cart for response
    const populatedCart = await Cart.findById(cart._id)
      .populate({
        path: 'items.product',
        select: 'name price images slug vendor quantity',
        populate: {
          path: 'vendor',
          select: 'name storeName'
        }
      })
      .populate('items.vendor', 'name storeName');

    console.log('✅ Item removed from cart successfully:', {
      cartId: cart._id,
      remainingItems: cart.items.length,
      total: cart.total
    });

    res.json({
      success: true,
      message: 'Item removed from cart',
      data: populatedCart,
    });

  } catch (error) {
    console.error('❌ Remove from cart error:', error);
    res.status(500).json({
      success: false,
      message: error.message || 'Failed to remove item from cart'
    });
  }
});

// @desc    Clear cart
// @route   POST /api/cart/clear
// @access  Private
export const clearCart = asyncHandler(async (req, res) => {
  try {
    const cart = await Cart.findOne({ user: req.user._id });
    
    if (!cart) {
      return res.json({
        success: true,
        message: 'Cart is already empty',
        data: { items: [], total: 0, itemCount: 0 }
      });
    }

    cart.items = [];
    cart.total = 0;
    cart.itemCount = 0;
    
    await cart.save();
    
    res.json({
      success: true,
      message: 'Cart cleared successfully',
      data: cart
    });
    
  } catch (error) {
    console.error('Clear cart error:', error);
    res.status(500).json({
      success: false,
      message: error.message || 'Failed to clear cart'
    });
  }
});


export const syncLocalCart = asyncHandler(async (req, res) => {
  console.log('=== SYNC LOCAL CART ===');
  
  if (!req.user) {
    return res.status(401).json({
      success: false,
      message: 'Authentication required'
    });
  }

  const { localCart } = req.body;
  
  if (!localCart || !localCart.items) {
    return res.status(400).json({
      success: false,
      message: 'Local cart data is required'
    });
  }

  try {
    // Find or create cart
    let cart = await Cart.findOne({ user: req.user._id });
    
    if (!cart) {
      console.log('Creating new cart for sync...');
      cart = new Cart({
        user: req.user._id,
        items: []
      });
    }

    console.log('Syncing', localCart.items.length, 'items...');
    
    // Simple sync logic WITHOUT using instance methods
    for (const localItem of localCart.items) {
      if (!localItem.product || !localItem.product._id) {
        console.warn('Skipping invalid item');
        continue;
      }
      
      const productId = localItem.product._id;
      const existingIndex = cart.items.findIndex(item => 
        item.product.toString() === productId.toString()
      );
      
      if (existingIndex > -1) {
        // Merge quantities
        cart.items[existingIndex].quantity += (localItem.quantity || 1);
      } else {
        // Find product to get price
        const product = await Product.findById(productId);
        if (!product) continue;
        
        cart.items.push({
          product: productId,
          quantity: localItem.quantity || 1,
          priceAtAddition: product.price,
          vendor: product.vendor
        });
      }
    }
    
    // ✅ MANUAL CALCULATION (no hooks)
    let itemCount = 0;
    let total = 0;
    
    for (const item of cart.items) {
      const price = item.priceAtAddition || 0;
      itemCount += item.quantity;
      total += price * item.quantity;
    }
    
    cart.itemCount = itemCount;
    cart.total = parseFloat(total.toFixed(2));
    cart.lastUpdated = new Date();
    
    // Save cart
    await cart.save();
    console.log('✅ Cart synced successfully');
    
    // Return populated cart
    const populatedCart = await Cart.findById(cart._id)
      .populate({
        path: 'items.product',
        select: 'name price images slug quantity vendor'
      });
    
    res.json({
      success: true,
      message: 'Cart synced successfully',
      data: populatedCart
    });
    
  } catch (error) {
    console.error('Sync cart error:', error);
    res.status(500).json({
      success: false,
      message: error.message || 'Failed to sync cart'
    });
  }
});