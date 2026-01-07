import React, { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useSearchParams, useNavigate } from 'react-router-dom';
import { FiGrid, FiList, FiLoader } from 'react-icons/fi';
import ProductCard from '../../components/customer/ProductCard';
import ProductFilters from '../../components/customer/ProductFilters';
import { 
  fetchProducts, 
  resetProductState 
} from '../../store/slices/productSlice';
import { fetchCategories } from '../../store/slices/categorySlice';

// Pakistan Currency Formatting Function
const formatPKR = (amount) => {
  if (!amount && amount !== 0) return 'PKR 0';
  return `PKR ${amount.toLocaleString('en-PK')}`;
};

// Price formatting helper
const formatPrice = (price) => {
  return formatPKR(price);
};

const Products = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  
  const [viewMode, setViewMode] = useState('grid');
  const [localFilters, setLocalFilters] = useState({
    search: '',
    category: '',
    minPrice: '',
    maxPrice: '',
    inStock: '',
    isFeatured: '',
    sort: '-createdAt',
  });

  const { 
    products, 
    totalPages, 
    page: currentPage, 
    totalDocs,
    loading: productsLoading 
  } = useSelector(state => state.products);
  
  const { 
    categories, 
    loading: categoriesLoading 
  } = useSelector(state => state.categories);

  // Initialize filters from URL
  useEffect(() => {
    const params = Object.fromEntries(searchParams);
    setLocalFilters(prev => ({
      ...prev,
      ...params,
    }));
  }, [searchParams]);

  // Fetch products when filters change
  useEffect(() => {
    const debounceTimer = setTimeout(() => {
      const params = {};
      Object.keys(localFilters).forEach(key => {
        if (localFilters[key] && localFilters[key] !== '') {
          params[key] = localFilters[key];
        }
      });
      setSearchParams(params);
      
      dispatch(fetchProducts(params));
    }, 300);

    return () => clearTimeout(debounceTimer);
  }, [localFilters, dispatch, setSearchParams]);

  // Fetch categories
  useEffect(() => {
    dispatch(fetchCategories({ activeOnly: 'true' }));
  }, [dispatch]);

  const handleFilterChange = (newFilters) => {
    setLocalFilters(prev => ({
      ...prev,
      ...newFilters,
    }));
  };

  const handlePageChange = (page) => {
    const params = { ...localFilters, page };
    setSearchParams(params);
    dispatch(fetchProducts(params));
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleProductClick = (product) => {
    navigate(`/products/${product.slug || product._id}`);
  };

  // Get vendor name
  const getVendorName = (product) => {
    return product.vendor?.storeName || 
           product.vendor?.businessName || 
           product.vendor?.name || 
           'Vendor';
  };

  if (productsLoading && !products.length) {
    return (
      <div className="container mx-auto px-4 py-16">
        <div className="flex justify-center items-center h-64">
          <FiLoader className="w-8 h-8 animate-spin text-primary-600" />
          <span className="ml-3">Loading products...</span>
        </div>
      </div>
    );
  }

  const loading = productsLoading || categoriesLoading;

  return (
    <div className="container mx-auto px-4 py-8">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900 mb-2">Products</h1>
        <p className="text-gray-600">
          {totalDocs > 0 ? `Found ${totalDocs} products` : 'No products found'}
        </p>
        <p className="text-sm text-gray-500 mt-1">
          All prices in Pakistani Rupees (PKR)
        </p>
      </div>

      <div className="flex flex-col lg:flex-row gap-8">
        {/* Filters Sidebar */}
        <ProductFilters
          filters={localFilters}
          onFilterChange={handleFilterChange}
          categories={categories}
          loading={loading}
        />

        {/* Products Grid */}
        <div className="flex-1">
          {/* View Controls */}
          <div className="flex justify-between items-center mb-6 bg-white p-4 rounded-lg shadow-sm border border-gray-200">
            <div className="flex items-center space-x-4">
              <div className="flex border border-gray-300 rounded-lg overflow-hidden">
                <button
                  onClick={() => setViewMode('grid')}
                  className={`p-2 ${viewMode === 'grid' ? 'bg-gray-100' : 'hover:bg-gray-50'}`}
                  title="Grid View"
                >
                  <FiGrid className="w-5 h-5" />
                </button>
                <button
                  onClick={() => setViewMode('list')}
                  className={`p-2 ${viewMode === 'list' ? 'bg-gray-100' : 'hover:bg-gray-50'}`}
                  title="List View"
                >
                  <FiList className="w-5 h-5" />
                </button>
              </div>
              <span className="text-sm text-gray-600">
                Showing {products.length} of {totalDocs} products
              </span>
            </div>
          </div>

          {/* Products */}
          {products.length === 0 && !productsLoading ? (
            <div className="text-center py-16 bg-white rounded-lg shadow-sm border border-gray-200">
              <div className="text-6xl mb-4">😔</div>
              <h3 className="text-xl font-semibold mb-2">No products found</h3>
              <p className="text-gray-600 mb-6">
                Try adjusting your filters or search terms
              </p>
              <button
                onClick={() => handleFilterChange({
                  search: '',
                  category: '',
                  minPrice: '',
                  maxPrice: '',
                  inStock: '',
                  isFeatured: '',
                  sort: '-createdAt',
                })}
                className="px-4 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700"
              >
                Clear All Filters
              </button>
            </div>
          ) : (
            <>
              <div className={`
                ${viewMode === 'grid' 
                  ? 'grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4' 
                  : 'space-y-4'
                } gap-6 mb-8
              `}>
                {products.map(product => (
                  viewMode === 'grid' ? (
                    <ProductCard key={product._id} product={product} />
                  ) : (
                    <div 
                      key={product._id}
                      className="bg-white rounded-lg shadow-sm border border-gray-200 p-4 hover:shadow-md transition-shadow cursor-pointer"
                      onClick={() => handleProductClick(product)}
                    >
                      <div className="flex">
                        <div className="w-24 h-24 flex-shrink-0">
                          <img
                            src={product.images?.[0]?.url || '/images/default-product.jpg'}
                            alt={product.name}
                            className="w-full h-full object-cover rounded"
                          />
                        </div>
                        <div className="ml-4 flex-1">
                          <div className="flex justify-between">
                            <div>
                              <h3 className="font-medium text-lg hover:text-primary-600">
                                {product.name}
                              </h3>
                              <p className="text-sm text-gray-500 mt-1 flex items-center">
                                <span className="mr-2">🏪</span>
                                {getVendorName(product)}
                              </p>
                            </div>
                            <div className="text-right">
                              <span className="text-xl font-bold">
                                {formatPrice(product.price)}
                              </span>
                              {product.comparePrice && product.comparePrice > product.price && (
                                <div className="text-sm text-gray-500 line-through">
                                  {formatPrice(product.comparePrice)}
                                </div>
                              )}
                            </div>
                          </div>
                          <p className="text-gray-600 mt-2 line-clamp-2">
                            {product.shortDescription || product.description?.substring(0, 150) || 'No description available'}
                          </p>
                          
                          {/* Product Tags/Badges */}
                          <div className="flex flex-wrap gap-2 mt-3">
                            {product.isFeatured && (
                              <span className="px-2 py-1 bg-yellow-100 text-yellow-800 text-xs rounded-full">
                                Featured
                              </span>
                            )}
                            {product.tags && product.tags.slice(0, 2).map((tag, index) => (
                              <span key={index} className="px-2 py-1 bg-blue-100 text-blue-800 text-xs rounded-full">
                                {tag}
                              </span>
                            ))}
                          </div>
                          
                          <div className="flex justify-between items-center mt-4">
                            <div className="flex items-center space-x-4">
                              <span className={`px-2 py-1 text-xs rounded-full ${
                                product.quantity <= 0 
                                  ? 'bg-red-100 text-red-800' 
                                  : product.quantity <= (product.lowStockThreshold || 10)
                                    ? 'bg-yellow-100 text-yellow-800'
                                    : 'bg-green-100 text-green-800'
                              }`}>
                                {product.quantity <= 0 
                                  ? 'Out of Stock' 
                                  : product.quantity <= (product.lowStockThreshold || 10)
                                    ? 'Low Stock'
                                    : 'In Stock'}
                              </span>
                              
                              {product.ratings?.average > 0 && (
                                <span className="flex items-center text-sm text-gray-600">
                                  <span className="text-yellow-400">★</span>
                                  <span className="ml-1 font-medium">{product.ratings.average.toFixed(1)}</span>
                                  <span className="ml-1 text-gray-500">({product.ratings.count})</span>
                                </span>
                              )}
                            </div>
                            
                            <button
                              onClick={(e) => {
                                e.stopPropagation();
                                // Add to cart logic here
                              }}
                              disabled={product.quantity <= 0}
                              className={`px-4 py-2 rounded-lg transition-colors ${
                                product.quantity <= 0
                                  ? 'bg-gray-300 text-gray-500 cursor-not-allowed'
                                  : 'bg-primary-600 hover:bg-primary-700 text-white'
                              }`}
                            >
                              Add to Cart
                            </button>
                          </div>
                        </div>
                      </div>
                    </div>
                  )
                ))}
              </div>

              {/* Pagination */}
              {totalPages > 1 && (
                <div className="flex justify-center">
                  <nav className="flex items-center space-x-2">
                    <button
                      onClick={() => handlePageChange(currentPage - 1)}
                      disabled={currentPage === 1}
                      className="px-4 py-2 rounded-lg border border-gray-300 hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                    >
                      Previous
                    </button>
                    
                    {Array.from({ length: Math.min(5, totalPages) }, (_, i) => {
                      let pageNum;
                      if (totalPages <= 5) {
                        pageNum = i + 1;
                      } else if (currentPage <= 3) {
                        pageNum = i + 1;
                      } else if (currentPage >= totalPages - 2) {
                        pageNum = totalPages - 4 + i;
                      } else {
                        pageNum = currentPage - 2 + i;
                      }
                      
                      return (
                        <button
                          key={pageNum}
                          onClick={() => handlePageChange(pageNum)}
                          className={`w-10 h-10 rounded-lg transition-colors ${
                            currentPage === pageNum
                              ? 'bg-primary-600 text-white'
                              : 'border border-gray-300 hover:bg-gray-50'
                          }`}
                        >
                          {pageNum}
                        </button>
                      );
                    })}
                    
                    <button
                      onClick={() => handlePageChange(currentPage + 1)}
                      disabled={currentPage === totalPages}
                      className="px-4 py-2 rounded-lg border border-gray-300 hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                    >
                      Next
                    </button>
                    
                    {totalPages > 5 && (
                      <div className="text-sm text-gray-500 ml-2">
                        Page {currentPage} of {totalPages}
                      </div>
                    )}
                  </nav>
                </div>
              )}
            </>
          )}
        </div>
      </div>

      {/* Free Shipping Banner - Pakistan Specific */}
      <div className="mt-8 bg-gradient-to-r from-blue-50 to-indigo-50 rounded-xl p-6 border border-blue-200">
        <div className="flex flex-col md:flex-row items-center justify-between">
          <div className="flex items-center">
            <div className="w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center mr-4">
              <span className="text-2xl">🚚</span>
            </div>
            <div>
              <h3 className="font-semibold text-blue-800">Free Shipping Across Pakistan!</h3>
              <p className="text-sm text-blue-600">
                Get free shipping on orders above PKR 2,000. Cash on delivery available.
              </p>
            </div>
          </div>
          <div className="mt-4 md:mt-0">
            <button
              onClick={() => navigate('/shipping-info')}
              className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 text-sm"
            >
              Learn More
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Products;