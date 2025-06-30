
import { useAuth } from '../contexts/AuthContext';
import { Navigate } from 'react-router-dom';
import Navigation from '../components/Navigation';
import TrackingMap from '../components/TrackingMap';
import ShipmentList from '../components/ShipmentList';
import StatsOverview from '../components/StatsOverview';
import GoogleSheetsTracker from '../components/GoogleSheetsTracker';
import SecurityDashboard from '../components/SecurityDashboard';
import { MapControlContext, useMapControl } from '../hooks/useMapControl';

const Index = () => {
  const { user } = useAuth();
  const mapControl = useMapControl();

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  return (
    <MapControlContext.Provider value={mapControl}>
      <div className="min-h-screen bg-gradient-to-br from-slate-900 via-gray-900 to-slate-900">
        <Navigation />
        
        <main className="container mx-auto px-4 py-8">
          <div className="space-y-8">
            <StatsOverview />
            
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
              <div className="space-y-6">
                <ShipmentList />
                <SecurityDashboard />
              </div>
              
              <div className="space-y-6">
                <TrackingMap />
                <GoogleSheetsTracker />
              </div>
            </div>
          </div>
        </main>
      </div>
    </MapControlContext.Provider>
  );
};

export default Index;
