
import React from 'react';

const SecurityProtocols = () => {
  const protocols = [
    {
      title: 'Stealth Mode',
      description: 'Hide sensitive shipment details to protect against unauthorized access during transit.',
      icon: 'fas fa-user-secret',
      bgColor: 'bg-purple-100',
      iconColor: 'text-purple-600',
      action: 'Enable Stealth Mode',
      actionType: 'checkbox'
    },
    {
      title: 'Decoy Shipments',
      description: 'Create false shipments to misdirect potential threats and protect valuable cargo.',
      icon: 'fas fa-chess-knight',
      bgColor: 'bg-yellow-100',
      iconColor: 'text-yellow-600',
      action: 'Create Decoy Shipment',
      actionType: 'button',
      actionColor: 'bg-warning hover:bg-orange-600'
    },
    {
      title: 'Emergency Protocols',
      description: 'Immediate response system to secure shipments during bandit encounters.',
      icon: 'fas fa-shield-alt',
      bgColor: 'bg-red-100',
      iconColor: 'text-red-600',
      action: 'Activate Emergency Protocol',
      actionType: 'button',
      actionColor: 'bg-destructive hover:bg-red-700'
    }
  ];

  return (
    <div className="mt-6 bg-white rounded-lg shadow">
      <div className="p-4 border-b">
        <h3 className="text-lg font-medium text-gray-800">Bandit-Proof Protocols</h3>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 p-4">
        {protocols.map((protocol, index) => (
          <div key={index} className="border rounded-lg p-4 hover:shadow-md transition-shadow">
            <div className="flex items-center mb-3">
              <div className={`${protocol.bgColor} p-2 rounded-full mr-3`}>
                <i className={`${protocol.icon} ${protocol.iconColor}`}></i>
              </div>
              <h4 className="font-bold text-gray-800">{protocol.title}</h4>
            </div>
            <p className="text-sm text-gray-600 mb-4">{protocol.description}</p>
            <div className="mt-4">
              {protocol.actionType === 'checkbox' ? (
                <label className="inline-flex items-center">
                  <input type="checkbox" className="rounded border-gray-300 text-primary focus:ring-primary" defaultChecked />
                  <span className="ml-2 text-sm">{protocol.action}</span>
                </label>
              ) : (
                <button className={`${protocol.actionColor} text-white px-3 py-1 rounded text-sm transition-colors`}>
                  {protocol.action}
                </button>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default SecurityProtocols;
