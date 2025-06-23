
import React from 'react';

const Footer = () => {
  return (
    <footer className="bg-dark text-gray-400 py-6 mt-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col md:flex-row justify-between items-center">
          <div className="mb-4 md:mb-0">
            <div className="flex items-center">
              <i className="fas fa-map-marked-alt text-xl mr-2 text-secondary"></i>
              <span className="text-lg font-bold text-white">AFRO-TRACK</span>
            </div>
            <p className="text-sm mt-1">Resilient Shipment Tracking for Africa</p>
          </div>
          <div className="flex space-x-6">
            <a href="#" className="hover:text-white transition-colors">
              <i className="fab fa-github"></i>
            </a>
            <a href="#" className="hover:text-white transition-colors">
              <i className="fab fa-twitter"></i>
            </a>
            <a href="#" className="hover:text-white transition-colors">
              <i className="fab fa-linkedin"></i>
            </a>
          </div>
        </div>
        <div className="mt-6 pt-6 border-t border-gray-700 text-center text-sm">
          <p>© 2023 AFRO-TRACK. Designed for resilience in Africa's toughest conditions.</p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
