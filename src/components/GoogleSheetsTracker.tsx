
import React from 'react';
import { useGoogleSheets } from '../hooks/useGoogleSheets';
import { googleSheetsService } from '../services/GoogleSheetsService';

const GoogleSheetsTracker = () => {
  const { shipments, loading, error, lastUpdate, isConnected, refreshData } = useGoogleSheets({
    enabled: true,
    simulateMovement: true
  });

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

  return (
    <div className="bg-white rounded-lg shadow mb-6">
      <div className="p-4 border-b">
        <div className="flex justify-between items-center">
          <h3 className="text-lg font-medium text-gray-800">
            Google Sheets Live Tracking
          </h3>
          <div className="flex items-center space-x-4">
            <div className={`flex items-center ${isConnected ? 'text-green-600' : 'text-red-600'}`}>
              <div className={`w-2 h-2 rounded-full mr-2 ${isConnected ? 'bg-green-500' : 'bg-red-500'}`}></div>
              {isConnected ? 'Connected' : 'Disconnected'}
            </div>
            <button
              onClick={refreshData}
              disabled={loading}
              className="px-3 py-1 text-sm bg-blue-500 text-white rounded hover:bg-blue-600 disabled:opacity-50"
            >
              {loading ? 'Refreshing...' : 'Refresh'}
            </button>
          </div>
        </div>
        {lastUpdate && (
          <p className="text-sm text-gray-500 mt-1">
            Last updated: {lastUpdate.toLocaleTimeString()}
          </p>
        )}
      </div>

      <div className="p-4">
        {error && (
          <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded">
            <p className="text-red-700">Error: {error}</p>
          </div>
        )}

        {loading && shipments.length === 0 ? (
          <div className="text-center py-8">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-500 mx-auto"></div>
            <p className="mt-2 text-gray-600">Loading shipments...</p>
          </div>
        ) : (
          <div className="space-y-4">
            {shipments.map((shipment, index) => (
              <div key={index} className="border rounded-lg p-4 hover:bg-gray-50">
                <div className="flex justify-between items-start">
                  <div className="flex-1">
                    <div className="flex items-center mb-2">
                      <span className={`inline-block w-3 h-3 rounded-full mr-2 ${getStatusColor(shipment.status)}`}></span>
                      <h4 className="font-medium text-gray-800">{shipment.productDescription}</h4>
                      <span className={`ml-2 text-sm font-medium ${getPriorityColor(shipment.priority)}`}>
                        {shipment.priority}
                      </span>
                    </div>
                    
                    <div className="grid grid-cols-2 gap-4 text-sm">
                      <div>
                        <span className="text-gray-500">RFID:</span>
                        <span className="ml-1 font-mono">{shipment.rfidTag}</span>
                      </div>
                      <div>
                        <span className="text-gray-500">Status:</span>
                        <span className="ml-1">{shipment.status}</span>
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
                      <div className="mt-2 text-sm">
                        <span className="text-gray-500">GPS:</span>
                        <span className="ml-1 font-mono">{shipment.lastGps}</span>
                        <button 
                          onClick={() => {
                            const coords = googleSheetsService.parseGPS(shipment.lastGps);
                            if (coords) {
                              window.open(`https://maps.google.com/?q=${coords[1]},${coords[0]}`, '_blank');
                            }
                          }}
                          className="ml-2 text-blue-600 hover:underline"
                        >
                          View on Map
                        </button>
                      </div>
                    )}
                  </div>

                  {shipment.qrCodeUrl && (
                    <div className="ml-4">
                      <img 
                        src={shipment.qrCodeUrl} 
                        alt="QR Code"
                        className="w-16 h-16 border rounded"
                      />
                    </div>
                  )}
                </div>
              </div>
            ))}

            {shipments.length === 0 && !loading && (
              <div className="text-center py-8 text-gray-500">
                No shipments found in Google Sheets
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default GoogleSheetsTracker;
