
import React from 'react';
import { MapAction } from '../hooks/useMapControl';
import { Button } from './ui/button';

interface MapControlsProps {
  activeAction: MapAction | null;
  selectedShipment: string | null;
  onClearAction: () => void;
}

const MapControls: React.FC<MapControlsProps> = ({
  activeAction,
  selectedShipment,
  onClearAction
}) => {
  if (!activeAction) return null;

  return (
    <div className="absolute top-4 right-4 bg-white rounded-lg shadow-md p-4 max-w-sm">
      <div className="flex items-center justify-between mb-3">
        <h4 className="font-medium text-gray-800">
          {activeAction.type === 'VIEW_LOCATION' ? '📍 Viewing Location' : '🗺️ Route Active'}
        </h4>
        <button
          onClick={onClearAction}
          className="text-gray-400 hover:text-gray-600"
        >
          <i className="fas fa-times"></i>
        </button>
      </div>

      <div className="space-y-2 text-sm">
        <div>
          <span className="text-gray-500">Shipment:</span>
          <span className="ml-1 font-mono text-blue-600">{activeAction.shipmentId}</span>
        </div>
        
        <div>
          <span className="text-gray-500">GPS:</span>
          <span className="ml-1 font-mono text-green-600">
            {activeAction.coordinates[1].toFixed(6)}, {activeAction.coordinates[0].toFixed(6)}
          </span>
        </div>

        {activeAction.destination && (
          <div>
            <span className="text-gray-500">Destination:</span>
            <span className="ml-1">{activeAction.destination}</span>
          </div>
        )}
      </div>

      {activeAction.type === 'GET_DIRECTIONS' && (
        <div className="mt-3 p-2 bg-blue-50 rounded text-xs">
          <div className="flex items-center text-blue-700">
            <i className="fas fa-route mr-2"></i>
            Route displayed on map
          </div>
        </div>
      )}

      <div className="mt-3 flex gap-2">
        <Button
          onClick={onClearAction}
          variant="outline"
          size="sm"
          className="flex-1"
        >
          Clear Map
        </Button>
      </div>
    </div>
  );
};

export default MapControls;
