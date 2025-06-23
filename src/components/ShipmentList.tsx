
import React from 'react';

interface ShipmentListProps {
  stealthMode: boolean;
}

const ShipmentList = ({ stealthMode }: ShipmentListProps) => {
  const shipments = [
    {
      id: 'SH-4892-23',
      name: 'Medicines for Kampala Hospital',
      destination: 'Kampala, UG',
      eta: '2 days',
      status: 'In Transit',
      statusColor: 'bg-secondary',
      borderColor: 'border-secondary',
      rfid: '7A:89:B2:4F',
      sensitive: true
    },
    {
      id: 'SH-6754-23',
      name: 'Agricultural Supplies',
      destination: 'Nairobi, KE',
      eta: '3 days',
      status: 'Decoy',
      statusColor: 'bg-warning',
      borderColor: 'border-warning',
      rfid: '3C:76:A1:9D',
      sensitive: false
    },
    {
      id: 'SH-3421-23',
      name: 'Vaccines for Rural Clinics',
      destination: 'Lagos, NG',
      eta: 'Delivered: 2 days ago',
      status: 'Delivered',
      statusColor: 'bg-success',
      borderColor: 'border-success',
      rfid: '5B:23:9F:8A',
      sensitive: true
    }
  ];

  return (
    <div className="bg-white rounded-lg shadow">
      <div className="p-4 border-b">
        <h3 className="text-lg font-medium text-gray-800">Recent Shipments</h3>
      </div>
      <div className="divide-y">
        {shipments.map((shipment) => (
          <div key={shipment.id} className={`shipment-card ${shipment.borderColor} p-4`}>
            <div className="flex justify-between">
              <div>
                <h4 className={`font-bold text-gray-800 ${
                  stealthMode && shipment.sensitive ? 'stealth-hidden' : ''
                }`}>
                  {shipment.name}
                </h4>
                <div className="flex items-center mt-1">
                  <span className="text-xs text-gray-500">ID: {shipment.id}</span>
                  <span className={`status-badge ${shipment.statusColor} text-white ml-2 px-2 py-1 rounded-full text-xs font-semibold uppercase`}>
                    {shipment.status}
                  </span>
                </div>
              </div>
              <div className="text-right">
                <div className="text-sm font-medium">{shipment.destination}</div>
                <div className="text-xs text-gray-500">ETA: {shipment.eta}</div>
              </div>
            </div>
            <div className="mt-3 flex justify-between items-center">
              <div className="flex items-center">
                <div className="bg-gray-200 border-2 border-dashed rounded-xl w-16 h-16 flex items-center justify-center">
                  <i className="fas fa-qrcode text-gray-400 text-xl"></i>
                </div>
                <div className="ml-3">
                  <p className="text-sm font-medium">RFID: {shipment.rfid}</p>
                  <button className="mt-1 text-xs text-primary hover:underline transition-colors">
                    <i className="fas fa-qrcode mr-1"></i> Show QR Code
                  </button>
                </div>
              </div>
              <div className="flex space-x-2">
                {shipment.status === 'Decoy' && (
                  <button className="p-2 rounded-full hover:bg-gray-100 transition-colors">
                    <i className="fas fa-user-secret text-secondary"></i>
                  </button>
                )}
                {shipment.sensitive && (
                  <button className="p-2 rounded-full hover:bg-gray-100 transition-colors">
                    <i className="fas fa-shield-alt text-destructive"></i>
                  </button>
                )}
                <button className="p-2 rounded-full hover:bg-gray-100 transition-colors">
                  <i className="fas fa-ellipsis-v text-gray-500"></i>
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default ShipmentList;
