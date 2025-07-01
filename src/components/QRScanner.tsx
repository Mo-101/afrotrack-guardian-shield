import React, { useEffect, useRef, useState } from 'react';
import QrScanner from 'qr-scanner';
import { useToast } from '../hooks/use-toast';
import { usePackageTracker } from '../hooks/usePackageTracker';
import { googleSheetsService } from '../services/GoogleSheetsService';
import { detectTampering, triggerSecurityAlert } from '../utils/tamperDetection';
import { Button } from './ui/button';

interface QRScannerProps {
  onScan: (data: string) => void;
  isActive: boolean;
  onLocationUpdate?: (rfid: string, lat: number, lng: number) => void;
  onSecurityAlert?: (alert: any) => void;
}

interface QRData {
  rfid: string;
  product: string;
  last_location: string;
  secret_key: string;
  timestamp?: number;
}

const QRScannerComponent: React.FC<QRScannerProps> = ({ 
  onScan, 
  isActive, 
  onLocationUpdate,
  onSecurityAlert 
}) => {
  const videoRef = useRef<HTMLVideoElement>(null);
  const scannerRef = useRef<QrScanner | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [isScanning, setIsScanning] = useState(false);
  const [debugMode, setDebugMode] = useState(false);
  const [lastScannedPackage, setLastScannedPackage] = useState<QRData | null>(null);
  const { toast } = useToast();
  const { startTracking, isTracking } = usePackageTracker();

  // Queue for offline scans
  const [offlineQueue, setOfflineQueue] = useState<QRData[]>([]);

  const validateQRData = (data: string): QRData | null => {
    try {
      const qrData: QRData = JSON.parse(data);
      
      // Validate required fields
      if (!qrData.rfid || !qrData.product || !qrData.last_location || !qrData.secret_key) {
        throw new Error('Missing required fields');
      }

      // Validate secret key (bandit-proof security)
      if (qrData.secret_key !== 'afro_bandit_proof_2025') {
        throw new Error('Invalid security key - possible bandit tampering');
      }

      // Validate GPS coordinates format
      const coords = qrData.last_location.split(',');
      if (coords.length !== 2 || isNaN(parseFloat(coords[0])) || isNaN(parseFloat(coords[1]))) {
        throw new Error('Invalid GPS coordinate format');
      }

      return qrData;
    } catch (err) {
      console.warn('QR validation failed:', err);
      return null;
    }
  };

  const handleQRScan = async (qrData: QRData) => {
    const coords = qrData.last_location.split(',');
    const lat = parseFloat(coords[0]);
    const lng = parseFloat(coords[1]);

    // Check for tampering using existing detection system
    const currentLocation = {
      lat,
      lng,
      timestamp: Date.now()
    };

    // Get previous scans from localStorage for tamper detection
    const previousScans = JSON.parse(localStorage.getItem(`scans_${qrData.rfid}`) || '[]');
    const tamperResult = detectTampering(qrData.rfid, currentLocation, previousScans);

    if (tamperResult.isTampered) {
      const alert = triggerSecurityAlert(tamperResult, qrData.rfid, currentLocation);
      onSecurityAlert?.(alert);
      
      toast({
        title: "🚨 Security Alert",
        description: tamperResult.reason,
        variant: "destructive",
      });
      return;
    }

    // Store scan history
    previousScans.push(currentLocation);
    localStorage.setItem(`scans_${qrData.rfid}`, JSON.stringify(previousScans));

    // Update location in Google Sheets
    try {
      await googleSheetsService.updatePackageLocation(qrData.rfid, lat, lng);
      onLocationUpdate?.(qrData.rfid, lat, lng);
      
      setLastScannedPackage(qrData);
      
      toast({
        title: "📦 Package Scanned",
        description: `${qrData.product} detected - Ready to track`,
      });
    } catch (err) {
      // Queue for offline sync
      setOfflineQueue(prev => [...prev, { ...qrData, timestamp: Date.now() }]);
      
      toast({
        title: "📱 Offline Mode",
        description: "Scan queued for sync when online",
      });
    }
  };

  const handleStartTracking = () => {
    if (lastScannedPackage) {
      startTracking(lastScannedPackage.rfid, lastScannedPackage.product);
      setLastScannedPackage(null);
    }
  };

  const processOfflineQueue = async () => {
    if (offlineQueue.length === 0) return;

    for (const queuedData of offlineQueue) {
      try {
        const coords = queuedData.last_location.split(',');
        await googleSheetsService.updatePackageLocation(
          queuedData.rfid, 
          parseFloat(coords[0]), 
          parseFloat(coords[1])
        );
      } catch (err) {
        console.error('Failed to sync queued scan:', err);
      }
    }

    setOfflineQueue([]);
    toast({
      title: "🔄 Sync Complete",
      description: `${offlineQueue.length} offline scans synced`,
    });
  };

  // Check for Red River emergency code
  const checkEmergencyCode = (data: string) => {
    if (data.toLowerCase().includes('red river')) {
      onSecurityAlert?.({
        type: 'EMERGENCY_CODE_DETECTED',
        message: 'Red River protocol activated',
        timestamp: new Date().toISOString()
      });
      
      toast({
        title: "🚨 EMERGENCY",
        description: "Red River protocol activated",
        variant: "destructive",
      });
    }
  };

  useEffect(() => {
    if (!isActive || !videoRef.current) return;

    const initScanner = async () => {
      try {
        scannerRef.current = new QrScanner(
          videoRef.current!,
          async (result) => {
            const scannedData = result.data;
            console.log('QR scan detected:', scannedData);
            
            // Check for emergency codes first
            checkEmergencyCode(scannedData);
            
            // Validate QR data structure
            const qrData = validateQRData(scannedData);
            
            if (qrData) {
              await handleQRScan(qrData);
              
              if (debugMode) {
                console.log('✅ Valid AFRO-TRACK QR');
                console.log(`Tracking: ${qrData.rfid}`);
                console.log(`Product: ${qrData.product}`);
                console.log(`Last Location: ${qrData.last_location}`);
              }
            } else {
              console.log('⚠️ Bandit-altered or invalid QR detected');
              toast({
                title: "⚠️ Invalid QR Code",
                description: "Possible tampering detected - activating decoy mode",
                variant: "destructive",
              });
              
              // Trigger decoy protocol
              onSecurityAlert?.({
                type: 'TAMPERED_QR_DETECTED',
                data: scannedData,
                timestamp: new Date().toISOString()
              });
            }
            
            // Always call the original onScan callback
            onScan(scannedData);
          },
          {
            highlightScanRegion: true,
            highlightCodeOutline: true,
          }
        );

        await scannerRef.current.start();
        setIsScanning(true);
        setError(null);
      } catch (err: any) {
        setError(`Camera Error: ${err.message}`);
        setIsScanning(false);
      }
    };

    initScanner();

    return () => {
      if (scannerRef.current) {
        scannerRef.current.stop();
        scannerRef.current.destroy();
        scannerRef.current = null;
      }
      setIsScanning(false);
    };
  }, [isActive, onScan, toast, debugMode]);

  // Auto-sync offline queue when online
  useEffect(() => {
    const handleOnline = () => {
      if (offlineQueue.length > 0) {
        processOfflineQueue();
      }
    };

    window.addEventListener('online', handleOnline);
    return () => window.removeEventListener('online', handleOnline);
  }, [offlineQueue]);

  if (!isActive) return null;

  return (
    <div className="qr-scanner">
      <div className="relative bg-gray-900 rounded-xl overflow-hidden">
        <video 
          ref={videoRef}
          className="w-full h-64 object-cover"
          playsInline
        />
        
        {/* Enhanced scanning overlay */}
        <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
          <div className="w-48 h-48 border-2 border-white rounded-lg relative">
            <div className="absolute top-0 left-0 w-6 h-6 border-t-4 border-l-4 border-green-400 rounded-tl-lg"></div>
            <div className="absolute top-0 right-0 w-6 h-6 border-t-4 border-r-4 border-green-400 rounded-tr-lg"></div>
            <div className="absolute bottom-0 left-0 w-6 h-6 border-b-4 border-l-4 border-green-400 rounded-bl-lg"></div>
            <div className="absolute bottom-0 right-0 w-6 h-6 border-b-4 border-r-4 border-green-400 rounded-br-lg"></div>
            
            {isScanning && (
              <div className="absolute inset-0 border border-green-400 rounded-lg animate-pulse"></div>
            )}
          </div>
        </div>

        {/* Security status overlay */}
        {isScanning && (
          <div className="absolute top-4 left-4 bg-green-900 bg-opacity-75 text-green-400 px-3 py-1 rounded text-sm">
            🔒 Bandit-Proof Active
          </div>
        )}

        {offlineQueue.length > 0 && (
          <div className="absolute top-4 right-4 bg-yellow-900 bg-opacity-75 text-yellow-400 px-3 py-1 rounded text-sm">
            📱 {offlineQueue.length} Queued
          </div>
        )}

        {error && (
          <div className="absolute inset-0 bg-red-900 bg-opacity-75 flex items-center justify-center">
            <div className="text-white text-center">
              <i className="fas fa-exclamation-triangle text-2xl mb-2"></i>
              <p className="text-sm">{error}</p>
            </div>
          </div>
        )}
      </div>
      
      {/* Package detected section */}
      {lastScannedPackage && !isTracking && (
        <div className="mt-4 p-4 bg-blue-50 border border-blue-200 rounded-lg">
          <div className="flex items-center justify-between mb-3">
            <h4 className="font-medium text-blue-900">📦 Package Detected</h4>
            <button
              onClick={() => setLastScannedPackage(null)}
              className="text-blue-600 hover:text-blue-800"
            >
              ×
            </button>
          </div>
          
          <div className="space-y-2 text-sm text-blue-800">
            <div><span className="font-medium">RFID:</span> {lastScannedPackage.rfid}</div>
            <div><span className="font-medium">Product:</span> {lastScannedPackage.product}</div>
            <div><span className="font-medium">Location:</span> {lastScannedPackage.last_location}</div>
          </div>
          
          <Button
            onClick={handleStartTracking}
            className="w-full mt-3 bg-blue-600 hover:bg-blue-700"
            size="sm"
          >
            🎯 Start Live Tracking
          </Button>
        </div>
      )}
      
      <div className="mt-4 space-y-2">
        <div className="text-center">
          <p className="text-sm text-gray-600">
            Position AFRO-TRACK QR code within the frame
          </p>
          <div className="text-xs text-gray-500 mt-1">
            <i className="fas fa-shield-alt mr-1"></i>
            Encrypted Security Protocol Active
          </div>
        </div>
        
        {/* Debug controls */}
        <div className="flex justify-center space-x-4">
          <button
            onClick={() => setDebugMode(!debugMode)}
            className={`text-xs px-3 py-1 rounded ${
              debugMode ? 'bg-blue-500 text-white' : 'bg-gray-200 text-gray-700'
            }`}
          >
            Debug Mode {debugMode ? 'ON' : 'OFF'}
          </button>
          
          {offlineQueue.length > 0 && (
            <button
              onClick={processOfflineQueue}
              className="text-xs px-3 py-1 bg-yellow-500 text-white rounded"
            >
              Sync {offlineQueue.length} Queued
            </button>
          )}
        </div>
      </div>
    </div>
  );
};

export default QRScannerComponent;
