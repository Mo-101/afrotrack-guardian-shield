
import React from 'react';
import { SheetShipment } from '../services/GoogleSheetsService';

interface MapLegendProps {
  shipments: SheetShipment[];
  liveLocation: { lat: number; lng: number } | null;
}

const MapLegend: React.FC<MapLegendProps> = ({ shipments, liveLocation }) => {
  return (
    <div className="absolute bottom-4 left-4 bg-white rounded-lg shadow-md p-4">
      <h4 className="font-medium mb-3">🚛 Live Tracking Status</h4>
      <div className="flex flex-col space-y-2">
        {liveLocation && (
          <div className="flex items-center">
            <div className="w-3 h-3 rounded-full bg-red-500 mr-2 animate-pulse"></div>
            <span className="text-sm font-medium text-red-600">🔴 Your Live Location</span>
          </div>
        )}
        <div className="flex items-center">
          <div className="w-3 h-3 rounded-full bg-green-500 mr-2"></div>
          <span className="text-sm">Delivered ({shipments.filter(s => s.status.toLowerCase() === 'delivered').length})</span>
        </div>
        <div className="flex items-center">
          <div className="w-3 h-3 rounded-full bg-blue-500 mr-2 animate-pulse"></div>
          <span className="text-sm">In Transit ({shipments.filter(s => s.status.toLowerCase() === 'in transit').length})</span>
        </div>
        <div className="flex items-center">
          <div className="w-3 h-3 rounded-full bg-purple-500 mr-2"></div>
          <span className="text-sm">Checkpoint ({shipments.filter(s => s.status.toLowerCase() === 'checkpoint').length})</span>
        </div>
        <div className="flex items-center">
          <div className="w-3 h-3 rounded-full bg-red-500 mr-2"></div>
          <span className="text-sm">Delayed ({shipments.filter(s => s.status.toLowerCase() === 'delayed').length})</span>
        </div>
      </div>
      <div className="mt-3 pt-2 border-t text-xs text-gray-500">
        <div className="flex items-center">
          <div className="w-2 h-2 rounded-full bg-green-500 mr-2 animate-pulse"></div>
          Real-time GPS tracking
        </div>
      </div>
    </div>
  );
};

export default MapLegend;
