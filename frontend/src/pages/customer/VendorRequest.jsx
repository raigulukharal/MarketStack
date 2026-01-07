import React, { useState, useEffect } from 'react';
import { useSelector } from 'react-redux';
import { Link } from 'react-router-dom';
import { FiBriefcase, FiClock, FiCheckCircle, FiXCircle, FiDollarSign, FiUsers, FiTrendingUp, FiPackage, FiShoppingBag, FiShield, FiHeadphones } from 'react-icons/fi';
import { MdDashboard, MdStore, MdAnalytics } from 'react-icons/md';
import VendorRequestForm from '../../components/auth/VendorRequestForm.jsx';

const VendorRequest = () => {
  const { user } = useSelector((state) => state.auth);
  const [showForm, setShowForm] = useState(false);

  const vendorRequestStatus = user?.vendorRequest?.status || 'none';

  const renderStatus = () => {
    switch (vendorRequestStatus) {
      case 'pending':
        return (
          <div className="bg-white rounded-2xl shadow-lg p-8 text-center max-w-lg mx-auto">
            <div className="w-20 h-20 bg-gradient-to-r from-yellow-400 to-orange-400 rounded-full flex items-center justify-center mx-auto mb-6 animate-pulse">
              <FiClock className="w-10 h-10 text-white" />
            </div>
            <h3 className="text-2xl font-bold text-gray-900 mb-3">
              ⏳ Review in Progress
            </h3>
            <p className="text-gray-600 mb-6 text-lg">
              Our team is reviewing your application. You'll hear from us soon!
            </p>
            
            <div className="bg-yellow-50 border border-yellow-200 rounded-xl p-5 mb-6">
              <h4 className="font-semibold text-yellow-800 mb-2">What's Next?</h4>
              <ul className="text-sm text-yellow-700 space-y-2 text-left">
                <li className="flex items-center">
                  <div className="w-2 h-2 bg-yellow-500 rounded-full mr-3"></div>
                  Review typically takes 24-48 hours
                </li>
                <li className="flex items-center">
                  <div className="w-2 h-2 bg-yellow-500 rounded-full mr-3"></div>
                  You'll receive email notification
                </li>
                <li className="flex items-center">
                  <div className="w-2 h-2 bg-yellow-500 rounded-full mr-3"></div>
                  Check your dashboard for updates
                </li>
              </ul>
            </div>
            
            <div className="text-sm text-gray-500 bg-gray-50 p-4 rounded-lg">
              <div className="font-medium text-gray-700 mb-1">Application Details</div>
              <div>Submitted: {new Date(user.vendorRequest.requestedAt).toLocaleDateString('en-IN', {
                weekday: 'long',
                year: 'numeric',
                month: 'long',
                day: 'numeric'
              })}</div>
              {user.vendorRequest.businessType && (
                <div>Business Type: <span className="font-medium">{user.vendorRequest.businessType}</span></div>
              )}
            </div>
          </div>
        );

      case 'approved':
        return (
          <div className="bg-gradient-to-br from-green-50 to-emerald-100 rounded-2xl shadow-lg p-8 text-center max-w-lg mx-auto">
            <div className="w-20 h-20 bg-gradient-to-r from-green-500 to-emerald-600 rounded-full flex items-center justify-center mx-auto mb-6 animate-bounce">
              <FiCheckCircle className="w-10 h-10 text-white" />
            </div>
            <h3 className="text-2xl font-bold text-gray-900 mb-3">
              🎉 Welcome Aboard!
            </h3>
            <p className="text-gray-600 mb-6 text-lg">
              Your vendor account has been approved. Start your selling journey now!
            </p>
            
            <div className="bg-white rounded-xl p-6 mb-6 shadow-sm">
              <p className="text-green-600 font-semibold text-lg mb-3">
                Your role has been updated to: <span className="text-emerald-700">Vendor</span>
              </p>
              <div className="space-y-3 text-sm text-gray-600">
                <div className="flex items-center justify-center">
                  <div className="w-3 h-3 bg-green-500 rounded-full mr-3"></div>
                  Full access to vendor dashboard
                </div>
                <div className="flex items-center justify-center">
                  <div className="w-3 h-3 bg-green-500 rounded-full mr-3"></div>
                  Start adding products immediately
                </div>
                <div className="flex items-center justify-center">
                  <div className="w-3 h-3 bg-green-500 rounded-full mr-3"></div>
                  Access to seller analytics
                </div>
              </div>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <Link
                to="/vendor/dashboard"
                className="btn-primary py-3 px-6 flex items-center justify-center"
              >
                <MdDashboard className="w-5 h-5 mr-2" />
                Go to Dashboard
              </Link>
              <Link
                to="/vendor/products/new"
                className="btn-secondary py-3 px-6 flex items-center justify-center"
              >
                <MdStore className="w-5 h-5 mr-2" />
                Add First Product
              </Link>
            </div>
          </div>
        );

      case 'rejected':
        return (
          <div className="bg-white rounded-2xl shadow-lg p-8 text-center max-w-lg mx-auto">
            <div className="w-20 h-20 bg-gradient-to-r from-red-400 to-pink-500 rounded-full flex items-center justify-center mx-auto mb-6">
              <FiXCircle className="w-10 h-10 text-white" />
            </div>
            <h3 className="text-2xl font-bold text-gray-900 mb-3">
              Application Not Approved
            </h3>
            <p className="text-gray-600 mb-6">
              Unfortunately, we couldn't approve your vendor request at this time.
            </p>
            
            {user.vendorRequest.rejectionReason && (
              <div className="bg-red-50 border border-red-200 rounded-xl p-5 mb-6">
                <h4 className="font-semibold text-red-800 mb-2 flex items-center">
                  <FiXCircle className="w-4 h-4 mr-2" />
                  Feedback from our team:
                </h4>
                <p className="text-red-700 text-left">
                  {user.vendorRequest.rejectionReason}
                </p>
              </div>
            )}
            
            <div className="bg-blue-50 border border-blue-200 rounded-xl p-5 mb-6">
              <h4 className="font-semibold text-blue-800 mb-2">You can try again:</h4>
              <ul className="text-sm text-blue-700 space-y-2 text-left">
                <li className="flex items-center">
                  <div className="w-2 h-2 bg-blue-500 rounded-full mr-3"></div>
                  Provide more detailed business information
                </li>
                <li className="flex items-center">
                  <div className="w-2 h-2 bg-blue-500 rounded-full mr-3"></div>
                  Include valid business documents
                </li>
                <li className="flex items-center">
                  <div className="w-2 h-2 bg-blue-500 rounded-full mr-3"></div>
                  Ensure contact information is accurate
                </li>
              </ul>
            </div>
            
            <button
              onClick={() => setShowForm(true)}
              className="btn-primary py-3 px-8"
            >
              Submit New Application
            </button>
          </div>
        );

      case 'none':
      default:
        return (
          <div className="bg-gradient-to-br from-blue-50 to-indigo-100 rounded-2xl shadow-lg p-8 text-center max-w-lg mx-auto">
            <div className="w-20 h-20 bg-gradient-to-r from-primary-600 to-purple-600 rounded-full flex items-center justify-center mx-auto mb-6">
              <FiBriefcase className="w-10 h-10 text-white" />
            </div>
            <h3 className="text-2xl font-bold text-gray-900 mb-3">
              Start Selling Today 🚀
            </h3>
            <p className="text-gray-600 mb-8 text-lg">
              Join thousands of successful sellers on MarketStack. 
              Reach millions of customers and grow your business.
            </p>
            
            <div className="grid grid-cols-2 gap-4 mb-8">
              <div className="bg-white p-4 rounded-xl shadow-sm">
                <div className="text-2xl mb-2">📱</div>
                <div className="font-medium text-gray-900">Mobile First</div>
                <div className="text-xs text-gray-600">Optimized for mobile</div>
              </div>
              <div className="bg-white p-4 rounded-xl shadow-sm">
                <div className="text-2xl mb-2">💳</div>
                <div className="font-medium text-gray-900">Secure Payments</div>
                <div className="text-xs text-gray-600">Safe transactions</div>
              </div>
              <div className="bg-white p-4 rounded-xl shadow-sm">
                <div className="text-2xl mb-2">🚚</div>
                <div className="font-medium text-gray-900">Logistics Support</div>
                <div className="text-xs text-gray-600">Shipping partners</div>
              </div>
              <div className="bg-white p-4 rounded-xl shadow-sm">
                <div className="text-2xl mb-2">📊</div>
                <div className="font-medium text-gray-900">Sales Analytics</div>
                <div className="text-xs text-gray-600">Real-time insights</div>
              </div>
            </div>
            
            <button
              onClick={() => setShowForm(true)}
              className="btn-primary py-3 px-8 text-lg font-semibold"
            >
              Apply Now - It's Free!
            </button>
            
            <p className="text-sm text-gray-500 mt-4">
              No hidden fees • No setup cost • Cancel anytime
            </p>
          </div>
        );
    }
  };

  // If user is already vendor
  if (user?.role === 'vendor') {
    return (
      <div className="max-w-6xl mx-auto py-12 px-4">
        <div className="bg-gradient-to-br from-green-50 to-emerald-100 rounded-2xl shadow-xl p-8 text-center mb-12">
          <div className="w-24 h-24 bg-gradient-to-r from-green-500 to-emerald-600 rounded-full flex items-center justify-center mx-auto mb-6">
            <FiCheckCircle className="w-12 h-12 text-white" />
          </div>
          <h1 className="text-3xl font-bold text-gray-900 mb-4">
            🎉 Welcome Back, {user?.name?.split(' ')[0]}!
          </h1>
          <p className="text-gray-600 mb-8 text-lg max-w-2xl mx-auto">
            Your {user.vendorRequest?.businessType || 'store'} is ready to serve customers. 
            Here's everything you need to manage your business.
          </p>
          
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
            <Link
              to="/vendor/dashboard"
              className="bg-white rounded-xl p-6 shadow-lg hover:shadow-xl transition-all hover:-translate-y-1"
            >
              <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center mb-4 mx-auto">
                <MdDashboard className="w-6 h-6 text-blue-600" />
              </div>
              <h4 className="font-semibold text-gray-900">Dashboard</h4>
              <p className="text-sm text-gray-600 mt-2">
                View sales analytics and performance
              </p>
            </Link>
            
            <Link
              to="/vendor/products"
              className="bg-white rounded-xl p-6 shadow-lg hover:shadow-xl transition-all hover:-translate-y-1"
            >
              <div className="w-12 h-12 bg-purple-100 rounded-lg flex items-center justify-center mb-4 mx-auto">
                <FiPackage className="w-6 h-6 text-purple-600" />
              </div>
              <h4 className="font-semibold text-gray-900">Products</h4>
              <p className="text-sm text-gray-600 mt-2">
                Manage your products and inventory
              </p>
            </Link>
            
            <Link
              to="/vendor/products/new"
              className="bg-white rounded-xl p-6 shadow-lg hover:shadow-xl transition-all hover:-translate-y-1"
            >
              <div className="w-12 h-12 bg-green-100 rounded-lg flex items-center justify-center mb-4 mx-auto">
                <MdStore className="w-6 h-6 text-green-600" />
              </div>
              <h4 className="font-semibold text-gray-900">Add Product</h4>
              <p className="text-sm text-gray-600 mt-2">
                List new items for sale
              </p>
            </Link>
            
            <Link
              to="/vendor/analytics"
              className="bg-white rounded-xl p-6 shadow-lg hover:shadow-xl transition-all hover:-translate-y-1"
            >
              <div className="w-12 h-12 bg-orange-100 rounded-lg flex items-center justify-center mb-4 mx-auto">
                <MdAnalytics className="w-6 h-6 text-orange-600" />
              </div>
              <h4 className="font-semibold text-gray-900">Analytics</h4>
              <p className="text-sm text-gray-600 mt-2">
                Detailed sales reports and insights
              </p>
            </Link>
          </div>
          
          <div className="bg-white rounded-xl p-6 shadow-sm">
            <h3 className="font-semibold text-gray-900 mb-4">Quick Tips for Success</h3>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="text-left">
                <div className="flex items-center mb-2">
                  <div className="w-2 h-2 bg-green-500 rounded-full mr-2"></div>
                  <span className="font-medium">Quality Images</span>
                </div>
                <p className="text-sm text-gray-600">Use clear, high-quality product photos</p>
              </div>
              <div className="text-left">
                <div className="flex items-center mb-2">
                  <div className="w-2 h-2 bg-green-500 rounded-full mr-2"></div>
                  <span className="font-medium">Fast Shipping</span>
                </div>
                <p className="text-sm text-gray-600">Process orders within 24 hours</p>
              </div>
              <div className="text-left">
                <div className="flex items-center mb-2">
                  <div className="w-2 h-2 bg-green-500 rounded-full mr-2"></div>
                  <span className="font-medium">Customer Service</span>
                </div>
                <p className="text-sm text-gray-600">Respond to customer queries quickly</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto py-12 px-4">
      {/* Header */}
      <div className="text-center mb-12">
        <h1 className="text-4xl font-bold text-gray-900 mb-4">
          Start Your Selling Journey
        </h1>
        <p className="text-xl text-gray-600 max-w-3xl mx-auto">
          Join India's fastest growing marketplace for sellers. 
          Whether you're a small business or established brand, we've got you covered.
        </p>
      </div>

      {/* Status or Form */}
      {!showForm ? (
        <div className="mb-12">
          {renderStatus()}
        </div>
      ) : (
        <div className="mb-12">
          <VendorRequestForm onClose={() => setShowForm(false)} />
        </div>
      )}

      {/* Why Choose MarketStack */}
      <div className="mb-12">
        <h2 className="text-3xl font-bold text-gray-900 mb-8 text-center">
          Why Thousands of Sellers Choose MarketStack
        </h2>
        
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          <div className="bg-white rounded-2xl shadow-lg p-8 hover:shadow-xl transition-shadow">
            <div className="w-16 h-16 bg-gradient-to-r from-blue-500 to-cyan-400 rounded-xl flex items-center justify-center mb-6">
              <FiDollarSign className="w-8 h-8 text-white" />
            </div>
            <h3 className="text-xl font-semibold text-gray-900 mb-4">
              Higher Earnings
            </h3>
            <ul className="space-y-3 text-gray-600">
              <li className="flex items-center">
                <div className="w-2 h-2 bg-blue-500 rounded-full mr-3"></div>
                Competitive commission rates
              </li>
              <li className="flex items-center">
                <div className="w-2 h-2 bg-blue-500 rounded-full mr-3"></div>
                Weekly payments
              </li>
              <li className="flex items-center">
                <div className="w-2 h-2 bg-blue-500 rounded-full mr-3"></div>
                No hidden fees
              </li>
            </ul>
          </div>

          <div className="bg-white rounded-2xl shadow-lg p-8 hover:shadow-xl transition-shadow">
            <div className="w-16 h-16 bg-gradient-to-r from-purple-500 to-pink-500 rounded-xl flex items-center justify-center mb-6">
              <FiUsers className="w-8 h-8 text-white" />
            </div>
            <h3 className="text-xl font-semibold text-gray-900 mb-4">
              Massive Reach
            </h3>
            <ul className="space-y-3 text-gray-600">
              <li className="flex items-center">
                <div className="w-2 h-2 bg-purple-500 rounded-full mr-3"></div>
                10+ million active buyers
              </li>
              <li className="flex items-center">
                <div className="w-2 h-2 bg-purple-500 rounded-full mr-3"></div>
                Pan-India delivery network
              </li>
              <li className="flex items-center">
                <div className="w-2 h-2 bg-purple-500 rounded-full mr-3"></div>
                24/7 customer support
              </li>
            </ul>
          </div>

          <div className="bg-white rounded-2xl shadow-lg p-8 hover:shadow-xl transition-shadow">
            <div className="w-16 h-16 bg-gradient-to-r from-green-500 to-emerald-400 rounded-xl flex items-center justify-center mb-6">
              <FiTrendingUp className="w-8 h-8 text-white" />
            </div>
            <h3 className="text-xl font-semibold text-gray-900 mb-4">
              Growth Tools
            </h3>
            <ul className="space-y-3 text-gray-600">
              <li className="flex items-center">
                <div className="w-2 h-2 bg-green-500 rounded-full mr-3"></div>
                Advanced analytics dashboard
              </li>
              <li className="flex items-center">
                <div className="w-2 h-2 bg-green-500 rounded-full mr-3"></div>
                Marketing & promotion tools
              </li>
              <li className="flex items-center">
                <div className="w-2 h-2 bg-green-500 rounded-full mr-3"></div>
                Inventory management
              </li>
            </ul>
          </div>
        </div>
      </div>

      {/* Seller Success Stories */}
      <div className="bg-gradient-to-r from-primary-50 to-purple-50 rounded-2xl p-8 mb-12">
        <h2 className="text-2xl font-bold text-gray-900 mb-8 text-center">
          Success Stories from Our Sellers
        </h2>
        
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          <div className="bg-white rounded-xl p-6">
            <div className="flex items-center mb-4">
              <div className="w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center mr-4">
                <FiShoppingBag className="w-6 h-6 text-blue-600" />
              </div>
              <div>
                <h4 className="font-semibold text-gray-900">Fashion Store</h4>
                <p className="text-sm text-gray-600">Clothing & Accessories</p>
              </div>
            </div>
            <p className="text-gray-600 italic">
              "Started with just 20 products, now selling 500+ items monthly. 
              MarketStack helped me reach customers across India."
            </p>
            <div className="mt-4 text-primary-600 font-medium">
              ↗️ 300% growth in 6 months
            </div>
          </div>

          <div className="bg-white rounded-xl p-6">
            <div className="flex items-center mb-4">
              <div className="w-12 h-12 bg-purple-100 rounded-full flex items-center justify-center mr-4">
                <FiPackage className="w-6 h-6 text-purple-600" />
              </div>
              <div>
                <h4 className="font-semibold text-gray-900">Gadget Hub</h4>
                <p className="text-sm text-gray-600">Electronics & Mobiles</p>
              </div>
            </div>
            <p className="text-gray-600 italic">
              "As a small electronics seller, the logistics support and payment 
              system made scaling my business effortless."
            </p>
            <div className="mt-4 text-primary-600 font-medium">
              📈 ₹50L+ monthly sales
            </div>
          </div>

          <div className="bg-white rounded-xl p-6">
            <div className="flex items-center mb-4">
              <div className="w-12 h-12 bg-green-100 rounded-full flex items-center justify-center mr-4">
                <FiShield className="w-6 h-6 text-green-600" />
              </div>
              <div>
                <h4 className="font-semibold text-gray-900">Home Essentials</h4>
                <p className="text-sm text-gray-600">Home & Kitchen</p>
              </div>
            </div>
            <p className="text-gray-600 italic">
              "The vendor dashboard and analytics helped me optimize inventory 
              and increase profits by 40% in just 3 months."
            </p>
            <div className="mt-4 text-primary-600 font-medium">
              ⭐ 4.8/5 customer rating
            </div>
          </div>
        </div>
      </div>

      {/* Popular Categories */}
      <div className="mb-12">
        <h2 className="text-2xl font-bold text-gray-900 mb-6 text-center">
          Top Selling Categories
        </h2>
        <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-4">
          {[
            { name: 'Fashion', icon: '👕', color: 'bg-pink-100 text-pink-700' },
            { name: 'Electronics', icon: '📱', color: 'bg-blue-100 text-blue-700' },
            { name: 'Home', icon: '🏠', color: 'bg-green-100 text-green-700' },
            { name: 'Beauty', icon: '💄', color: 'bg-purple-100 text-purple-700' },
            { name: 'Sports', icon: '⚽', color: 'bg-orange-100 text-orange-700' },
            { name: 'Books', icon: '📚', color: 'bg-yellow-100 text-yellow-700' },
          ].map((category, index) => (
            <div key={index} className="bg-white rounded-xl p-4 text-center shadow-sm hover:shadow-md transition-shadow">
              <div className="text-2xl mb-2">{category.icon}</div>
              <div className={`text-sm font-medium ${category.color}`}>{category.name}</div>
            </div>
          ))}
        </div>
      </div>

      {/* Call to Action */}
      {!showForm && vendorRequestStatus === 'none' && (
        <div className="bg-gradient-to-r from-primary-600 to-purple-600 rounded-2xl p-8 text-center text-white">
          <h2 className="text-2xl font-bold mb-4">
            Ready to Start Selling?
          </h2>
          <p className="mb-6 opacity-90 max-w-2xl mx-auto">
            Join thousands of successful sellers on India's fastest growing marketplace. 
            No setup fees, no monthly charges.
          </p>
          <button
            onClick={() => setShowForm(true)}
            className="bg-white text-primary-600 px-8 py-3 rounded-lg font-semibold hover:bg-gray-100 transition-colors"
          >
            Apply Now - Get Started in 5 Minutes
          </button>
          
          <div className="mt-8 grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="flex items-center justify-center">
              <FiHeadphones className="w-5 h-5 mr-2" />
              <span>24/7 Seller Support</span>
            </div>
            <div className="flex items-center justify-center">
              <FiShield className="w-5 h-5 mr-2" />
              <span>Secure Payments</span>
            </div>
            <div className="flex items-center justify-center">
              <FiTrendingUp className="w-5 h-5 mr-2" />
              <span>Growth Tools</span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default VendorRequest;