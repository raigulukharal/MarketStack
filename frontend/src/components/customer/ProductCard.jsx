import React from 'react';
import { Link } from 'react-router-dom';
import { FiShoppingCart, FiEye } from 'react-icons/fi';
import { useDispatch, useSelector } from 'react-redux';
import { addToCart } from '../../store/slices/cartSlice';
import toast from 'react-hot-toast';
import axios from '../../services/api/axiosConfig';

const ProductCard = ({ product }) => {
  const dispatch = useDispatch();
  const { user, isAuthenticated } = useSelector(state => state.auth);

  const handleAddToCart = async (e) => {
    e.preventDefault();
    e.stopPropagation();
    
    console.log('Add to cart clicked for:', product.name);
    
    if (product.quantity <= 0) {
      toast.error('Product is out of stock');
      return;
    }

    try {
      if (isAuthenticated && user) {
        console.log('Adding to SERVER cart...');
        
        // Option 1: Use Redux thunk (recommended)
        await dispatch(addToCart({
          productId: product._id,
          quantity: 1
        })).unwrap();
        
        toast.success('Added to cart!');
        
        // Option 2: Direct API call (if thunk not working)
        /*
        const token = localStorage.getItem('token');
        const response = await axios.post(
          '/cart/add',
          { productId: product._id, quantity: 1 },
          { headers: { Authorization: `Bearer ${token}` } }
        );
        
        if (response.data.success) {
          // Update Redux state
          dispatch({ type: 'cart/syncLocalCart', payload: response.data.data });
          toast.success('Added to cart!');
        }
        */
        
      } else {
        // Guest user - local cart
        console.log('Adding to LOCAL cart...');
        dispatch({
          type: 'cart/addToLocalCart',
          payload: {
            product,
            quantity: 1,
          },
        });
        toast.success('Added to cart! (Local)');
      }
    } catch (error) {
      console.error('Add to cart error:', error);
      toast.error('Failed to add to cart');
    }
  };

  const primaryImage = product.images?.find(img => img.isPrimary) || product.images?.[0];
  const discountPercentage = product.comparePrice 
    ? Math.round(((product.comparePrice - product.price) / product.comparePrice) * 100)
    : 0;

  const stockStatus = product.quantity <= 0 
    ? 'Out of Stock' 
    : product.quantity <= (product.lowStockThreshold || 5)
      ? 'Low Stock' 
      : 'In Stock';

  // Pakistan currency formatting function
  const formatPrice = (price) => {
    if (!price && price !== 0) return 'Rs. 0';
    return `Rs. ${price.toLocaleString('en-PK')}`;
  };

  // Check if vendor has valid name
  const hasValidVendor = () => {
    return (
      product.vendor?.storeName || 
      product.vendor?.businessName || 
      product.vendor?.name ||
      (product.vendor && Object.keys(product.vendor).length > 0)
    );
  };

  // Get vendor name or return null
  const getVendorName = () => {
    if (product.vendor?.storeName) {
      return product.vendor.storeName;
    }
    if (product.vendor?.businessName) {
      return product.vendor.businessName;
    }
    if (product.vendor?.name) {
      return product.vendor.name;
    }
    return null;
  };

  return (
    <div className="group relative bg-white rounded-lg shadow-sm hover:shadow-lg transition-shadow duration-300 overflow-hidden border border-gray-100">
      {/* Discount Badge */}
      {discountPercentage > 0 && (
        <div className="absolute top-3 left-3 z-10">
          <span className="bg-red-500 text-white text-xs font-bold px-2 py-1 rounded-full">
            -{discountPercentage}%
          </span>
        </div>
      )}

      {/* Stock Status Badge */}
      <div className="absolute top-3 right-3 z-10">
        <span className={`text-xs font-bold px-2 py-1 rounded-full ${
          product.quantity <= 0 
            ? 'bg-gray-500 text-white' 
            : product.quantity <= (product.lowStockThreshold || 5)
              ? 'bg-yellow-500 text-white' 
              : 'bg-green-500 text-white'
        }`}>
          {stockStatus}
        </span>
      </div>

      {/* Product Image */}
      <div className="aspect-square overflow-hidden bg-gray-100">
        <Link to={`/products/${product.slug || product._id}`}>
          <img
            src={primaryImage?.url || '/images/default-product.jpg'}
            alt={product.name}
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
          />
        </Link>
        
        {/* Quick Actions */}
        <div className="absolute inset-0 bg-black bg-opacity-0 group-hover:bg-opacity-10 transition-all duration-300 flex items-center justify-center opacity-0 group-hover:opacity-100">
          <div className="flex space-x-2">
            <button
              onClick={handleAddToCart}
              disabled={product.quantity <= 0}
              className={`p-3 rounded-full shadow-lg transition-all duration-300 transform translate-y-4 group-hover:translate-y-0 ${
                product.quantity <= 0
                  ? 'bg-gray-400 cursor-not-allowed'
                  : 'bg-white hover:bg-primary-500 hover:text-white'
              }`}
              title={product.quantity <= 0 ? 'Out of stock' : 'Add to cart'}
            >
              <FiShoppingCart className="w-5 h-5" />
            </button>
            <Link
              to={`/products/${product.slug || product._id}`}
              className="p-3 bg-white rounded-full shadow-lg hover:bg-primary-500 hover:text-white transition-all duration-300 transform translate-y-4 group-hover:translate-y-0"
              title="View details"
              onClick={(e) => e.stopPropagation()}
            >
              <FiEye className="w-5 h-5" />
            </Link>
          </div>
        </div>
      </div>

      {/* Product Info */}
      <div className="p-4">
        {/* Vendor Section - Only show if vendor has valid name */}
        {hasValidVendor() && (
          <div className="mb-2">
            <Link 
              to={`/vendor/${product.vendor?._id}`}
              className="text-xs text-gray-500 hover:text-primary-600 truncate block"
            >
              {getVendorName()}
            </Link>
          </div>
        )}
        
        <Link to={`/products/${product.slug || product._id}`}>
          <h3 className="font-medium text-gray-900 hover:text-primary-600 line-clamp-1 mb-2">
            {product.name}
          </h3>
        </Link>

        {/* Price - Pakistan Format */}
        <div className="flex items-center space-x-2 mb-3">
          <span className="text-xl font-bold text-gray-900">
            {formatPrice(product.price)}
          </span>
          {product.comparePrice && product.comparePrice > product.price && (
            <span className="text-sm text-gray-500 line-through">
              {formatPrice(product.comparePrice)}
            </span>
          )}
        </div>

        {/* Add to Cart Button */}
        <button
          onClick={handleAddToCart}
          disabled={product.quantity <= 0}
          className={`w-full py-2 px-4 rounded-lg font-medium transition-colors duration-300 ${
            product.quantity <= 0
              ? 'bg-gray-300 text-gray-500 cursor-not-allowed'
              : 'bg-primary-600 hover:bg-primary-700 text-white'
          }`}
        >
          {product.quantity <= 0 ? 'Out of Stock' : 'Add to Cart'}
        </button>
      </div>
    </div>
  );
};

export default ProductCard;