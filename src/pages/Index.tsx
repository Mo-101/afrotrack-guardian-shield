
import React, { useState, useEffect } from 'react';
import Navigation from '../components/Navigation';
import OfflineIndicator from '../components/OfflineIndicator';
import StatsOverview from '../components/StatsOverview';
import TrackingMap from '../components/TrackingMap';
import ShipmentList from '../components/ShipmentList';
import ScanningInterface from '../components/ScanningInterface';
import SecurityProtocols from '../components/SecurityProtocols';
import Footer from '../components/Footer';

const Index = () => {
  const [stealthMode, setStealthMode] = useState(true);
  const [isOnline, setIsOnline] = useState(false);

  useEffect(() => {
    // Simulate online/offline status
    const interval = setInterval(() => {
      setIsOnline(prev => !prev);
    }, 8000);

    return () => clearInterval(interval);
  }, []);

  return (
    <div className={`min-h-screen transition-all duration-500 ${stealthMode ? 'stealth-mode' : 'bg-gray-100'}`}>
      <Navigation stealthMode={stealthMode} onToggleStealth={() => setStealthMode(!stealthMode)} />
      <OfflineIndicator isOnline={isOnline} />
      
      <div className="max-w-7xl mx-auto py-6 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center mb-6">
          <h2 className={`text-2xl font-bold ${stealthMode ? 'text-gray-100' : 'text-gray-800'}`}>
            Dashboard
          </h2>
          <button className="bg-success hover:bg-green-600 text-white px-4 py-2 rounded-md text-sm font-medium flex items-center transition-colors">
            <i className="fas fa-plus mr-2"></i> New Shipment
          </button>
        </div>

        <StatsOverview />
        <TrackingMap />
        
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <ShipmentList stealthMode={stealthMode} />
          <ScanningInterface />
        </div>
        
        <SecurityProtocols />
      </div>
      
      <Footer />
    </div>
  );
};

export default Index;
