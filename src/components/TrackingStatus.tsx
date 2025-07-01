
import React from 'react';
import { usePackageTracker } from '../hooks/usePackageTracker';
import { Button } from './ui/button';

const TrackingStatus = () => {
  const { 
    trackingSession, 
    currentLocation, 
    isTracking, 
    error, 
    stopTracking, 
    getCurrentLocationAndUpdate 
  } = usePackageTracker();

  if (!isTracking || !trackingSession) {
    return null;
  }

  const formatDuration = (startTime: Date) => {
    const now = new Date();
    const diff = now.getTime() - startTime.getTime();
    const minutes = Math.floor(diff / (1000 * 60));
    const hours = Math.floor(minutes / 60);
    
    if (hours > 0) {
      return `${hours}h ${minutes % 60}m`;
    }
    return `${minutes}m`;
  };

  return (
    <div className="fixed top-20 right-4 z-50 bg-gradient-to-r from-blue-600 to-purple-600 text-white rounded-lg shadow-lg p-4 max-w-sm">
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center">
          <div className="w-3 h-3 rounded-full bg-green-400 mr-2 animate-pulse"></div>
          <h3 className="font-bold text-sm">🔴 LIVE TRACKING</h3>
        </div>
        <button
          onClick={stopTracking}
          className="text-white/80 hover:text-white text-lg"
        >
          ×
        </button>
      </div>
      
      <div className="space-y-2 text-sm">
        <div>
          <span className="font-medium">Package:</span>
          <div className="text-xs text-blue-100">{trackingSession.productName}</div>
        </div>
        
        <div>
          <span className="font-medium">RFID:</span>
          <div className="text-xs font-mono text-blue-100">{trackingSession.rfid}</div>
        </div>
        
        <div className="grid grid-cols-2 gap-2 text-xs">
          <div>
            <span className="text-blue-200">Duration:</span>
            <div className="font-medium">{formatDuration(trackingSession.startTime)}</div>
          </div>
          <div>
            <span className="text-blue-200">Updates:</span>
            <div className="font-medium">{trackingSession.updateCount}</div>
          </div>
        </div>
        
        {currentLocation && (
          <div className="bg-black/20 rounded p-2">
            <div className="text-xs text-blue-200 mb-1">Current GPS:</div>
            <div className="text-xs font-mono">
              {currentLocation.lat.toFixed(6)}, {currentLocation.lng.toFixed(6)}
            </div>
          </div>
        )}
        
        {trackingSession.lastUpdate && (
          <div className="text-xs text-blue-200">
            Last update: {trackingSession.lastUpdate.toLocaleTimeString()}
          </div>
        )}
        
        {error && (
          <div className="text-xs text-red-200 bg-red-500/20 rounded p-1">
            {error}
          </div>
        )}
      </div>
      
      <div className="flex gap-2 mt-3">
        <Button
          size="sm"
          variant="secondary"
          onClick={getCurrentLocationAndUpdate}
          className="text-xs"
        >
          📍 Update Now
        </Button>
        <Button
          size="sm"
          variant="outline"
          onClick={stopTracking}
          className="text-xs text-white border-white/50 hover:bg-white/10"
        >
          ⏹️ Stop
        </Button>
      </div>
    </div>
  );
};

export default TrackingStatus;
