
import { useState, useCallback, createContext, useContext } from 'react';

export interface MapAction {
  type: 'VIEW_LOCATION' | 'GET_DIRECTIONS' | 'CLEAR_ROUTE';
  shipmentId: string;
  coordinates: [number, number];
  destination?: string;
}

export const useMapControl = () => {
  const [activeAction, setActiveAction] = useState<MapAction | null>(null);
  const [selectedShipment, setSelectedShipment] = useState<string | null>(null);

  const viewLocation = useCallback((shipmentId: string, coordinates: [number, number]) => {
    console.log('Map Control: View location for', shipmentId, coordinates);
    setActiveAction({
      type: 'VIEW_LOCATION',
      shipmentId,
      coordinates
    });
    setSelectedShipment(shipmentId);
  }, []);

  const getDirections = useCallback((shipmentId: string, coordinates: [number, number], destination: string) => {
    console.log('Map Control: Get directions for', shipmentId, coordinates);
    setActiveAction({
      type: 'GET_DIRECTIONS',
      shipmentId,
      coordinates,
      destination
    });
    setSelectedShipment(shipmentId);
  }, []);

  const clearAction = useCallback(() => {
    console.log('Map Control: Clear action');
    setActiveAction(null);
    setSelectedShipment(null);
  }, []);

  return {
    activeAction,
    selectedShipment,
    viewLocation,
    getDirections,
    clearAction
  };
};

// Context for sharing map control across components
export const MapControlContext = createContext<ReturnType<typeof useMapControl> | null>(null);

export const useMapControlContext = () => {
  const context = useContext(MapControlContext);
  if (!context) {
    throw new Error('useMapControlContext must be used within MapControlContext');
  }
  return context;
};
