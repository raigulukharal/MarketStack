import React, { useState, useEffect, useRef } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { FiShoppingCart, FiHeart, FiShare2, FiChevronLeft, FiChevronRight, FiTruck, FiShield, FiRotateCcw, FiStar, FiPackage, FiCheck } from 'react-icons/fi';
import { MdLocalShipping, MdSecurity, MdAssignmentReturn } from 'react-icons/md';
import toast from 'react-hot-toast';
import ProductCard from '../../components/customer/ProductCard';
import { addToCart, addToLocalCart } from '../../store/slices/cartSlice';
import axios from '../../services/api/axiosConfig';

const ProductDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const { user, isAuthenticated } = useSelector(state => state.auth);
  const { cart } = useSelector(state => state.cart);
  
  const [product, setProduct] = useState(null);
  const [vendorDetails, setVendorDetails] = useState(null);
  const [relatedProducts, setRelatedProducts] = useState([]);
  const [selectedImageIndex, setSelectedImageIndex] = useState(0);
  const [quantity, setQuantity] = useState(1);
  const [loading, setLoading] = useState(true);
  const [addingToCart, setAddingToCart] = useState(false);
  const [selectedVariant, setSelectedVariant] = useState(null);
  const [isInWishlist, setIsInWishlist] = useState(false);
  const [activeTab, setActiveTab] = useState('description');
  const [zoomImage, setZoomImage] = useState(false);
  const [zoomPosition, setZoomPosition] = useState({ x: 0, y: 0 });
  
  const addToCartAttempted = useRef(false);

  useEffect(() => {
    fetchProduct();
    return () => {
      addToCartAttempted.current = false;
    };
  }, [id]);

  const fetchProduct = async () => {
    try {
      setLoading(true);
      console.log('Fetching product details for ID:', id);
      
      const response = await axios.get(`/products/${id}`);
      console.log('Product fetched:', response.data);
      
      if (response.data.success) {
        setProduct(response.data.data);
        setVendorDetails(response.data.data.vendor);
        
        // If vendor data not populated, fetch separately
        if (!response.data.data.vendor && response.data.data.vendorId) {
          try {
            const vendorResponse = await axios.get(`/users/${response.data.data.vendorId}`);
            if (vendorResponse.data.success) {
              setVendorDetails(vendorResponse.data.user);
            }
          } catch (vendorError) {
            console.warn('Could not fetch vendor details:', vendorError);
          }
        }
        
        // Fetch related products
        if (response.data.data.category) {
          try {
            const relatedResponse = await axios.get('/products', {
              params: {
                category: response.data.data.category._id,
                limit: 4,
                exclude: response.data.data._id,
              },
            });
            
            if (relatedResponse.data.docs) {
              setRelatedProducts(relatedResponse.data.docs);
            }
          } catch (relatedError) {
            console.warn('Could not fetch related products:', relatedError);
          }
        }
      } else {
        throw new Error('Product not found');
      }
    } catch (error) {
      console.error('Error fetching product:', error);
      toast.error('Product not found or network error');
      navigate('/products');
    } finally {
      setLoading(false);
    }
  };

  // Pakistan Currency Formatting Functions
  const formatPKR = (amount) => {
    if (!amount && amount !== 0) return 'PKR 0';
    return `PKR ${amount.toLocaleString('en-PK')}`;
  };

  const calculateSavings = (price, comparePrice) => {
    if (!comparePrice || comparePrice <= price) return null;
    const savings = comparePrice - price;
    return formatPKR(savings);
  };

  const calculateDiscountPercentage = (price, comparePrice) => {
    if (!comparePrice || comparePrice <= price) return 0;
    return Math.round(((comparePrice - price) / comparePrice) * 100);
  };

  const getShippingMessage = () => {
    // Pakistan specific shipping messages
    const freeShippingThreshold = 2000; // PKR 2000 for free shipping
    if (product.price >= freeShippingThreshold) {
      return 'Free shipping across Pakistan!';
    } else {
      const remaining = freeShippingThreshold - product.price;
      return `Add ${formatPKR(remaining)} more for free shipping`;
    }
  };

  const getDeliveryTimeline = () => {
    // Pakistan delivery timeline
    const timelines = [
      { area: 'Major Cities (Karachi, Lahore, Islamabad)', days: '2-3 business days' },
      { area: 'Other Cities', days: '4-5 business days' },
      { area: 'Remote Areas', days: '6-8 business days' }
    ];
    return timelines;
  };

  const handleAddToCart = async () => {
    if (!product) return;
    
    if (addToCartAttempted.current) {
      console.log('Add to cart already in progress, skipping...');
      return;
    }
    
    const isAlreadyInCart = cart.items?.some(item => 
      item.product?._id === product._id
    );
    
    if (isAlreadyInCart) {
      toast('Product is already in your cart!', {
        icon: '🛒',
        duration: 3000,
      });
      return;
    }
    
    setAddingToCart(true);
    addToCartAttempted.current = true;
    
    try {
      if (isAuthenticated) {
        console.log('Adding to SERVER cart from ProductDetails...');
        
        const result = await dispatch(addToCart({
          productId: product._id,
          quantity: quantity
        })).unwrap();
        
        toast.success('Added to cart!');
        
      } else {
        console.log('Adding to LOCAL cart from ProductDetails...');
        dispatch(addToLocalCart({
          product,
          quantity,
        }));
        toast.success('Added to cart!');
      }
    } catch (error) {
      console.error('Add to cart error:', error);
      toast.error('Failed to add to cart');
    } finally {
      setAddingToCart(false);
      setTimeout(() => {
        addToCartAttempted.current = false;
      }, 1000);
    }
  };

  const handleBuyNow = async () => {
    if (addToCartAttempted.current) {
      console.log('Buy now already in progress, skipping...');
      return;
    }
    
    addToCartAttempted.current = true;
    
    try {
      await handleAddToCart();
      
      if (!addingToCart) {
        if (isAuthenticated) {
          navigate('/checkout');
        } else {
          navigate('/login', { state: { from: '/checkout' } });
          toast('Please login to proceed to checkout');
        }
      }
    } finally {
      setTimeout(() => {
        addToCartAttempted.current = false;
      }, 1000);
    }
  };

  const handleQuantityChange = (change) => {
    const newQuantity = quantity + change;
    if (newQuantity >= 1 && newQuantity <= product.quantity) {
      setQuantity(newQuantity);
    } else if (newQuantity > product.quantity) {
      toast.error(`Maximum ${product.quantity} items available`);
      setQuantity(product.quantity);
    }
  };

  const handleQuantityInput = (e) => {
    const value = parseInt(e.target.value) || 1;
    if (value >= 1 && value <= product.quantity) {
      setQuantity(value);
    } else if (value > product.quantity) {
      toast.error(`Maximum ${product.quantity} items available`);
      setQuantity(product.quantity);
    }
  };

  const handleShare = async () => {
    const shareData = {
      title: product.name,
      text: product.shortDescription || product.description?.substring(0, 100),
      url: window.location.href,
    };

    if (navigator.share && navigator.canShare(shareData)) {
      try {
        await navigator.share(shareData);
        console.log('Shared successfully');
      } catch (error) {
        console.log('Sharing cancelled or failed:', error);
        copyToClipboard();
      }
    } else {
      copyToClipboard();
    }
  };

  const copyToClipboard = () => {
    navigator.clipboard.writeText(window.location.href)
      .then(() => {
        toast.success('Product link copied to clipboard!');
      })
      .catch(() => {
        const textArea = document.createElement('textarea');
        textArea.value = window.location.href;
        document.body.appendChild(textArea);
        textArea.select();
        document.execCommand('copy');
        document.body.removeChild(textArea);
        toast.success('Product link copied to clipboard!');
      });
  };

  const handleAddToWishlist = () => {
    if (!isAuthenticated) {
      navigate('/login', { state: { from: `/products/${id}` } });
      toast('Please login to add to wishlist');
      return;
    }
    
    setIsInWishlist(!isInWishlist);
    toast.success(isInWishlist ? 'Removed from wishlist' : 'Added to wishlist!');
  };

  const handleImageZoom = (e) => {
    if (!zoomImage) return;
    
    const { left, top, width, height } = e.currentTarget.getBoundingClientRect();
    const x = ((e.clientX - left) / width) * 100;
    const y = ((e.clientY - top) / height) * 100;
    setZoomPosition({ x, y });
  };

  const renderRatingStars = (rating) => {
    const stars = [];
    const fullStars = Math.floor(rating);
    const hasHalfStar = rating % 1 >= 0.5;
    
    for (let i = 1; i <= 5; i++) {
      if (i <= fullStars) {
        stars.push(<FiStar key={i} className="w-5 h-5 text-yellow-400 fill-current" />);
      } else if (i === fullStars + 1 && hasHalfStar) {
        stars.push(
          <div key={i} className="relative">
            <FiStar className="w-5 h-5 text-gray-300" />
            <FiStar className="w-5 h-5 text-yellow-400 fill-current absolute top-0 left-0 overflow-hidden" style={{ width: '50%' }} />
          </div>
        );
      } else {
        stars.push(<FiStar key={i} className="w-5 h-5 text-gray-300" />);
      }
    }
    return stars;
  };

  const getVendorDisplayName = () => {
    if (!vendorDetails) return 'Loading vendor...';
    
    return vendorDetails.storeName || 
           vendorDetails.businessName || 
           vendorDetails.name || 
           'Vendor';
  };

  const getVendorRating = () => {
    if (!vendorDetails) return null;
    
    return vendorDetails.vendorProfile?.rating || 
           vendorDetails.rating || 
           null;
  };

  if (loading) {
    return (
      <div className="container mx-auto px-4 py-16">
        <div className="flex flex-col justify-center items-center h-64">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600 mb-4"></div>
          <p className="text-gray-600">Loading product details...</p>
        </div>
      </div>
    );
  }

  if (!product) {
    return (
      <div className="container mx-auto px-4 py-16 text-center">
        <div className="bg-white rounded-lg shadow-lg p-8 max-w-md mx-auto">
          <div className="text-6xl mb-4">😔</div>
          <h2 className="text-2xl font-bold mb-4">Product Not Found</h2>
          <p className="text-gray-600 mb-6">The product you're looking for doesn't exist or has been removed.</p>
          <div className="flex flex-col sm:flex-row gap-3 justify-center">
            <Link 
              to="/products" 
              className="px-6 py-3 bg-primary-600 text-white rounded-lg hover:bg-primary-700 font-medium"
            >
              Browse Products
            </Link>
            <Link 
              to="/" 
              className="px-6 py-3 border border-gray-300 rounded-lg hover:bg-gray-50 font-medium"
            >
              Go Home
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const primaryImage = product.images?.find(img => img.isPrimary) || product.images?.[0];
  const discountPercentage = calculateDiscountPercentage(product.price, product.comparePrice);

  const stockStatus = product.quantity <= 0 
    ? { text: 'Out of Stock', color: 'bg-red-100 text-red-800', icon: '❌' }
    : product.quantity <= (product.lowStockThreshold || 5)
      ? { text: 'Low Stock', color: 'bg-yellow-100 text-yellow-800', icon: '⚠️' }
      : { text: 'In Stock', color: 'bg-green-100 text-green-800', icon: '✅' };

  return (
    <div className="container mx-auto px-4 py-8">
      {/* Breadcrumb */}
      <nav className="flex flex-wrap items-center text-sm text-gray-600 mb-8">
        <Link to="/" className="hover:text-primary-600 transition-colors">Home</Link>
        <span className="mx-2">/</span>
        <Link to="/products" className="hover:text-primary-600 transition-colors">Products</Link>
        {product.category && (
          <>
            <span className="mx-2">/</span>
            <Link 
              to={`/categories/${product.category.slug || product.category._id}`} 
              className="hover:text-primary-600 transition-colors"
            >
              {product.category.name}
            </Link>
          </>
        )}
        <span className="mx-2">/</span>
        <span className="text-gray-900 font-medium truncate max-w-xs">{product.name}</span>
      </nav>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 lg:gap-12 mb-12">
        {/* Product Images */}
        <div className="space-y-4">
          {/* Main Image */}
          <div 
            className={`relative bg-white rounded-xl shadow-lg overflow-hidden border border-gray-200 ${
              zoomImage ? 'cursor-zoom-out' : 'cursor-zoom-in'
            }`}
            onClick={() => setZoomImage(!zoomImage)}
            onMouseMove={handleImageZoom}
            onMouseLeave={() => setZoomPosition({ x: 0, y: 0 })}
          >
            <img
              src={product.images?.[selectedImageIndex]?.url || primaryImage?.url || '/images/default-product.jpg'}
              alt={product.name}
              className={`w-full h-auto ${zoomImage ? 'scale-150' : ''}`}
              style={{
                transformOrigin: `${zoomPosition.x}% ${zoomPosition.y}%`,
                transition: zoomImage ? 'none' : 'transform 0.3s ease'
              }}
            />
            
            {/* Discount Badge */}
            {discountPercentage > 0 && (
              <div className="absolute top-4 left-4 bg-red-500 text-white font-bold px-3 py-1.5 rounded-lg shadow-lg">
                -{discountPercentage}% OFF
              </div>
            )}
            
            {/* Stock Badge */}
            <div className="absolute top-4 right-4">
              <span className={`px-3 py-1.5 rounded-lg text-sm font-bold ${stockStatus.color} flex items-center gap-2 shadow-sm`}>
                <span>{stockStatus.icon}</span>
                {stockStatus.text}
              </span>
            </div>
            
            {/* Zoom Indicator */}
            {zoomImage && (
              <div className="absolute bottom-4 left-1/2 transform -translate-x-1/2 bg-black bg-opacity-75 text-white px-4 py-2 rounded-lg text-sm">
                Click to exit zoom
              </div>
            )}
          </div>

          {/* Thumbnails */}
          {product.images && product.images.length > 1 && (
            <div className="flex space-x-3 overflow-x-auto py-2 px-1">
              {product.images.map((image, index) => (
                <button
                  key={image._id || index}
                  onClick={() => {
                    setSelectedImageIndex(index);
                    setZoomImage(false);
                  }}
                  className={`flex-shrink-0 w-20 h-20 rounded-lg overflow-hidden border-2 transition-all ${
                    selectedImageIndex === index 
                      ? 'border-primary-600 ring-2 ring-primary-200' 
                      : 'border-gray-200 hover:border-primary-400 hover:ring-1 hover:ring-primary-200'
                  }`}
                >
                  <img
                    src={image.url}
                    alt={`${product.name} - ${index + 1}`}
                    className="w-full h-full object-cover hover:scale-110 transition-transform"
                  />
                </button>
              ))}
            </div>
          )}

          {/* Product Features - Pakistan Specific */}
          <div className="grid grid-cols-2 md:grid-cols-3 gap-3 mt-6">
            <div className="bg-gray-50 p-4 rounded-lg text-center">
              <MdLocalShipping className="w-8 h-8 text-blue-600 mx-auto mb-2" />
              <p className="text-sm font-medium">Pakistan Wide</p>
              <p className="text-xs text-gray-500">Delivery across Pakistan</p>
            </div>
            <div className="bg-gray-50 p-4 rounded-lg text-center">
              <MdSecurity className="w-8 h-8 text-green-600 mx-auto mb-2" />
              <p className="text-sm font-medium">Secure Payment</p>
              <p className="text-xs text-gray-500">100% Secure</p>
            </div>
            <div className="bg-gray-50 p-4 rounded-lg text-center">
              <MdAssignmentReturn className="w-8 h-8 text-purple-600 mx-auto mb-2" />
              <p className="text-sm font-medium">Easy Returns</p>
              <p className="text-xs text-gray-500">7 Days Return Policy</p>
            </div>
          </div>
        </div>

        {/* Product Info */}
        <div className="space-y-6">
          {/* Vendor Info - Improved */}
          <div className="mb-4 p-4 bg-gray-50 rounded-lg">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-3">
                <div className="w-12 h-12 bg-primary-100 rounded-full flex items-center justify-center">
                  {vendorDetails?.avatar ? (
                    <img 
                      src={vendorDetails.avatar} 
                      alt={getVendorDisplayName()}
                      className="w-12 h-12 rounded-full"
                    />
                  ) : (
                    <span className="text-xl font-bold text-primary-600">
                      {getVendorDisplayName().charAt(0)}
                    </span>
                  )}
                </div>
                <div>
                  <Link 
                    to={`/vendor/${vendorDetails?._id}`}
                    className="font-semibold text-gray-900 hover:text-primary-700 group"
                  >
                    <span className="flex items-center">
                      {getVendorDisplayName()}
                      <FiChevronRight className="ml-1 w-4 h-4 opacity-0 group-hover:opacity-100 transition-opacity" />
                    </span>
                  </Link>
                  <div className="flex items-center space-x-4 text-sm text-gray-600">
                    <span className="flex items-center">
                      <FiStar className="w-4 h-4 text-yellow-400 mr-1" />
                      {getVendorRating()?.toFixed(1) || 'New'}
                    </span>
                    {vendorDetails?.vendorProfile?.establishedYear && (
                      <span>• Est. {vendorDetails.vendorProfile.establishedYear}</span>
                    )}
                  </div>
                </div>
              </div>
              <div className="text-right">
                <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-medium bg-green-100 text-green-800">
                  <FiCheck className="w-3 h-3 mr-1" />
                  Verified Seller
                </span>
              </div>
            </div>
          </div>

          {/* Product Title */}
          <h1 className="text-3xl md:text-4xl font-bold text-gray-900 leading-tight">{product.name}</h1>
          
          {/* Rating & Reviews */}
          {product.ratings?.average > 0 && (
            <div className="flex flex-wrap items-center gap-4">
              <div className="flex items-center">
                {renderRatingStars(product.ratings.average)}
                <span className="ml-2 text-lg font-semibold text-gray-900">
                  {product.ratings.average.toFixed(1)}
                </span>
              </div>
              <div className="h-4 w-px bg-gray-300"></div>
              <span className="text-gray-600">
                {product.ratings.count} {product.ratings.count === 1 ? 'review' : 'reviews'}
              </span>
              <div className="h-4 w-px bg-gray-300"></div>
              <span className="text-gray-600">
                {product.soldCount || 0} sold
              </span>
            </div>
          )}

          {/* Price Section - Pakistan Currency */}
          <div className="py-4 border-y border-gray-200">
            <div className="flex flex-wrap items-center gap-4">
              <span className="text-4xl md:text-5xl font-bold text-gray-900">
                {formatPKR(product.price)}
              </span>
              
              {product.comparePrice && product.comparePrice > product.price && (
                <>
                  <span className="text-2xl text-gray-500 line-through">
                    {formatPKR(product.comparePrice)}
                  </span>
                  <span className="text-lg font-bold text-green-600 bg-green-50 px-3 py-1 rounded-full">
                    Save {calculateSavings(product.price, product.comparePrice)}
                  </span>
                </>
              )}
            </div>
            <p className="text-sm text-gray-500 mt-2">{getShippingMessage()}</p>
          </div>

          {/* Variants */}
          {product.variants && product.variants.length > 0 && (
            <div className="space-y-4">
              {product.variants.map((variant, index) => (
                <div key={index} className="space-y-3">
                  <div className="flex justify-between items-center">
                    <label className="block text-sm font-semibold text-gray-700">
                      {variant.name}:
                    </label>
                    {selectedVariant?.variant === variant.name && (
                      <span className="text-sm text-green-600 flex items-center">
                        <FiCheck className="w-4 h-4 mr-1" />
                        Selected
                      </span>
                    )}
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {variant.options.map((option, optIndex) => {
                      const variantPrice = variant.prices?.[optIndex]?.price || product.price;
                      const isSelected = selectedVariant?.option === option;
                      
                      return (
                        <button
                          key={optIndex}
                          onClick={() => setSelectedVariant({
                            variant: variant.name,
                            option,
                            price: variantPrice,
                          })}
                          className={`px-4 py-3 rounded-lg border transition-all flex flex-col items-center min-w-[100px] ${
                            isSelected
                              ? 'border-primary-600 bg-primary-50 text-primary-700 ring-2 ring-primary-200'
                              : 'border-gray-300 hover:border-primary-400 hover:bg-primary-25'
                          }`}
                        >
                          <span className="font-medium">{option}</span>
                          {variantPrice !== product.price && (
                            <span className="text-sm text-gray-600 mt-1">
                              {formatPKR(variantPrice)}
                            </span>
                          )}
                        </button>
                      );
                    })}
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* Quantity Selector */}
          <div className="space-y-3">
            <label className="block text-sm font-semibold text-gray-700">
              Quantity
            </label>
            <div className="flex items-center gap-4">
              <div className="flex border border-gray-300 rounded-lg overflow-hidden">
                <button
                  onClick={() => handleQuantityChange(-1)}
                  disabled={quantity <= 1}
                  className="px-4 py-3 bg-gray-50 hover:bg-gray-100 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                >
                  -
                </button>
                <input
                  type="number"
                  min="1"
                  max={product.quantity}
                  value={quantity}
                  onChange={handleQuantityInput}
                  className="w-20 text-center py-3 border-x border-gray-300 focus:outline-none focus:ring-1 focus:ring-primary-500"
                />
                <button
                  onClick={() => handleQuantityChange(1)}
                  disabled={quantity >= product.quantity}
                  className="px-4 py-3 bg-gray-50 hover:bg-gray-100 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                >
                  +
                </button>
              </div>
              
              <div className="text-sm text-gray-600">
                <span className="flex items-center">
                  <FiPackage className="w-4 h-4 mr-2" />
                  {product.quantity} units available
                </span>
                {product.quantity <= 10 && (
                  <span className="text-amber-600 font-medium mt-1 block">
                    Only {product.quantity} left in stock!
                  </span>
                )}
              </div>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="flex flex-col sm:flex-row gap-4">
            <button
              onClick={handleAddToCart}
              disabled={product.quantity <= 0 || addingToCart}
              className={`flex-1 flex items-center justify-center py-4 px-6 rounded-xl font-semibold transition-all ${
                product.quantity <= 0
                  ? 'bg-gray-300 text-gray-500 cursor-not-allowed'
                  : addingToCart
                    ? 'bg-primary-500 text-white'
                    : 'bg-primary-600 hover:bg-primary-700 text-white hover:shadow-lg hover:-translate-y-0.5'
              }`}
            >
              {addingToCart ? (
                <>
                  <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white mr-3"></div>
                  Adding...
                </>
              ) : (
                <>
                  <FiShoppingCart className="mr-3 w-6 h-6" />
                  {product.quantity <= 0 ? 'Out of Stock' : 'Add to Cart'}
                </>
              )}
            </button>
            
            <button
              onClick={handleBuyNow}
              disabled={product.quantity <= 0 || addingToCart}
              className={`flex-1 py-4 px-6 rounded-xl font-semibold transition-all ${
                product.quantity <= 0 || addingToCart
                  ? 'bg-gray-300 text-gray-500 cursor-not-allowed'
                  : 'bg-gray-900 hover:bg-black text-white hover:shadow-lg hover:-translate-y-0.5'
              }`}
            >
              Buy Now
            </button>
            
            <div className="flex gap-2">
              <button
                onClick={handleAddToWishlist}
                className={`p-4 border rounded-xl transition-all ${
                  isInWishlist
                    ? 'border-red-300 bg-red-50 text-red-600 hover:bg-red-100'
                    : 'border-gray-300 hover:border-gray-400 hover:bg-gray-50'
                }`}
                title={isInWishlist ? 'Remove from Wishlist' : 'Add to Wishlist'}
              >
                <FiHeart className={`w-5 h-5 ${isInWishlist ? 'fill-current' : ''}`} />
              </button>
              <button
                onClick={handleShare}
                className="p-4 border border-gray-300 rounded-xl hover:border-gray-400 hover:bg-gray-50 transition-all"
                title="Share Product"
              >
                <FiShare2 className="w-5 h-5" />
              </button>
            </div>
          </div>

          {/* Stock Alert */}
          {product.quantity <= 5 && product.quantity > 0 && (
            <div className="bg-amber-50 border border-amber-200 rounded-xl p-4">
              <div className="flex items-start">
                <span className="text-amber-600 mr-3">⚠️</span>
                <div>
                  <p className="font-medium text-amber-800">Hurry! Only {product.quantity} left in stock.</p>
                  <p className="text-sm text-amber-700 mt-1">This product is in high demand. Order soon to avoid disappointment.</p>
                </div>
              </div>
            </div>
          )}

          {/* Additional Info */}
          <div className="grid grid-cols-2 gap-4 pt-4 border-t border-gray-200">
            <div className="space-y-2">
              <p className="text-sm text-gray-500">Category</p>
              <p className="font-medium">
                {product.category?.name || 'Uncategorized'}
              </p>
            </div>
            <div className="space-y-2">
              <p className="text-sm text-gray-500">SKU</p>
              <p className="font-mono font-medium">
                {product.sku || 'N/A'}
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Product Details Tabs */}
      <div className="mb-16">
        <div className="border-b border-gray-200">
          <nav className="flex overflow-x-auto">
            {['description', 'specifications', 'reviews', 'shipping'].map((tab) => (
              <button
                key={tab}
                onClick={() => setActiveTab(tab)}
                className={`flex-shrink-0 px-6 py-4 font-medium text-sm uppercase tracking-wider border-b-2 transition-colors ${
                  activeTab === tab
                    ? 'border-primary-600 text-primary-600'
                    : 'border-transparent text-gray-500 hover:text-gray-700'
                }`}
              >
                {tab === 'description' && 'Description'}
                {tab === 'specifications' && 'Specifications'}
                {tab === 'reviews' && `Reviews (${product.ratings?.count || 0})`}
                {tab === 'shipping' && 'Shipping & Returns'}
              </button>
            ))}
          </nav>
        </div>
        
        <div className="mt-8">
          {activeTab === 'description' && (
            <div className="prose max-w-none">
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                <div>
                  <h3 className="text-2xl font-bold mb-6 text-gray-900">Product Description</h3>
                  <div className="text-gray-700 whitespace-pre-line leading-relaxed">
                    {product.description || 'No description available.'}
                  </div>
                </div>
                
                {product.shortDescription && (
                  <div className="lg:pl-8 lg:border-l lg:border-gray-200">
                    <h3 className="text-2xl font-bold mb-6 text-gray-900">Key Features</h3>
                    <div className="space-y-4">
                      {product.shortDescription.split('\n').map((feature, index) => (
                        <div key={index} className="flex items-start">
                          <FiCheck className="w-5 h-5 text-green-500 mt-0.5 mr-3 flex-shrink-0" />
                          <span className="text-gray-700">{feature}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </div>
          )}

          {activeTab === 'specifications' && (
            <div className="space-y-6">
              <h3 className="text-2xl font-bold text-gray-900">Product Specifications</h3>
              
              {product.specifications && product.specifications.length > 0 ? (
                <div className="bg-gray-50 rounded-xl overflow-hidden">
                  <table className="w-full">
                    <tbody className="divide-y divide-gray-200">
                      {product.specifications.map((spec, index) => (
                        <tr key={index} className={index % 2 === 0 ? 'bg-white' : 'bg-gray-50'}>
                          <td className="px-6 py-4 text-sm font-medium text-gray-900 w-1/3">
                            {spec.key}
                          </td>
                          <td className="px-6 py-4 text-sm text-gray-700">
                            {spec.value}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              ) : (
                <div className="text-center py-12">
                  <div className="text-4xl mb-4">📋</div>
                  <p className="text-gray-600">No specifications available for this product.</p>
                </div>
              )}
            </div>
          )}

          {activeTab === 'reviews' && (
            <div className="space-y-6">
              <div className="flex justify-between items-center">
                <h3 className="text-2xl font-bold text-gray-900">
                  Customer Reviews ({product.ratings?.count || 0})
                </h3>
                {isAuthenticated ? (
                  <button className="px-6 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700 font-medium">
                    Write a Review
                  </button>
                ) : (
                  <button 
                    onClick={() => navigate('/login', { state: { from: `/products/${id}` } })}
                    className="px-6 py-2 border border-primary-600 text-primary-600 rounded-lg hover:bg-primary-50 font-medium"
                  >
                    Login to Review
                  </button>
                )}
              </div>

              {product.ratings?.count > 0 ? (
                <div className="space-y-6">
                  <div className="text-center py-12">
                    <div className="text-4xl mb-4">⭐</div>
                    <p className="text-gray-600">Reviews will be displayed here.</p>
                  </div>
                </div>
              ) : (
                <div className="text-center py-12 bg-gray-50 rounded-xl">
                  <div className="text-6xl mb-4">📝</div>
                  <h4 className="text-xl font-semibold mb-2">No Reviews Yet</h4>
                  <p className="text-gray-600 mb-6 max-w-md mx-auto">
                    Be the first to share your thoughts about this product!
                  </p>
                  {isAuthenticated ? (
                    <button className="px-6 py-3 bg-primary-600 text-white rounded-lg hover:bg-primary-700 font-medium">
                      Write First Review
                    </button>
                  ) : (
                    <button 
                      onClick={() => navigate('/login', { state: { from: `/products/${id}` } })}
                      className="px-6 py-3 bg-primary-600 text-white rounded-lg hover:bg-primary-700 font-medium"
                    >
                      Login to Review
                    </button>
                  )}
                </div>
              )}
            </div>
          )}

          {activeTab === 'shipping' && (
            <div className="space-y-8">
              <div>
                <h3 className="text-2xl font-bold mb-4 text-gray-900">Shipping Information (Pakistan)</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="bg-blue-50 p-6 rounded-xl">
                    <h4 className="font-semibold text-blue-800 mb-3">Delivery Timeline</h4>
                    <ul className="space-y-3">
                      {getDeliveryTimeline().map((item, index) => (
                        <li key={index} className="flex items-center">
                          <FiCheck className="w-5 h-5 text-green-500 mr-3" />
                          <span>
                            <strong>{item.area}:</strong> {item.days}
                          </span>
                        </li>
                      ))}
                    </ul>
                  </div>
                  
                  <div className="bg-green-50 p-6 rounded-xl">
                    <h4 className="font-semibold text-green-800 mb-3">Shipping Charges</h4>
                    <ul className="space-y-3">
                      <li className="flex items-center">
                        <FiCheck className="w-5 h-5 text-green-500 mr-3" />
                        <span>Free shipping on orders above {formatPKR(2000)}</span>
                      </li>
                      <li className="flex items-center">
                        <FiCheck className="w-5 h-5 text-green-500 mr-3" />
                        <span>Standard shipping: {formatPKR(250)}</span>
                      </li>
                      <li className="flex items-center">
                        <FiCheck className="w-5 h-5 text-green-500 mr-3" />
                        <span>Cash on Delivery available</span>
                      </li>
                    </ul>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Related Products */}
      {relatedProducts.length > 0 && (
        <div className="mb-16">
          <div className="flex justify-between items-center mb-8">
            <h2 className="text-2xl md:text-3xl font-bold text-gray-900">You Might Also Like</h2>
            <Link 
              to={`/categories/${product.category?._id}/products`}
              className="text-primary-600 hover:text-primary-700 font-medium flex items-center"
            >
              View All
              <FiChevronRight className="ml-1" />
            </Link>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {relatedProducts.map(relatedProduct => (
              <ProductCard key={relatedProduct._id} product={relatedProduct} />
            ))}
          </div>
        </div>
      )}

      {/* Recently Viewed */}
      <div className="mt-12 pt-8 border-t border-gray-200">
        <div className="text-center">
          <p className="text-gray-600">
            Need help?{' '}
            <Link to="/contact" className="text-primary-600 hover:text-primary-700 font-medium">
              Contact our support team
            </Link>
          </p>
          <p className="text-sm text-gray-500 mt-2">
            Product ID: {product._id} • Last updated: {new Date(product.updatedAt).toLocaleDateString()}
          </p>
        </div>
      </div>
    </div>
  );
};

export default ProductDetails;