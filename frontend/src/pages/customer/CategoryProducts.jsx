import React, { useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { getProductsByCategory } from '../../store/slices/productSlice';
import ProductCard from '../../components/customer/ProductCard';

const CategoryProducts = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const dispatch = useDispatch();
  
  const { products, loading } = useSelector(state => state.products);

  useEffect(() => {
    if (id) {
      dispatch(getProductsByCategory({ categoryId: id }));
    }
  }, [id, dispatch]);

  if (loading) {
    return (
      <div className="container mx-auto px-4 py-16">
        <div className="flex justify-center items-center h-64">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
        </div>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="mb-8">
        <button
          onClick={() => navigate('/products')}
          className="text-primary-600 hover:text-primary-700 mb-4"
        >
          ← Back to All Products
        </button>
        <h1 className="text-3xl font-bold text-gray-900">
          Category Products
        </h1>
        <p className="text-gray-600 mt-2">
          {products.length} products found
        </p>
      </div>

      {products.length === 0 ? (
        <div className="text-center py-16 bg-white rounded-lg shadow-sm">
          <div className="text-6xl mb-4">📦</div>
          <h3 className="text-xl font-semibold mb-2">No products in this category</h3>
          <p className="text-gray-600">Check back later or browse other categories</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {products.map(product => (
            <ProductCard key={product._id} product={product} />
          ))}
        </div>
      )}
    </div>
  );
};

export default CategoryProducts;