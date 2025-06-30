
import React, { useState } from 'react';
import { Button } from './ui/button';
import { googleSheetsService } from '../services/GoogleSheetsService';
import { useToast } from '../hooks/use-toast';

const QRCodeGenerator = () => {
  const [selectedRfid, setSelectedRfid] = useState('SS-TAG-028A');
  const [customLocation, setCustomLocation] = useState('');
  const [generatedQR, setGeneratedQR] = useState<string | null>(null);
  const { toast } = useToast();

  const predefinedShipments = [
    { rfid: 'SS-TAG-028A', product: 'Cholera Rapid Tests', location: '4.8516,31.5825' },
    { rfid: 'SS-TAG-027B', product: 'Medical Gowns', location: '5.3601,31.4085' },
    { rfid: 'SS-TAG-027H', product: 'Protective Aprons', location: '7.7011,27.9954' },
    { rfid: 'SS-TAG-029C', product: 'Emergency Medications', location: '9.5334,31.6590' }
  ];

  const fieldTestRoutes = googleSheetsService.getFieldTestRoutes();

  const generateQRCode = (rfid: string, product: string, location: string) => {
    const qrData = {
      rfid,
      product,
      last_location: location,
      secret_key: 'afro_bandit_proof_2025',
      timestamp: Date.now()
    };

    const qrDataString = JSON.stringify(qrData);
    const qrUrl = `https://api.qrserver.com/v1/create-qr-code/?size=300x300&data=${encodeURIComponent(qrDataString)}`;
    
    setGeneratedQR(qrUrl);
    
    toast({
      title: "QR Code Generated",
      description: `Test QR for ${rfid} created`,
    });
  };

  const generateTestBatch = () => {
    const batch = predefinedShipments.map(shipment => {
      const qrData = {
        rfid: shipment.rfid,
        product: shipment.product,
        last_location: shipment.location,
        secret_key: 'afro_bandit_proof_2025',
        timestamp: Date.now()
      };
      
      return {
        ...shipment,
        qrUrl: `https://api.qrserver.com/v1/create-qr-code/?size=300x300&data=${encodeURIComponent(JSON.stringify(qrData))}`
      };
    });

    // Store for printing
    localStorage.setItem('qr_test_batch', JSON.stringify(batch));
    
    toast({
      title: "Test Batch Ready",
      description: "4 QR codes generated for field testing",
    });
  };

  const generateTamperedQR = () => {
    const tamperedData = {
      rfid: selectedRfid,
      product: 'FAKE CARGO',
      last_location: '0.0000,0.0000',
      secret_key: 'bandit_fake_key', // Wrong key to trigger security
      timestamp: Date.now()
    };

    const qrUrl = `https://api.qrserver.com/v1/create-qr-code/?size=300x300&data=${encodeURIComponent(JSON.stringify(tamperedData))}`;
    setGeneratedQR(qrUrl);
    
    toast({
      title: "⚠️ Tampered QR Generated",
      description: "Use this to test security detection",
      variant: "destructive",
    });
  };

  const startBodySimulation = () => {
    const route = fieldTestRoutes.juba_to_bor;
    googleSheetsService.simulateBodyMovement(selectedRfid, route);
    
    toast({
      title: "🛵 Boda Simulation Started",
      description: `${selectedRfid} will move along Juba-Bor route`,
    });
  };

  return (
    <div className="bg-white rounded-lg shadow p-6">
      <h3 className="text-lg font-medium text-gray-800 mb-4">
        🏷️ QR Code Generator - Field Testing
      </h3>

      <div className="space-y-6">
        {/* Shipment Selection */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Select Shipment
          </label>
          <select
            value={selectedRfid}
            onChange={(e) => setSelectedRfid(e.target.value)}
            className="w-full p-2 border border-gray-300 rounded"
          >
            {predefinedShipments.map(shipment => (
              <option key={shipment.rfid} value={shipment.rfid}>
                {shipment.rfid} - {shipment.product}
              </option>
            ))}
          </select>
        </div>

        {/* Custom Location */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Custom GPS Coordinates (lat,lng)
          </label>
          <input
            type="text"
            value={customLocation}
            onChange={(e) => setCustomLocation(e.target.value)}
            placeholder="4.8516,31.5825"
            className="w-full p-2 border border-gray-300 rounded"
          />
        </div>

        {/* Action Buttons */}
        <div className="grid grid-cols-2 gap-4">
          <Button
            onClick={() => {
              const shipment = predefinedShipments.find(s => s.rfid === selectedRfid)!;
              const location = customLocation || shipment.location;
              generateQRCode(selectedRfid, shipment.product, location);
            }}
            className="w-full"
          >
            Generate Valid QR
          </Button>
          
          <Button
            onClick={generateTamperedQR}
            variant="destructive"
            className="w-full"
          >
            Generate Tampered QR
          </Button>
          
          <Button
            onClick={generateTestBatch}
            variant="outline"
            className="w-full"
          >
            Generate Test Batch
          </Button>
          
          <Button
            onClick={startBodySimulation}
            variant="outline"
            className="w-full"
          >
            🛵 Start Boda Route
          </Button>
        </div>

        {/* Route Selector */}
        <div>
          <h4 className="font-medium text-gray-700 mb-2">Field Test Routes</h4>
          <div className="space-y-2 text-sm">
            <div className="bg-gray-50 p-2 rounded">
              <strong>Juba to Bor:</strong> 5 checkpoints, ~2 hours
              <div className="text-xs text-gray-600">
                Juba → Checkpoint → Mangalla → Checkpoint → Bor
              </div>
            </div>
            <div className="bg-gray-50 p-2 rounded">
              <strong>Juba to Wau:</strong> 3 checkpoints, ~4 hours
              <div className="text-xs text-gray-600">
                Juba → Rumbek → Wau
              </div>
            </div>
          </div>
        </div>

        {/* Generated QR Display */}
        {generatedQR && (
          <div className="border-t pt-4">
            <h4 className="font-medium text-gray-700 mb-2">Generated QR Code</h4>
            <div className="text-center">
              <img 
                src={generatedQR} 
                alt="Generated QR Code" 
                className="mx-auto border rounded"
                style={{ maxWidth: '200px' }}
              />
              <div className="mt-2 space-x-2">
                <Button
                  onClick={() => window.open(generatedQR, '_blank')}
                  size="sm"
                  variant="outline"
                >
                  Open Full Size
                </Button>
                <Button
                  onClick={() => {
                    const link = document.createElement('a');
                    link.href = generatedQR;
                    link.download = `${selectedRfid}-qr.png`;
                    link.click();
                  }}
                  size="sm"
                  variant="outline"
                >
                  Download
                </Button>
              </div>
            </div>
          </div>
        )}

        {/* Instructions */}
        <div className="bg-blue-50 p-4 rounded text-sm">
          <h4 className="font-medium text-blue-800 mb-2">📱 Field Testing Instructions</h4>
          <ul className="space-y-1 text-blue-700">
            <li>• Print generated QR codes on waterproof labels</li>
            <li>• Test with 2 phones: 1 scanner, 1 displaying QR</li>
            <li>• Use tampered QR to test security detection</li>
            <li>• Test offline mode by turning off data/wifi</li>
            <li>• Emergency code: Include "Red River" in any QR data</li>
          </ul>
        </div>
      </div>
    </div>
  );
};

export default QRCodeGenerator;
