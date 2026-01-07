import React from 'react';
import { Link } from 'react-router-dom';
import { FiShoppingBag, FiPackage, FiShield, FiHeadphones } from 'react-icons/fi';
import { ROUTES } from '../../constants/routes.js';

const Footer = () => {
  return (
    <footer className="bg-gray-900 text-white mt-16">
      <div className="container mx-auto px-4 py-12">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
          {/* Company Info */}
          <div>
            <div className="flex items-center space-x-2 mb-4">
              <div className="w-10 h-10 bg-gradient-to-r from-primary-400 to-purple-500 rounded-lg flex items-center justify-center">
                <span className="text-white font-bold text-xl">MS</span>
              </div>
              <span className="text-2xl font-bold">
                Market<span className="text-primary-400">Stack</span>
              </span>
            </div>
            <p className="text-gray-400 mb-4">
              Your one-stop multi-vendor eCommerce platform. Connect with thousands of vendors and customers worldwide.
            </p>
          </div>

          {/* Quick Links */}
          <div>
            <h3 className="text-lg font-semibold mb-4">Quick Links</h3>
            <ul className="space-y-2">
              <li>
                <Link to={ROUTES.HOME} className="text-gray-400 hover:text-white">
                  Home
                </Link>
              </li>
              <li>
                <Link to={ROUTES.PRODUCTS} className="text-gray-400 hover:text-white">
                  Products
                </Link>
              </li>
              <li>
                <Link to={ROUTES.REGISTER} className="text-gray-400 hover:text-white">
                  Become a Vendor
                </Link>
              </li>
              <li>
                <Link to="#" className="text-gray-400 hover:text-white">
                  About Us
                </Link>
              </li>
            </ul>
          </div>

          {/* Features */}
          <div>
            <h3 className="text-lg font-semibold mb-4">Why MarketStack?</h3>
            <div className="space-y-3">
              <div className="flex items-start space-x-3">
                <FiShoppingBag className="w-5 h-5 text-primary-400 mt-1" />
                <span className="text-gray-400">Shop from Multiple Vendors</span>
              </div>
              <div className="flex items-start space-x-3">
                <FiPackage className="w-5 h-5 text-primary-400 mt-1" />
                <span className="text-gray-400">Secure Delivery</span>
              </div>
              <div className="flex items-start space-x-3">
                <FiShield className="w-5 h-5 text-primary-400 mt-1" />
                <span className="text-gray-400">Buyer Protection</span>
              </div>
              <div className="flex items-start space-x-3">
                <FiHeadphones className="w-5 h-5 text-primary-400 mt-1" />
                <span className="text-gray-400">24/7 Support</span>
              </div>
            </div>
          </div>

          {/* Contact */}
          <div>
            <h3 className="text-lg font-semibold mb-4">Contact Us</h3>
            <ul className="space-y-2 text-gray-400">
              <li>support@marketstack.com</li>
              <li>+923021199258</li>
              <li>Nankana Sahib</li>
              <li>Punjab, Pakistan</li>
            </ul>
          </div>
        </div>

        <div className="border-t border-gray-800 mt-8 pt-8 text-center text-gray-400">
          <p>&copy; {new Date().getFullYear()} MarketStack. All rights reserved.</p>
          <p className="mt-2 text-sm">Multi-Vendor eCommerce Platform</p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;