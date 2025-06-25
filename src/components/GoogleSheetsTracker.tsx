
import React, { useState, useEffect } from 'react';
import { useGoogleSheets } from '../hooks/useGoogleSheets';
import { googleSheetsService } from '../services/GoogleSheetsService';

const GoogleSheetsTracker = () => {
  const { shipments, loading, error, lastUpdate, isConnected, refreshData } = useGoogleSheets({
    enabled: true,
    simulateMovement: true
  });

  const [animatingShipments, setAnimatingShipments] = useState<Set<string>>(new Set());

  // Track shipments that have updated GPS coordinates
  useEffect(() => {
    const updatedShipments = new Set<string>();
    shipments.forEach(shipment => {
      if (shipment.status === 'In Transit') {
        updatedShipments.add(shipment.rfidTag);
      }
    });
    
    setAnimatingShipments(updatedShipments);
    
    // Clear animation after 2 seconds
    const timer = setTimeout(() => {
      setAnimatingShipments(new Set());
    }, 2000);

    return () => clearTimeout(timer);
  }, [shipments]);

  const getStatusColor = (status: string) => {
    switch (status.toLowerCase()) {
      case 'in transit':
        return 'bg-blue-500';
      case 'delivered':
        return 'bg-green-500';
      case 'delayed':
        return 'bg-red-500';
      case 'checkpoint':
        return 'bg-yellow-500';
      default:
        return 'bg-gray-500';
    }
  };

  const getPriorityColor = (priority: string) => {
    switch (priority.toLowerCase()) {
      case 'high':
        return 'text-red-600';
      case 'medium':
        return 'text-yellow-600';
      case 'low':
        return 'text-green-600';
      default:
        return 'text-gray-600';
    }
  };

  const getMovementIcon = (status: string, rfidTag: string) => {
    if (status.toLowerCase() === 'in transit' && animatingShipments.has(rfidTag)) {
      return (
        <div className="flex items-center">
          <i className="fas fa-truck text-blue-600 animate-pulse mr-2"></i>
          <span className="text-xs text-blue-600 animate-pulse">Moving...</span>
        </div>
      );
    }
    return null;
  };

  return (
    <div className="bg-white rounded-lg shadow mb-6">
      <div className="p-4 border-b">
        <div className="flex justify-between items-center">
          <h3 className="text-lg font-medium text-gray-800">
            🚛 Real-Time Shipment Tracking
          </h3>
          <div className="flex items-center space-x-4">
            <div className={`flex items-center ${isConnected ? 'text-green-600' : 'text-red-600'}`}>
              <div className={`w-2 h-2 rounded-full mr-2 animate-pulse ${isConnected ? 'bg-green-500' : 'bg-red-500'}`}></div>
              {isConnected ? 'Live Tracking' : 'Connection Lost'}
            </div>
            <button
              onClick={refreshData}
              disabled={loading}
              className="px-3 py-1 text-sm bg-blue-500 text-white rounded hover:bg-blue-600 disabled:opacity-50 transition-colors"
            >
              {loading ? (
                <><i className="fas fa-spinner fa-spin mr-1"></i>Updating...</>
              ) : (
                <><i className="fas fa-sync mr-1"></i>Refresh</>
              )}
            </button>
          </div>
        </div>
        {lastUpdate && (
          <div className="flex items-center mt-1 text-sm text-gray-500">
            <i className="fas fa-clock mr-1"></i>
            Last updated: {lastUpdate.toLocaleTimeString()} 
            <span className="ml-2 text-xs bg-gray-100 px-2 py-1 rounded">
              Auto-refresh every 10s
            </span>
          </div>
        )}
      </div>

      <div className="p-4">
        {error && (
          <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded flex items-center">
            <i className="fas fa-exclamation-triangle text-red-600 mr-2"></i>
            <p className="text-red-700">Connection Error: {error}</p>
          </div>
        )}

        {loading && shipments.length === 0 ? (
          <div className="text-center py-8">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-500 mx-auto"></div>
            <p className="mt-2 text-gray-600">Loading live tracking data...</p>
          </div>
        ) : (
          <div className="space-y-4">
            {shipments.map((shipment, index) => (
              <div key={`${shipment.rfidTag}-${index}`} className={`border rounded-lg p-4 hover:bg-gray-50 transition-all ${
                animatingShipments.has(shipment.rfidTag) ? 'ring-2 ring-blue-200 bg-blue-50' : ''
              }`}>
                <div className="flex justify-between items-start">
                  <div className="flex-1">
                    <div className="flex items-center mb-2">
                      <span className={`inline-block w-3 h-3 rounded-full mr-2 ${getStatusColor(shipment.status)} ${
                        shipment.status.toLowerCase() === 'in transit' ? 'animate-pulse' : ''
                      }`}></span>
                      <h4 className="font-medium text-gray-800">{shipment.productDescription}</h4>
                      <span className={`ml-2 text-sm font-medium ${getPriorityColor(shipment.priority)}`}>
                        {shipment.priority}
                      </span>
                      {getMovementIcon(shipment.status, shipment.rfidTag)}
                    </div>
                    
                    <div className="grid grid-cols-2 gap-4 text-sm">
                      <div>
                        <span className="text-gray-500">RFID:</span>
                        <span className="ml-1 font-mono text-blue-600">{shipment.rfidTag}</span>
                      </div>
                      <div>
                        <span className="text-gray-500">Status:</span>
                        <span className={`ml-1 font-medium ${
                          shipment.status.toLowerCase() === 'in transit' ? 'text-blue-600' :
                          shipment.status.toLowerCase() === 'delivered' ? 'text-green-600' :
                          shipment.status.toLowerCase() === 'delayed' ? 'text-red-600' :
                          'text-yellow-600'
                        }`}>{shipment.status}</span>
                      </div>
                      <div>
                        <span className="text-gray-500">Destination:</span>
                        <span className="ml-1">{shipment.destination}</span>
                      </div>
                      <div>
                        <span className="text-gray-500">ETA:</span>
                        <span className="ml-1">{shipment.estimatedDelivery}</span>
                      </div>
                    </div>

                    {shipment.lastGps && (
                      <div className="mt-2 text-sm bg-gray-50 p-2 rounded">
                        <div className="flex items-center justify-between">
                          <div>
                            <span className="text-gray-500">Live GPS:</span>
                            <span className="ml-1 font-mono text-green-600">{shipment.lastGps}</span>
                          </div>
                          <div className="flex space-x-2">
                            <button 
                              onClick={() => {
                                const coords = googleSheetsService.parseGPS(shipment.lastGps);
                                if (coords) {
                                  window.open(`https://maps.google.com/?q=${coords[1]},${coords[0]}`, '_blank');
                                }
                              }}
                              className="text-blue-600 hover:underline text-xs flex items-center"
                            >
                              <i className="fas fa-map-marker-alt mr-1"></i>
                              View Location
                            </button>
                            <button 
                              onClick={() => {
                                const coords = googleSheetsService.parseGPS(shipment.lastGps);
                                if (coords) {
                                  window.open(`https://www.google.com/maps/dir/?api=1&destination=${coords[1]},${coords[0]}`, '_blank');
                                }
                              }}
                              className="text-green-600 hover:underline text-xs flex items-center"
                            >
                              <i className="fas fa-route mr-1"></i>
                              Get Directions
                            </button>
                          </div>
                        </div>
                        {shipment.status.toLowerCase() === 'in transit' && (
                          <div className="mt-1 text-xs text-blue-600 flex items-center">
                            <i className="fas fa-satellite-dish mr-1"></i>
                            Real-time GPS tracking active
                          </div>
                        )}
                      </div>
                    )}
                  </div>

                  {shipment.qrCodeUrl && (
                    <div className="ml-4 text-center">
                      <img 
                        src={shipment.qrCodeUrl} 
                        alt="QR Code"
                        className="w-16 h-16 border rounded"
                      />
                      <p className="text-xs text-gray-500 mt-1">Scan Code</p>
                    </div>
                  )}
                </div>
              </div>
            ))}

            {shipments.length === 0 && !loading && (
              <div className="text-center py-8 text-gray-500">
                <i className="fas fa-shipping-fast text-4xl mb-4"></i>
                <p>No active shipments found</p>
                <p className="text-sm">Check your Google Sheets connection</p>
              </div>
            )}
          </div>
        )}

        {shipments.length > 0 && (
          <div className="mt-4 p-3 bg-green-50 border border-green-200 rounded text-sm">
            <div className="flex items-center">
              <i className="fas fa-info-circle text-green-600 mr-2"></i>
              <span className="text-green-800">
                Tracking {shipments.length} shipments • 
                {shipments.filter(s => s.status.toLowerCase() === 'in transit').length} in transit • 
                Updates every 10 seconds
              </span>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default GoogleSheetsTracker;
