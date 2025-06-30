import React, { useState, useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { Navigate } from 'react-router-dom';
import { useMapControl } from '../hooks/useMapControl';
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

// Map Control Context
const MapControlContext = React.createContext<ReturnType<typeof useMapControl> | null>(null);

export const useMapControlContext = () => {
  const context = React.useContext(MapControlContext);
  if (!context) {
    throw new Error('useMapControlContext must be used within MapControlContext');
  }
  return context;
};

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
      <div className="min-h-screen bg-gray-100 flex items-center justify-center">
        <div className="text-center">
          <i className="fas fa-spinner fa-spin text-4xl text-primary mb-4"></i>
          <p className="text-gray-600">Loading AFRO-TRACK...</p>
        </div>
      </div>
    );
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  return (
    <MapControlContext.Provider value={mapControl}>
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
          <GoogleSheetsSetup />
          <GoogleSheetsTracker />
          
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
            <ShipmentList stealthMode={stealthMode} />
            <ProductionScanningInterface />
          </div>
          
          {/* QR Field Testing Tools */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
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
