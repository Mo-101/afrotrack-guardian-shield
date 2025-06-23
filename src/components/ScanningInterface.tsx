
import React, { useState } from 'react';

const ScanningInterface = () => {
  const [scanResult, setScanResult] = useState('SH-4892-23 | Medicines for Kampala Hospital');
  
  const pendingScans = [
    { id: 'SH-6754-23', time: '15 min ago' },
    { id: 'SH-3421-23', time: '2 hrs ago' }
  ];

  return (
    <div className="bg-white rounded-lg shadow">
      <div className="p-4 border-b">
        <h3 className="text-lg font-medium text-gray-800">RFID/QR Scanning</h3>
      </div>
      <div className="p-4">
        <div className="text-center mb-6">
          <div className="bg-gray-200 border-2 border-dashed rounded-xl w-48 h-48 mx-auto flex items-center justify-center mb-4">
            <i className="fas fa-qrcode text-gray-400 text-6xl"></i>
          </div>
          <p className="text-sm text-gray-600">Scan QR code using NFC-enabled device</p>
        </div>
        
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Scan Result</label>
            <div className="flex">
              <input 
                type="text" 
                className="flex-1 border border-gray-300 rounded-l-md px-3 py-2" 
                placeholder="Scan a shipment..." 
                value={scanResult}
                onChange={(e) => setScanResult(e.target.value)}
              />
              <button className="bg-primary hover:bg-blue-700 text-white px-4 py-2 rounded-r-md transition-colors">
                <i className="fas fa-search"></i>
              </button>
            </div>
          </div>
          
          <div className="grid grid-cols-2 gap-4">
            <button className="bg-secondary hover:bg-teal-600 text-white py-2 rounded-md font-medium flex items-center justify-center transition-colors">
              <i className="fas fa-camera mr-2"></i> Scan QR Code
            </button>
            <button className="bg-primary hover:bg-blue-700 text-white py-2 rounded-md font-medium flex items-center justify-center transition-colors">
              <i className="fas fa-wifi mr-2"></i> Simulate RFID
            </button>
          </div>
          
          <div className="mt-6">
            <h4 className="font-medium text-gray-800 mb-2">Offline Scans (Pending Sync)</h4>
            <div className="bg-gray-50 rounded-lg p-3">
              {pendingScans.map((scan, index) => (
                <div key={index} className="flex justify-between items-center text-sm py-2">
                  <div>
                    <span className="font-medium">{scan.id}</span>
                    <span className="text-gray-500 ml-2">Scanned {scan.time}</span>
                  </div>
                  <span className="bg-yellow-100 text-yellow-800 px-2 py-1 rounded text-xs">Pending</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ScanningInterface;
