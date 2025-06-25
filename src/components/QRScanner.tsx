
import React, { useEffect, useRef, useState } from 'react';
import QrScanner from 'qr-scanner';
import { useToast } from '../hooks/use-toast';

interface QRScannerProps {
  onScan: (data: string) => void;
  isActive: boolean;
}

const QRScannerComponent: React.FC<QRScannerProps> = ({ onScan, isActive }) => {
  const videoRef = useRef<HTMLVideoElement>(null);
  const scannerRef = useRef<QrScanner | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [isScanning, setIsScanning] = useState(false);
  const { toast } = useToast();

  useEffect(() => {
    if (!isActive || !videoRef.current) return;

    const initScanner = async () => {
      try {
        scannerRef.current = new QrScanner(
          videoRef.current!,
          (result) => {
            console.log('QR scan detected:', result.data);
            onScan(result.data);
            
            toast({
              title: "QR Code Scanned",
              description: `Data: ${result.data.substring(0, 30)}...`,
            });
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
  }, [isActive, onScan, toast]);

  if (!isActive) return null;

  return (
    <div className="qr-scanner">
      <div className="relative bg-gray-900 rounded-xl overflow-hidden">
        <video 
          ref={videoRef}
          className="w-full h-64 object-cover"
          playsInline
        />
        
        {/* Scanning overlay */}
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

        {error && (
          <div className="absolute inset-0 bg-red-900 bg-opacity-75 flex items-center justify-center">
            <div className="text-white text-center">
              <i className="fas fa-exclamation-triangle text-2xl mb-2"></i>
              <p className="text-sm">{error}</p>
            </div>
          </div>
        )}
      </div>
      
      <div className="mt-4 text-center">
        <p className="text-sm text-gray-600">
          Position QR code within the frame to scan
        </p>
        <div className="text-xs text-gray-500 mt-2">
          <i className="fas fa-lock mr-1"></i>
          Encrypted QR Protocol Active
        </div>
      </div>
    </div>
  );
};

export default QRScannerComponent;
