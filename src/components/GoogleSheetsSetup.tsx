
import React, { useState } from 'react';

const GoogleSheetsSetup = () => {
  const [showInstructions, setShowInstructions] = useState(false);

  return (
    <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 mb-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center">
          <i className="fas fa-table text-blue-600 mr-2"></i>
          <h3 className="font-medium text-blue-800">Google Sheets Integration</h3>
        </div>
        <button
          onClick={() => setShowInstructions(!showInstructions)}
          className="text-blue-600 hover:text-blue-800"
        >
          {showInstructions ? 'Hide' : 'Show'} Setup Instructions
        </button>
      </div>

      {showInstructions && (
        <div className="mt-4 space-y-4">
          <div className="bg-white rounded p-4">
            <h4 className="font-medium mb-2">Step 1: Prepare Your Google Sheet</h4>
            <p className="text-sm text-gray-600 mb-2">
              Create a Google Sheet with these columns:
            </p>
            <div className="bg-gray-100 p-2 rounded text-sm font-mono">
              Status | RFID Tag | Product Description | Destination | Last GPS | Estimated Delivery | Priority | QR Code URL
            </div>
          </div>

          <div className="bg-white rounded p-4">
            <h4 className="font-medium mb-2">Step 2: Make Your Sheet Public</h4>
            <ol className="text-sm text-gray-600 list-decimal list-inside space-y-1">
              <li>In Google Sheets, click File → Share → Publish to web</li>
              <li>Choose "Entire Document" and "Web page"</li>
              <li>Click "Publish"</li>
              <li>Copy the sheet ID from the URL</li>
            </ol>
          </div>

          <div className="bg-white rounded p-4">
            <h4 className="font-medium mb-2">Step 3: Real-time Simulation</h4>
            <p className="text-sm text-gray-600 mb-2">
              To simulate real-time tracking:
            </p>
            <ul className="text-sm text-gray-600 list-disc list-inside space-y-1">
              <li>Update GPS coordinates manually in the sheet</li>
              <li>Change status values (In Transit, Delivered, etc.)</li>
              <li>The app will automatically refresh every 30 seconds</li>
            </ul>
          </div>

          <div className="bg-white rounded p-4">
            <h4 className="font-medium mb-2">Example GPS Format</h4>
            <div className="bg-gray-100 p-2 rounded text-sm font-mono">
              -1.2921,36.8219 (Nairobi)<br/>
              0.3476,32.5825 (Kampala)<br/>
              6.5244,3.3792 (Lagos)
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default GoogleSheetsSetup;
