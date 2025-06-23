
import React, { useState, useEffect } from 'react';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Label } from './ui/label';
import { useToast } from '../hooks/use-toast';
import { shipmentService } from '../services/ShipmentService';

const EnhancedScanningInterface = () => {
  const [scanResult, setScanResult] = useState('');
  const [isScanning, setIsScanning] = useState(false);
  const [offlineQueue, setOfflineQueue] = useState<any[]>([]);
  const [isOnline, setIsOnline] = useState(navigator.onLine);
  const { toast } = useToast();

  useEffect(() => {
    const handleOnline = () => setIsOnline(true);
    const handleOffline = () => setIsOnline(false);

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);

    // Load offline queue
    setOfflineQueue(shipmentService.getOfflineQueue());

    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  const simulateRFIDScan = () => {
    setIsScanning(true);
    
    // Simulate RFID scan delay
    setTimeout(() => {
      const shipments = shipmentService.getShipments();
      const randomShipment = shipments[Math.floor(Math.random() * shipments.length)];
      setScanResult(`${randomShipment.id} | ${randomShipment.name}`);
      
      // Record the scan
      shipmentService.scanShipment(randomShipment.id);
      
      toast({
        title: "RFID Scan Successful",
        description: `Shipment ${randomShipment.id} scanned successfully`,
      });
      
      setIsScanning(false);
    }, 2000);
  };

  const simulateQRScan = () => {
    setIsScanning(true);
    
    // Simulate camera-based QR scan
    setTimeout(() => {
      const shipments = shipmentService.getShipments();
      const randomShipment = shipments[Math.floor(Math.random() * shipments.length)];
      setScanResult(`QR:${randomShipment.qrCode}`);
      
      // Record the scan
      shipmentService.scanShipment(randomShipment.id);
      
      toast({
        title: "QR Code Scanned",
        description: `Shipment ${randomShipment.id} identified via QR code`,
      });
      
      setIsScanning(false);
    }, 1500);
  };

  const syncOfflineData = async () => {
    if (!isOnline) {
      toast({
        title: "No Connection",
        description: "Cannot sync while offline",
        variant: "destructive",
      });
      return;
    }

    try {
      // Simulate sync process
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      shipmentService.clearOfflineQueue();
      setOfflineQueue([]);
      
      toast({
        title: "Sync Complete",
        description: "All offline data has been synchronized",
      });
    } catch (error) {
      toast({
        title: "Sync Failed",
        description: "Failed to sync offline data",
        variant: "destructive",
      });
    }
  };

  return (
    <div className="bg-white rounded-lg shadow">
      <div className="p-4 border-b">
        <div className="flex justify-between items-center">
          <h3 className="text-lg font-medium text-gray-800">Enhanced RFID/QR Scanning</h3>
          <div className={`flex items-center px-2 py-1 rounded text-xs ${
            isOnline ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'
          }`}>
            <i className={`fas ${isOnline ? 'fa-wifi' : 'fa-wifi-slash'} mr-1`}></i>
            {isOnline ? 'Online' : 'Offline'}
          </div>
        </div>
      </div>
      
      <div className="p-4">
        <div className="text-center mb-6">
          <div className="bg-gray-100 border-2 border-dashed rounded-xl w-48 h-48 mx-auto mb-4 flex items-center justify-center">
            {isScanning ? (
              <div className="text-center">
                <i className="fas fa-spinner fa-spin text-3xl text-primary mb-2"></i>
                <p className="text-sm text-gray-600">Scanning...</p>
              </div>
            ) : (
              <div className="text-center">
                <i className="fas fa-qrcode text-3xl text-gray-400 mb-2"></i>
                <p className="text-sm text-gray-600">Ready to scan</p>
              </div>
            )}
          </div>
          <p className="text-sm text-gray-600">Use NFC-enabled device for RFID simulation</p>
        </div>
        
        <div className="space-y-4">
          <div>
            <Label htmlFor="scanResult">Scan Result</Label>
            <div className="flex">
              <Input
                id="scanResult"
                value={scanResult}
                onChange={(e) => setScanResult(e.target.value)}
                placeholder="Scan a shipment or enter ID manually..."
                className="flex-1"
              />
              <Button className="ml-2" disabled={!scanResult}>
                <i className="fas fa-search"></i>
              </Button>
            </div>
          </div>
          
          <div className="grid grid-cols-2 gap-4">
            <Button 
              onClick={simulateQRScan}
              disabled={isScanning}
              variant="secondary"
            >
              <i className="fas fa-camera mr-2"></i>
              {isScanning ? 'Scanning...' : 'Scan QR Code'}
            </Button>
            <Button 
              onClick={simulateRFIDScan}
              disabled={isScanning}
            >
              <i className="fas fa-wifi mr-2"></i>
              {isScanning ? 'Reading...' : 'Simulate RFID'}
            </Button>
          </div>
          
          {offlineQueue.length > 0 && (
            <div className="mt-6">
              <div className="flex justify-between items-center mb-2">
                <h4 className="font-medium text-gray-800">Offline Scans ({offlineQueue.length})</h4>
                <Button 
                  size="sm" 
                  onClick={syncOfflineData}
                  disabled={!isOnline}
                >
                  <i className="fas fa-sync-alt mr-1"></i>
                  Sync
                </Button>
              </div>
              <div className="bg-gray-50 rounded-lg p-3 max-h-32 overflow-y-auto">
                {offlineQueue.map((item, index) => (
                  <div key={index} className="flex justify-between items-center text-sm py-1">
                    <div>
                      <span className="font-medium">{item.shipmentId}</span>
                      <span className="text-gray-500 ml-2">
                        {new Date(item.timestamp).toLocaleTimeString()}
                      </span>
                    </div>
                    <span className="bg-yellow-100 text-yellow-800 px-2 py-1 rounded text-xs">
                      Pending
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default EnhancedScanningInterface;
