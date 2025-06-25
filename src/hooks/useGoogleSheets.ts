
import { useState, useEffect, useCallback } from 'react';
import { googleSheetsService, SheetShipment } from '../services/GoogleSheetsService';

interface UseGoogleSheetsOptions {
  enabled?: boolean;
  refreshInterval?: number;
  simulateMovement?: boolean;
}

export const useGoogleSheets = (options: UseGoogleSheetsOptions = {}) => {
  const { enabled = true, refreshInterval = 10000, simulateMovement = false } = options; // Faster refresh
  
  const [shipments, setShipments] = useState<SheetShipment[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [lastUpdate, setLastUpdate] = useState<Date | null>(null);
  const [isConnected, setIsConnected] = useState(false);

  const handleShipmentsUpdate = useCallback((newShipments: SheetShipment[]) => {
    setLoading(false);
    setError(null);
    setIsConnected(true);
    setLastUpdate(new Date());
    
    if (simulateMovement) {
      const simulatedShipments = newShipments.map(shipment => 
        googleSheetsService.simulateMovement(shipment)
      );
      console.log('Updated shipments with movement simulation:', simulatedShipments.length);
      setShipments(simulatedShipments);
    } else {
      setShipments(newShipments);
    }
  }, [simulateMovement]);

  const handleError = useCallback((err: Error) => {
    console.error('Google Sheets sync error:', err);
    setError(err.message);
    setLoading(false);
    setIsConnected(false);
  }, []);

  useEffect(() => {
    if (!enabled) return;

    console.log('Starting Google Sheets real-time sync...');
    setLoading(true);
    
    const cleanup = googleSheetsService.startRealTimeSync(handleShipmentsUpdate);
    
    return cleanup;
  }, [enabled, refreshInterval, handleShipmentsUpdate]);

  const refreshData = useCallback(async () => {
    console.log('Manual refresh triggered');
    setLoading(true);
    try {
      const data = await googleSheetsService.fetchShipments();
      handleShipmentsUpdate(data);
    } catch (err) {
      handleError(err as Error);
    }
  }, [handleShipmentsUpdate, handleError]);

  return {
    shipments,
    loading,
    error,
    lastUpdate,
    isConnected,
    refreshData
  };
};
