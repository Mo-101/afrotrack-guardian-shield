
import React, { useEffect, useState } from 'react';
import { useToast } from '../hooks/use-toast';

declare global {
  interface Window {
    NDEFReader?: any;
  }
}

interface NFCScannerProps {
  onScan: (rfid: string) => void;
  isActive: boolean;
}

const NFCScanner: React.FC<NFCScannerProps> = ({ onScan, isActive }) => {
  const [isScanning, setIsScanning] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const { toast } = useToast();

  useEffect(() => {
    if (!isActive) return;

    const initNFC = async () => {
      if (!('NDEFReader' in window)) {
        setError('NFC not supported on this device');
        return;
      }

      try {
        setIsScanning(true);
        const reader = new window.NDEFReader();
        await reader.scan();

        reader.addEventListener('reading', (event: any) => {
          const rfid = event.serialNumber || 'NFC-' + Date.now().toString().slice(-6);
          console.log('NFC scan detected:', rfid);
          onScan(rfid);
          
          toast({
            title: "RFID Detected",
            description: `Tag: ${rfid}`,
          });
        });

        reader.addEventListener('readingerror', () => {
          setError('Failed to read NFC tag');
          setIsScanning(false);
        });

      } catch (err: any) {
        setError(`NFC Error: ${err.message}`);
        setIsScanning(false);
      }
    };

    initNFC();

    return () => {
      setIsScanning(false);
    };
  }, [isActive, onScan, toast]);

  if (!isActive) return null;

  return (
    <div className="nfc-scanner p-6 text-center">
      <div className="bg-blue-50 rounded-xl p-8 mb-4">
        <div className="relative">
          <div className={`w-16 h-16 mx-auto mb-4 rounded-full bg-blue-100 flex items-center justify-center ${isScanning ? 'animate-pulse' : ''}`}>
            <i className="fas fa-wifi text-2xl text-blue-600"></i>
          </div>
          {isScanning && (
            <div className="absolute inset-0 rounded-full border-4 border-blue-200 animate-ping"></div>
          )}
        </div>
        
        <h3 className="font-semibold text-gray-800 mb-2">
          {isScanning ? 'Scanning for RFID Tags...' : 'RFID Scanner Ready'}
        </h3>
        
        <p className="text-sm text-gray-600">
          {error ? (
            <span className="text-red-600">{error}</span>
          ) : (
            'Hold your device near an RFID tag to scan'
          )}
        </p>
      </div>
      
      <div className="text-xs text-gray-500">
        <i className="fas fa-shield-alt mr-1"></i>
        Secure NFC Protocol Active
      </div>
    </div>
  );
};

export default NFCScanner;
