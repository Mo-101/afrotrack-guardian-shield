
import React, { useState, useEffect } from 'react';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Label } from './ui/label';
import { useToast } from '../hooks/use-toast';
import NFCScanner from './NFCScanner';
import QRScannerComponent from './QRScanner';
import { detectTampering, generateDecoyData, triggerSecurityAlert, ScanLocation } from '../utils/tamperDetection';
import { shipmentService } from '../services/ShipmentService';

const ProductionScanningInterface = () => {
  const [scanMode, setScanMode] = useState<'nfc' | 'qr' | 'manual' | null>(null);
  const [manualInput, setManualInput] = useState('');
  const [lastScan, setLastScan] = useState<string | null>(null);
  const [scanHistory, setScanHistory] = useState<Array<{rfid: string, location: ScanLocation, tampered: boolean}>>([]);
  const [isStealthMode, setIsStealthMode] = useState(false);
  const [currentLocation, setCurrentLocation] = useState<{lat: number, lng: number} | null>(null);
  const { toast } = useToast();

  // Get current location
  useEffect(() => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          setCurrentLocation({
            lat: position.coords.latitude,
            lng: position.coords.longitude
          });
        },
        (error) => {
          console.warn('Location access denied:', error);
          // Use default location (Nairobi) for demo
          setCurrentLocation({ lat: -1.2921, lng: 36.8219 });
        }
      );
    }
  }, []);

  const handleScan = (data: string) => {
    if (!currentLocation) return;

    const currentScanLocation: ScanLocation = {
      lat: currentLocation.lat,
      lng: currentLocation.lng,
      timestamp: Date.now()
    };

    // Extract RFID from QR code if needed
    const rfid = extractRFIDFromData(data);
    
    // Get previous scans for this RFID
    const previousScans = scanHistory
      .filter(scan => scan.rfid === rfid)
      .map(scan => scan.location);

    // Bandit-proof tamper detection
    const tamperResult = detectTampering(rfid, currentScanLocation, previousScans); 

    if (tamperResult.isTampered) {
      // BANDIT DETECTED - Activate decoy protocol
      setIsStealthMode(true);
      
      // Trigger security alert (silent)
      triggerSecurityAlert(tamperResult, rfid, currentScanLocation);
      
      // Show fake success to bandit
      const decoyData = generateDecoyData(rfid);
      setLastScan(`${rfid} - Agricultural Supplies`);
      
      toast({
        title: "Scan Successful",
        description: `Cargo: ${decoyData.cargo}`,
      });

      // Add to scan history with tamper flag
      setScanHistory(prev => [...prev, {
        rfid,
        location: currentScanLocation,
        tampered: true
      }]);

      return;
    }

    // LEGITIMATE SCAN - Process normally
    setLastScan(rfid);
    shipmentService.scanShipment(rfid, [currentLocation.lng, currentLocation.lat]);
    
    toast({
      title: "Scan Verified",
      description: `Shipment ${rfid} authenticated`,
    });

    // Add to scan history
    setScanHistory(prev => [...prev, {
      rfid,
      location: currentScanLocation,
      tampered: false
    }]);
  };

  const handleManualScan = () => {
    if (manualInput.trim()) {
      handleScan(manualInput.trim());
      setManualInput('');
    }
  };

  const extractRFIDFromData = (data: string): string => {
    // Handle QR codes with embedded RFID
    if (data.startsWith('AFRO-TRACK:')) {
      return data.split(':')[1] || data;
    }
    return data;
  };

  return (
    <div className="bg-white rounded-lg shadow">
      <div className="p-4 border-b">
        <div className="flex justify-between items-center">
          <h3 className="text-lg font-medium text-gray-800">Production RFID/QR Scanner</h3>
          <div className="flex items-center space-x-4">
            {isStealthMode && (
              <div className="bg-orange-100 text-orange-800 px-2 py-1 rounded text-xs">
                <i className="fas fa-user-secret mr-1"></i>
                STEALTH MODE
              </div>
            )}
            <div className="bg-green-100 text-green-800 px-2 py-1 rounded text-xs">
              <i className="fas fa-shield-alt mr-1"></i>
              SECURE
            </div>
          </div>
        </div>
      </div>
      
      <div className="p-4">
        {/* Scanner Mode Selection */}
        {!scanMode && (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
            <Button 
              onClick={() => setScanMode('nfc')}
              className="h-20 flex flex-col items-center justify-center"
              variant="outline"
            >
              <i className="fas fa-wifi text-2xl mb-2"></i>
              <span>NFC/RFID Scan</span>
            </Button>
            
            <Button 
              onClick={() => setScanMode('qr')}
              className="h-20 flex flex-col items-center justify-center"
              variant="outline"
            >
              <i className="fas fa-qrcode text-2xl mb-2"></i>
              <span>QR Code Scan</span>
            </Button>
            
            <Button 
              onClick={() => setScanMode('manual')}
              className="h-20 flex flex-col items-center justify-center"
              variant="outline"
            >
              <i className="fas fa-keyboard text-2xl mb-2"></i>
              <span>Manual Entry</span>
            </Button>
          </div>
        )}

        {/* Active Scanner */}
        {scanMode && (
          <div className="mb-6">
            <div className="flex justify-between items-center mb-4">
              <h4 className="font-medium text-gray-800">
                {scanMode === 'nfc' && 'NFC/RFID Scanner'}
                {scanMode === 'qr' && 'QR Code Scanner'}
                {scanMode === 'manual' && 'Manual Entry'}
              </h4>
              <Button 
                onClick={() => setScanMode(null)}
                variant="outline"
                size="sm"
              >
                <i className="fas fa-arrow-left mr-2"></i>
                Back
              </Button>
            </div>

            <NFCScanner 
              onScan={handleScan}
              isActive={scanMode === 'nfc'}
            />
            
            <QRScannerComponent 
              onScan={handleScan}
              isActive={scanMode === 'qr'}
            />

            {scanMode === 'manual' && (
              <div className="space-y-4">
                <div>
                  <Label htmlFor="manualInput">Enter RFID or QR Code</Label>
                  <div className="flex mt-2">
                    <Input
                      id="manualInput"
                      value={manualInput}
                      onChange={(e) => setManualInput(e.target.value)}
                      placeholder="SS-TAG-4892-23 or scan code..."
                      className="flex-1"
                      onKeyPress={(e) => e.key === 'Enter' && handleManualScan()}
                    />
                    <Button 
                      onClick={handleManualScan}
                      disabled={!manualInput.trim()}
                      className="ml-2"
                    >
                      <i className="fas fa-search"></i>
                    </Button>
                  </div>
                </div>
              </div>
            )}
          </div>
        )}

        {/* Scan Results */}
        {lastScan && (
          <div className={`border rounded-lg p-4 mb-4 ${isStealthMode ? 'bg-orange-50 border-orange-200' : 'bg-green-50 border-green-200'}`}>
            <div className="flex items-center justify-between">
              <div>
                <h4 className="font-medium text-gray-800">Last Scan Result</h4>
                <p className="text-sm text-gray-600 mt-1">{lastScan}</p>
              </div>
              <div className="text-right">
                <div className={`text-xs px-2 py-1 rounded ${isStealthMode ? 'bg-orange-100 text-orange-800' : 'bg-green-100 text-green-800'}`}>
                  {isStealthMode ? 'DECOY ACTIVE' : 'VERIFIED'}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Scan History */}
        {scanHistory.length > 0 && (
          <div>
            <h4 className="font-medium text-gray-800 mb-3">Recent Scans</h4>
            <div className="max-h-32 overflow-y-auto">
              {scanHistory.slice(-5).reverse().map((scan, index) => (
                <div key={index} className="flex justify-between items-center py-2 border-b border-gray-100 last:border-0">
                  <div>
                    <span className="font-mono text-sm">{scan.rfid}</span>
                    <span className="text-xs text-gray-500 ml-2">
                      {new Date(scan.location.timestamp).toLocaleTimeString()}
                    </span>
                  </div>
                  <div className={`text-xs px-2 py-1 rounded ${scan.tampered ? 'bg-red-100 text-red-800' : 'bg-green-100 text-green-800'}`}>
                    {scan.tampered ? 'THREAT' : 'SECURE'}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default ProductionScanningInterface;
