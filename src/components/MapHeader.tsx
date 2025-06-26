
import React from 'react';

interface MapHeaderProps {
  isConnected: boolean;
  liveLocation: { lat: number; lng: number } | null;
  weatherData: any;
  loading: boolean;
  shipmentsCount: number;
}

const MapHeader: React.FC<MapHeaderProps> = ({ 
  isConnected, 
  liveLocation, 
  weatherData, 
  loading, 
  shipmentsCount 
}) => {
  return (
    <div className="p-4 border-b">
      <div className="flex justify-between items-center">
        <h3 className="text-lg font-medium text-gray-800">📍 Live Shipment Tracking Map</h3>
        <div className="flex items-center space-x-4">
          <div className={`flex items-center ${isConnected ? 'text-green-600' : 'text-red-600'}`}>
            <div className={`w-2 h-2 rounded-full mr-2 animate-pulse ${isConnected ? 'bg-green-500' : 'bg-red-500'}`}></div>
            {isConnected ? 'Live GPS' : 'GPS Offline'}
          </div>
          {liveLocation && (
            <div className="flex items-center text-sm text-red-600">
              <div className="w-2 h-2 rounded-full bg-red-500 mr-2 animate-pulse"></div>
              <span>🔴 Live Location Active</span>
            </div>
          )}
          {weatherData && (
            <div className="flex items-center text-sm text-gray-600">
              <img 
                src={`https://openweathermap.org/img/wn/${weatherData.weather[0].icon}.png`} 
                alt={weatherData.weather[0].description}
                className="w-6 h-6 mr-2"
              />
              <span>{Math.round(weatherData.main.temp)}°C</span>
            </div>
          )}
        </div>
      </div>
      <div className="text-sm text-gray-500 mt-1">
        {loading ? 'Updating positions...' : `Tracking ${shipmentsCount} shipments ${liveLocation ? '+ 1 live location' : ''} • Updates every 10s`}
      </div>
    </div>
  );
};

export default MapHeader;
