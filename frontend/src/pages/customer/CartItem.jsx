import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { FiTrash2, FiMinus, FiPlus } from 'react-icons/fi';
import { useDispatch, useSelector } from 'react-redux';
import { updateCartItem, removeFromCart } from '../../store/slices/cartSlice';
import toast from 'react-hot-toast';

const CartItem = ({ item }) => {
  const dispatch = useDispatch();
  const { user, isAuthenticated } = useSelector(state => state.auth);
  const [quantity, setQuantity] = useState(item.quantity || 1);
  const [updating, setUpdating] = useState(false);
  const [removing, setRemoving] = useState(false);

  // Pakistan currency formatting function
  const formatPrice = (price) => {
    if (!price && price !== 0) return 'Rs. 0';
    return `Rs. ${price.toLocaleString('en-PK')}`;
  };

  const handleQuantityChange = async (newQuantity) => {
    if (newQuantity < 1) {
      newQuantity = 1;
    }
    
    setQuantity(newQuantity);
    
    // Check if this is a server cart item or local cart item
    const isServerItem = item._id && !item._id.toString().startsWith('local_');
    
    if (isAuthenticated && isServerItem) {
      // Update server cart
      setUpdating(true);
      try {
        await dispatch(updateCartItem({
          itemId: item._id,
          quantity: newQuantity
        })).unwrap();
        console.log('Server cart updated');
      } catch (error) {
        console.error('Failed to update server cart:', error);
        // Fallback to local update
        dispatch({
          type: 'cart/updateLocalCartItem',
          payload: {
            itemId: item._id || item.product?._id,
            quantity: newQuantity,
          },
        });
      } finally {
        setUpdating(false);
      }
    } else {
      // Update local cart
      dispatch({
        type: 'cart/updateLocalCartItem',
        payload: {
          itemId: item._id || item.product?._id,
          quantity: newQuantity,
        },
      });
    }
  };

  const handleRemove = async () => {
    // Check if this is a server cart item or local cart item
    const isServerItem = item._id && !item._id.toString().startsWith('local_');
    
    if (isAuthenticated && isServerItem) {
      // Remove from server cart
      setRemoving(true);
      try {
        await dispatch(removeFromCart(item._id)).unwrap();
        toast.success('Item removed from cart');
      } catch (error) {
        console.error('Failed to remove from server cart:', error);
        // Fallback to local remove
        dispatch({
          type: 'cart/removeFromLocalCart',
          payload: item._id || item.product?._id,
        });
      } finally {
        setRemoving(false);
      }
    } else {
      // Remove from local cart
      dispatch({
        type: 'cart/removeFromLocalCart',
        payload: item._id || item.product?._id,
      });
    }
  };

  const handleInputChange = (e) => {
    const value = parseInt(e.target.value) || 1;
    if (value >= 1) {
      handleQuantityChange(value);
    }
  };

  const itemPrice = item.price || item.priceAtAddition || 0;
  const itemQuantity = item.quantity || 1;
  const itemTotal = itemPrice * itemQuantity;
  const maxQuantity = item.product?.quantity || 100;

  return (
    <div className="flex flex-col sm:flex-row items-start sm:items-center py-4 border-b border-gray-200">
      {/* Product Image */}
      <div className="w-20 h-20 flex-shrink-0 mb-3 sm:mb-0 mr-4">
        <Link 
          to={`/products/${item.slug || item.product?._id || item._id}`}
          className="block"
        >
          <img
            src={item.image || item.product?.images?.[0]?.url || '/images/default-product.jpg'}
            alt={item.name || item.product?.name}
            className="w-full h-full object-cover rounded-lg hover:opacity-90 transition-opacity"
            onError={(e) => {
              e.target.src = 'data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMjAwIiBoZWlnaHQ9IjIwMCIgdmlld0JveD0iMCAwIDIwMCAyMDAiIGZpbGw9Im5vbmUiIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyI+CjxyZWN0IHdpZHRoPSIyMDAiIGhlaWdodD0iMjAwIiBmaWxsPSIjRjBGMUYzIi8+CjxwYXRoIGQ9Ik03NSA1MEwxMjUgNTBMMTI1IDE1MEw3NSAxNTBaTTUwIDc1TDUwIDEyNUwxNTAgMTI1TDE1MCA3NVoiIHN0cm9rZT0iI0QxRDVEMSIgc3Ryb2tlLXdpZHRoPSIyIi8+Cjwvc3ZnPg==';
            }}
          />
        </Link>
      </div>

      {/* Product Info */}
      <div className="flex-1">
        <div className="flex flex-col sm:flex-row sm:items-start justify-between">
          <div className="flex-1">
            <Link 
              to={`/products/${item.slug || item.product?._id || item._id}`}
              className="font-medium text-gray-900 hover:text-primary-600 line-clamp-2"
            >
              {item.name || item.product?.name || 'Unknown Product'}
            </Link>
            <div className="mt-1 text-sm text-gray-500">
              Seller: {item.vendor?.storeName || item.vendor?.name || item.product?.vendor?.storeName || 'Unknown'}
            </div>
            <div className="mt-2">
              <span className="text-lg font-bold text-gray-900">
                {formatPrice(itemTotal)}
              </span>
              <span className="text-sm text-gray-500 ml-2">
                {formatPrice(itemPrice)} × {itemQuantity}
              </span>
            </div>
          </div>
        </div>

        {/* Quantity Controls & Remove */}
        <div className="flex items-center justify-between mt-3">
          <div className="flex items-center space-x-4">
            <div className="flex items-center border border-gray-300 rounded-lg">
              <button
                onClick={() => handleQuantityChange(quantity - 1)}
                disabled={quantity <= 1 || updating}
                className="p-2 hover:bg-gray-100 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
              >
                <FiMinus className="w-4 h-4" />
              </button>
              
              <input
                type="number"
                min="1"
                max={maxQuantity}
                value={quantity}
                onChange={handleInputChange}
                disabled={updating}
                className="w-16 text-center py-2 border-x border-gray-300 focus:outline-none focus:ring-1 focus:ring-primary-500 disabled:opacity-50"
              />
              
              <button
                onClick={() => handleQuantityChange(quantity + 1)}
                disabled={quantity >= maxQuantity || updating}
                className="p-2 hover:bg-gray-100 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
              >
                <FiPlus className="w-4 h-4" />
              </button>
            </div>
            
            {updating && (
              <span className="text-sm text-blue-600">
                Updating...
              </span>
            )}
            
            {maxQuantity <= 10 && quantity >= maxQuantity && (
              <span className="text-sm text-red-600">
                Max {maxQuantity} available
              </span>
            )}
          </div>

          <button
            onClick={handleRemove}
            disabled={removing}
            className="flex items-center text-red-600 hover:text-red-700 transition-colors p-2 rounded hover:bg-red-50 disabled:opacity-50"
            title="Remove from cart"
          >
            <FiTrash2 className="mr-2" />
            <span className="hidden sm:inline">
              {removing ? 'Removing...' : 'Remove'}
            </span>
          </button>
        </div>
      </div>
    </div>
  );
};

export default CartItem;