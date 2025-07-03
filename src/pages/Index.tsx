import React, { useState, useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { Navigate } from 'react-router-dom';
import { useMapControl, MapControlContext } from '../hooks/useMapControl';
import Navigation from '../components/Navigation';
import OfflineIndicator from '../components/OfflineIndicator';
import StatsOverview from '../components/StatsOverview';
import TrackingMap from '../components/TrackingMap';
import ShipmentList from '../components/ShipmentList';
import EnhancedScanningInterface from '../components/EnhancedScanningInterface';
import ProductionScanningInterface from '../components/ProductionScanningInterface';
import SecurityDashboard from '../components/SecurityDashboard';
import QRCodeGenerator from '../components/QRCodeGenerator';
import Footer from '../components/Footer';
import GoogleSheetsTracker from '../components/GoogleSheetsTracker';
import GoogleSheetsSetup from '../components/GoogleSheetsSetup';
import TrackingStatus from '../components/TrackingStatus';

const Index = () => {
  const { isAuthenticated, loading } = useAuth();
  const [stealthMode, setStealthMode] = useState(true);
  const [isOnline, setIsOnline] = useState(navigator.onLine);
  
  const mapControl = useMapControl();

  useEffect(() => {
    const handleOnline = () => setIsOnline(true);
    const handleOffline = () => setIsOnline(false);

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);

    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900 flex items-center justify-center relative overflow-hidden">
        {/* Animated background */}
        <div className="absolute inset-0 bg-grid-white/[0.02] bg-[length:50px_50px]" />
        <div className="absolute inset-0 bg-gradient-to-r from-transparent via-cyan-500/10 to-transparent animate-pulse" />
        
        {/* Loading content */}
        <div className="text-center relative z-10">
          <div className="relative mb-8">
            <img 
              src="/lovable-uploads/a4719a29-985a-4f86-b9f2-d378f5e7fab5.png" 
              alt="AFRO-TRACK Logo" 
              className="w-20 h-20 object-cover rounded-xl mx-auto mb-4 border-2 border-cyan-400/50 animate-pulse-glow"
            />
            <div className="absolute inset-0 rounded-xl bg-gradient-to-t from-cyan-400/20 to-transparent" />
          </div>
          
          <div className="loading-spinner mx-auto mb-6"></div>
          
          <h2 className="text-2xl font-bold bg-gradient-to-r from-cyan-400 via-purple-400 to-cyan-400 bg-clip-text text-transparent mb-2">
            AFRO-TRACK
          </h2>
          <p className="text-slate-300 text-sm animate-pulse">Initializing Quantum Systems...</p>
          
          <div className="loading-dots mt-4 justify-center">
            <span></span>
            <span></span>
            <span></span>
          </div>
        </div>
      </div>
    );
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  return (
    <MapControlContext.Provider value={mapControl}>
      <div className={`min-h-screen transition-all duration-500 ${stealthMode ? 'stealth-mode' : 'bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900'}`}>
        {/* Background effects */}
        <div className="fixed inset-0 bg-grid-white/[0.02] bg-[length:50px_50px] pointer-events-none" />
        <div className="fixed inset-0 bg-gradient-to-br from-cyan-500/5 via-transparent to-purple-500/5 pointer-events-none" />
        
        <Navigation stealthMode={stealthMode} onToggleStealth={() => setStealthMode(!stealthMode)} />
        <OfflineIndicator isOnline={isOnline} />
        <TrackingStatus />
        
        <div className="w-full px-4 sm:px-6 lg:px-8 py-6 relative z-10">
          {/* Header Section - Full Width */}
          <div className="w-full flex justify-between items-center mb-8 px-4">
            <div className="flex items-center space-x-4">
              <img 
                src="/lovable-uploads/a4719a29-985a-4f86-b9f2-d378f5e7fab5.png" 
                alt="AFRO-TRACK Logo" 
                className="w-12 h-12 object-cover rounded-lg border-2 border-cyan-400/50"
              />
              <div>
                <h1 className={`text-3xl font-bold ${stealthMode ? 'text-slate-100' : 'bg-gradient-to-r from-cyan-400 to-purple-400 bg-clip-text text-transparent'}`}>
                  Command Center
                </h1>
                <p className="text-slate-400 text-sm">Next-Generation Logistics Intelligence</p>
              </div>
            </div>
            <button className="btn-futuristic bg-gradient-to-r from-cyan-600 to-purple-600 hover:from-cyan-500 hover:to-purple-500 text-white px-6 py-3 rounded-lg text-sm font-medium flex items-center transition-all duration-300 transform hover:scale-105 shadow-lg shadow-cyan-500/25">
              <i className="fas fa-plus mr-2"></i> Deploy New Shipment
            </button>
          </div>

          {/* Stats Overview - Full Width */}
          <div className="w-full mb-8">
            <StatsOverview />
          </div>
          
          {/* Tracking Map - Full Width */}
          <div className="w-full mb-8">
            <TrackingMap />
          </div>
          
          {/* Google Sheets Integration - Full Width Grid */}
          <div className="w-full grid grid-cols-1 xl:grid-cols-2 gap-6 mb-8">
            <GoogleSheetsSetup />
            <GoogleSheetsTracker />
          </div>
          
          {/* Main Operations Grid - Full Width */}
          <div className="w-full grid grid-cols-1 xl:grid-cols-2 gap-6 mb-8">
            <ShipmentList stealthMode={stealthMode} />
            <ProductionScanningInterface />
          </div>
          
          {/* QR Tools Grid - Full Width */}
          <div className="w-full grid grid-cols-1 xl:grid-cols-2 gap-6 mb-8">
            <QRCodeGenerator />
            <SecurityDashboard 
              stealthMode={stealthMode}
              onToggleStealth={() => setStealthMode(!stealthMode)}
            />
          </div>
        </div>
        
        <Footer />
      </div>
    </MapControlContext.Provider>
  );
};

export default Index;
