import React, { useState } from 'react';
import { FiFilter, FiX, FiChevronDown, FiChevronUp } from 'react-icons/fi';

const ProductFilters = ({ 
  filters, 
  onFilterChange, 
  categories = [], // Default empty array
  loading = false
}) => {
  const [isMobileFiltersOpen, setIsMobileFiltersOpen] = useState(false);
  const [expandedSections, setExpandedSections] = useState({
    price: true,
    category: true,
    stock: true,
  });

  // Pakistan currency format ke liye price ranges
  const priceRanges = [
    { label: 'Under Rs. 500', min: 0, max: 500 },
    { label: 'Rs. 500 - Rs. 1000', min: 500, max: 1000 },
    { label: 'Rs. 1000 - Rs. 2000', min: 1000, max: 2000 },
    { label: 'Rs. 2000 - Rs. 5000', min: 2000, max: 5000 },
    { label: 'Over Rs. 5000', min: 5000, max: 100000 },
  ];

  const sortOptions = [
    { value: '-createdAt', label: 'Newest' },
    { value: 'price', label: 'Price: Low to High' },
    { value: '-price', label: 'Price: High to Low' },
    { value: '-soldCount', label: 'Popular' },
    { value: 'name', label: 'Name: A to Z' },
    { value: '-name', label: 'Name: Z to A' },
  ];

  // Currency format helper function
  const formatCurrency = (amount) => {
    if (!amount && amount !== 0) return '';
    return `Rs. ${amount.toLocaleString('en-PK')}`;
  };

  const toggleSection = (section) => {
    setExpandedSections(prev => ({
      ...prev,
      [section]: !prev[section],
    }));
  };

  const handlePriceRangeSelect = (range) => {
    onFilterChange({
      minPrice: range.min,
      maxPrice: range.max,
    });
  };

  const clearFilters = () => {
    onFilterChange({
      category: '',
      minPrice: '',
      maxPrice: '',
      inStock: '',
      isFeatured: '',
      sort: '-createdAt',
      search: '',
    });
  };

  if (loading) {
    return (
      <div className="w-64 flex-shrink-0">
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-4">
          <div className="animate-pulse space-y-4">
            <div className="h-4 bg-gray-200 rounded w-3/4"></div>
            <div className="h-8 bg-gray-200 rounded"></div>
            <div className="h-4 bg-gray-200 rounded w-1/2"></div>
            <div className="h-24 bg-gray-200 rounded"></div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <>
      {/* Mobile Filter Toggle */}
      <div className="lg:hidden mb-4">
        <button
          onClick={() => setIsMobileFiltersOpen(true)}
          className="flex items-center justify-center w-full p-3 bg-white border border-gray-300 rounded-lg hover:bg-gray-50"
        >
          <FiFilter className="mr-2" />
          Filters & Sort
        </button>
      </div>

      {/* Desktop Filters */}
      <div className="hidden lg:block w-64 flex-shrink-0">
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-4 sticky top-24">
          <div className="flex justify-between items-center mb-6">
            <h3 className="font-semibold text-lg">Filters</h3>
            {(filters.category || filters.minPrice || filters.maxPrice || filters.inStock || filters.isFeatured) && (
              <button
                onClick={clearFilters}
                className="text-sm text-primary-600 hover:text-primary-700"
              >
                Clear All
              </button>
            )}
          </div>

          {/* Search */}
          <div className="mb-6">
            <input
              type="text"
              placeholder="Search products..."
              value={filters.search || ''}
              onChange={(e) => onFilterChange({ search: e.target.value })}
              className="w-full p-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
            />
          </div>

          {/* Sort */}
          <div className="mb-6">
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Sort By
            </label>
            <select
              value={filters.sort || '-createdAt'}
              onChange={(e) => onFilterChange({ sort: e.target.value })}
              className="w-full p-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
            >
              {sortOptions.map(option => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
          </div>

          {/* Categories */}
          <div className="mb-6">
            <button
              onClick={() => toggleSection('category')}
              className="flex items-center justify-between w-full mb-3"
            >
              <span className="font-medium">Categories</span>
              {expandedSections.category ? <FiChevronUp /> : <FiChevronDown />}
            </button>
            
            {expandedSections.category && (
              <div className="space-y-2">
                <button
                  onClick={() => onFilterChange({ category: '' })}
                  className={`block w-full text-left px-2 py-1 rounded ${
                    !filters.category 
                      ? 'bg-primary-100 text-primary-700' 
                      : 'hover:bg-gray-100'
                  }`}
                >
                  All Categories
                </button>
                {Array.isArray(categories) && categories.length > 0 ? (
                  categories.map(category => (
                    <button
                      key={category._id}
                      onClick={() => onFilterChange({ category: category._id })}
                      className={`block w-full text-left px-2 py-1 rounded ${
                        filters.category === category._id 
                          ? 'bg-primary-100 text-primary-700' 
                          : 'hover:bg-gray-100'
                      }`}
                    >
                      {category.name}
                    </button>
                  ))
                ) : (
                  <p className="text-sm text-gray-500 text-center py-2">
                    No categories found
                  </p>
                )}
              </div>
            )}
          </div>

          {/* Price Range */}
          <div className="mb-6">
            <button
              onClick={() => toggleSection('price')}
              className="flex items-center justify-between w-full mb-3"
            >
              <span className="font-medium">Price Range</span>
              {expandedSections.price ? <FiChevronUp /> : <FiChevronDown />}
            </button>
            
            {expandedSections.price && (
              <div className="space-y-2">
                {priceRanges.map(range => (
                  <button
                    key={range.label}
                    onClick={() => handlePriceRangeSelect(range)}
                    className={`block w-full text-left px-2 py-1 rounded ${
                      parseInt(filters.minPrice) === range.min && parseInt(filters.maxPrice) === range.max
                        ? 'bg-primary-100 text-primary-700'
                        : 'hover:bg-gray-100'
                    }`}
                  >
                    {range.label}
                  </button>
                ))}
                
                {/* Custom Price Range */}
                <div className="pt-2 border-t">
                  <div className="grid grid-cols-2 gap-2 mb-2">
                    <div>
                      <label className="block text-xs text-gray-600 mb-1">Min (Rs.)</label>
                      <input
                        type="number"
                        placeholder="Min"
                        value={filters.minPrice || ''}
                        onChange={(e) => onFilterChange({ minPrice: e.target.value })}
                        className="w-full p-1 text-sm border border-gray-300 rounded"
                      />
                    </div>
                    <div>
                      <label className="block text-xs text-gray-600 mb-1">Max (Rs.)</label>
                      <input
                        type="number"
                        placeholder="Max"
                        value={filters.maxPrice || ''}
                        onChange={(e) => onFilterChange({ maxPrice: e.target.value })}
                        className="w-full p-1 text-sm border border-gray-300 rounded"
                      />
                    </div>
                  </div>
                  <button
                    onClick={() => onFilterChange({ minPrice: '', maxPrice: '' })}
                    className="text-xs text-primary-600 hover:text-primary-700"
                  >
                    Clear Price
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* Stock Status */}
          <div className="mb-6">
            <button
              onClick={() => toggleSection('stock')}
              className="flex items-center justify-between w-full mb-3"
            >
              <span className="font-medium">Availability</span>
              {expandedSections.stock ? <FiChevronUp /> : <FiChevronDown />}
            </button>
            
            {expandedSections.stock && (
              <div className="space-y-2">
                <label className="flex items-center">
                  <input
                    type="checkbox"
                    checked={filters.inStock === 'true'}
                    onChange={(e) => onFilterChange({ inStock: e.target.checked ? 'true' : '' })}
                    className="rounded text-primary-600 mr-2"
                  />
                  <span>In Stock Only</span>
                </label>
                <label className="flex items-center">
                  <input
                    type="checkbox"
                    checked={filters.isFeatured === 'true'}
                    onChange={(e) => onFilterChange({ isFeatured: e.target.checked ? 'true' : '' })}
                    className="rounded text-primary-600 mr-2"
                  />
                  <span>Featured Products</span>
                </label>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Mobile Filters Modal */}
      {isMobileFiltersOpen && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div className="absolute inset-0 bg-black bg-opacity-50" onClick={() => setIsMobileFiltersOpen(false)} />
          <div className="absolute right-0 top-0 h-full w-80 bg-white overflow-y-auto">
            <div className="p-4">
              <div className="flex justify-between items-center mb-6">
                <h3 className="font-semibold text-lg">Filters</h3>
                <button
                  onClick={() => setIsMobileFiltersOpen(false)}
                  className="p-2 hover:bg-gray-100 rounded-full"
                >
                  <FiX className="w-5 h-5" />
                </button>
              </div>
              
              {/* Mobile Filter Content */}
              <div className="space-y-6">
                {/* Search */}
                <div>
                  <input
                    type="text"
                    placeholder="Search products..."
                    value={filters.search || ''}
                    onChange={(e) => onFilterChange({ search: e.target.value })}
                    className="w-full p-2 border border-gray-300 rounded-lg"
                  />
                </div>

                {/* Sort */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Sort By
                  </label>
                  <select
                    value={filters.sort || '-createdAt'}
                    onChange={(e) => onFilterChange({ sort: e.target.value })}
                    className="w-full p-2 border border-gray-300 rounded-lg"
                  >
                    {sortOptions.map(option => (
                      <option key={option.value} value={option.value}>
                        {option.label}
                      </option>
                    ))}
                  </select>
                </div>

                {/* Categories */}
                <div>
                  <h4 className="font-medium mb-3">Categories</h4>
                  <div className="space-y-2">
                    <button
                      onClick={() => {
                        onFilterChange({ category: '' });
                        setIsMobileFiltersOpen(false);
                      }}
                      className={`block w-full text-left px-2 py-1 rounded ${
                        !filters.category 
                          ? 'bg-primary-100 text-primary-700' 
                          : 'hover:bg-gray-100'
                      }`}
                    >
                      All Categories
                    </button>
                    {Array.isArray(categories) && categories.map(category => (
                      <button
                        key={category._id}
                        onClick={() => {
                          onFilterChange({ category: category._id });
                          setIsMobileFiltersOpen(false);
                        }}
                        className={`block w-full text-left px-2 py-1 rounded ${
                          filters.category === category._id 
                            ? 'bg-primary-100 text-primary-700' 
                            : 'hover:bg-gray-100'
                        }`}
                      >
                        {category.name}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Price Range */}
                <div>
                  <h4 className="font-medium mb-3">Price Range</h4>
                  <div className="space-y-2">
                    {priceRanges.map(range => (
                      <button
                        key={range.label}
                        onClick={() => {
                          handlePriceRangeSelect(range);
                          setIsMobileFiltersOpen(false);
                        }}
                        className={`block w-full text-left px-2 py-1 rounded ${
                          parseInt(filters.minPrice) === range.min && parseInt(filters.maxPrice) === range.max
                            ? 'bg-primary-100 text-primary-700'
                            : 'hover:bg-gray-100'
                        }`}
                      >
                        {range.label}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Apply/Clear Buttons */}
                <div className="sticky bottom-0 bg-white pt-4 border-t">
                  <div className="grid grid-cols-2 gap-3">
                    <button
                      onClick={clearFilters}
                      className="py-2 px-4 border border-gray-300 rounded-lg hover:bg-gray-50"
                    >
                      Clear All
                    </button>
                    <button
                      onClick={() => setIsMobileFiltersOpen(false)}
                      className="py-2 px-4 bg-primary-600 text-white rounded-lg hover:bg-primary-700"
                    >
                      Apply Filters
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
};

export default ProductFilters;