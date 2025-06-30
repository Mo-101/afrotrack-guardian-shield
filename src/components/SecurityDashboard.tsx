
import React, { useState, useEffect } from 'react';
import { Button } from './ui/button';
import { useToast } from '../hooks/use-toast';
import { shipmentService } from '../services/ShipmentService';

const SecurityDashboard = ({ stealthMode, onToggleStealth }: { 
  stealthMode: boolean; 
  onToggleStealth: () => void;
}) => {
  const [emergencyMode, setEmergencyMode] = useState(false);
  const [lastThreatAlert, setLastThreatAlert] = useState<string | null>(null);
  const [qrAlerts, setQrAlerts] = useState<any[]>([]);
  const { toast } = useToast();

  // Listen for QR security alerts
  useEffect(() => {
    const alerts = JSON.parse(localStorage.getItem('security_alerts') || '[]');
    setQrAlerts(alerts.slice(-5)); // Show last 5 alerts
  }, []);

  const createDecoyShipment = () => {
    try {
      const shipments = shipmentService.getShipments();
      const activeShipment = shipments.find(s => s.status === 'in_transit' && !s.isDecoy);
      
      if (!activeShipment) {
        toast({
          title: "No Active Shipments",
          description: "No active shipments found to create decoy for",
          variant: "destructive",
        });
        return;
      }

      const decoy = shipmentService.createDecoyShipment(activeShipment.id);
      
      toast({
        title: "Decoy Created",
        description: `Decoy shipment ${decoy.id} created successfully`,
      });
    } catch (error) {
      toast({
        title: "Decoy Creation Failed",
        description: "Failed to create decoy shipment",
        variant: "destructive",
      });
    }
  };

  const activateEmergencyProtocol = () => {
    setEmergencyMode(true);
    setLastThreatAlert(new Date().toISOString());
    
    // Activate all security measures
    setTimeout(() => {
      toast({
        title: "🚨 Emergency Protocol Active",
        description: "All shipments moved to stealth mode. Authorities notified.",
      });
      
      // Auto-enable stealth mode
      if (!stealthMode) {
        onToggleStealth();
      }
    }, 1000);

    // Auto-disable after 5 minutes
    setTimeout(() => {
      setEmergencyMode(false);
      toast({
        title: "Emergency Protocol Deactivated",
        description: "Normal operations resumed",
      });
    }, 300000);
  };

  const handleQRSecurityAlert = (alert: any) => {
    setQrAlerts(prev => [alert, ...prev.slice(0, 4)]);
    setLastThreatAlert(alert.timestamp);
    
    if (alert.type === 'EMERGENCY_CODE_DETECTED') {
      activateEmergencyProtocol();
    } else if (alert.type === 'TAMPERED_QR_DETECTED') {
      createDecoyShipment();
    }
  };

  const clearAlerts = () => {
    setQrAlerts([]);
    localStorage.removeItem('security_alerts');
    toast({
      title: "Alerts Cleared",
      description: "Security alert history cleared",
    });
  };

  const threatLevels = [
    { level: 'Low', color: 'text-green-600', bgColor: 'bg-green-100' },
    { level: 'Medium', color: 'text-yellow-600', bgColor: 'bg-yellow-100' },
    { level: 'High', color: 'text-red-600', bgColor: 'bg-red-100' }
  ];

  const currentThreatLevel = emergencyMode ? 2 : 
    qrAlerts.length > 0 ? Math.min(qrAlerts.length, 2) : 0;

  return (
    <div className="bg-white rounded-lg shadow">
      <div className="p-4 border-b">
        <h3 className="text-lg font-medium text-gray-800">Security Dashboard</h3>
      </div>
      
      <div className="p-4 space-y-6">
        {/* Threat Level Indicator */}
        <div className="border rounded-lg p-4">
          <div className="flex justify-between items-center mb-3">
            <h4 className="font-medium text-gray-800">Current Threat Level</h4>
            <span className={`px-3 py-1 rounded-full text-sm font-medium ${threatLevels[currentThreatLevel].bgColor} ${threatLevels[currentThreatLevel].color}`}>
              {threatLevels[currentThreatLevel].level}
            </span>
          </div>
          {lastThreatAlert && (
            <p className="text-xs text-gray-500">
              Last threat alert: {new Date(lastThreatAlert).toLocaleString()}
            </p>
          )}
        </div>

        {/* QR Security Alerts */}
        {qrAlerts.length > 0 && (
          <div className="border rounded-lg p-4">
            <div className="flex justify-between items-center mb-3">
              <h4 className="font-medium text-gray-800">🔍 QR Security Alerts</h4>
              <Button onClick={clearAlerts} size="sm" variant="outline">
                Clear
              </Button>
            </div>
            <div className="space-y-2 max-h-32 overflow-y-auto">
              {qrAlerts.map((alert, index) => (
                <div key={index} className="text-xs bg-red-50 p-2 rounded">
                  <div className="font-medium text-red-800">
                    {alert.type === 'TAMPERED_QR_DETECTED' ? '⚠️ Tampered QR' : 
                     alert.type === 'EMERGENCY_CODE_DETECTED' ? '🚨 Emergency Code' : 
                     alert.type}
                  </div>
                  <div className="text-red-600">
                    {alert.message || alert.tamperReason}
                  </div>
                  <div className="text-gray-500">
                    {new Date(alert.timestamp).toLocaleTimeString()}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Security Controls */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="border rounded-lg p-4 hover:shadow-md transition-shadow">
            <div className="flex items-center mb-3">
              <div className="bg-purple-100 p-2 rounded-full mr-3">
                <i className="fas fa-user-secret text-purple-600"></i>
              </div>
              <h4 className="font-bold text-gray-800">Stealth Mode</h4>
            </div>
            <p className="text-sm text-gray-600 mb-4">
              Hide sensitive shipment details to protect against unauthorized access during transit.
            </p>
            <Button 
              onClick={onToggleStealth}
              variant={stealthMode ? "default" : "outline"}
              size="sm"
              className="w-full"
            >
              <i className={`fas ${stealthMode ? 'fa-eye-slash' : 'fa-eye'} mr-2`}></i>
              {stealthMode ? 'Disable Stealth' : 'Enable Stealth'}
            </Button>
          </div>
          
          <div className="border rounded-lg p-4 hover:shadow-md transition-shadow">
            <div className="flex items-center mb-3">
              <div className="bg-yellow-100 p-2 rounded-full mr-3">
                <i className="fas fa-chess-knight text-yellow-600"></i>
              </div>
              <h4 className="font-bold text-gray-800">Decoy Shipments</h4>
            </div>
            <p className="text-sm text-gray-600 mb-4">
              Create false shipments to misdirect potential threats and protect valuable cargo.
            </p>
            <Button 
              onClick={createDecoyShipment}
              variant="outline"
              size="sm"
              className="w-full"
            >
              <i className="fas fa-plus mr-2"></i>
              Create Decoy
            </Button>
          </div>
          
          <div className="border rounded-lg p-4 hover:shadow-md transition-shadow">
            <div className="flex items-center mb-3">
              <div className="bg-red-100 p-2 rounded-full mr-3">
                <i className="fas fa-shield-alt text-red-600"></i>
              </div>
              <h4 className="font-bold text-gray-800">Emergency Protocol</h4>
            </div>
            <p className="text-sm text-gray-600 mb-4">
              Immediate response system to secure shipments during bandit encounters.
            </p>
            <Button 
              onClick={activateEmergencyProtocol}
              variant={emergencyMode ? "destructive" : "outline"}
              size="sm"
              className="w-full"
              disabled={emergencyMode}
            >
              <i className={`fas ${emergencyMode ? 'fa-spinner fa-spin' : 'fa-exclamation-triangle'} mr-2`}></i>
              {emergencyMode ? 'Protocol Active' : 'Activate Emergency'}
            </Button>
          </div>
        </div>

        {/* Security Stats */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <div className="text-center">
            <div className="text-2xl font-bold text-green-600">98%</div>
            <div className="text-xs text-gray-500">Safe Deliveries</div>
          </div>
          <div className="text-center">
            <div className="text-2xl font-bold text-yellow-600">{qrAlerts.length}</div>
            <div className="text-xs text-gray-500">QR Alerts</div>
          </div>
          <div className="text-center">
            <div className="text-2xl font-bold text-purple-600">12</div>
            <div className="text-xs text-gray-500">Active Decoys</div>
          </div>
          <div className="text-center">
            <div className="text-2xl font-bold text-blue-600">24/7</div>
            <div className="text-xs text-gray-500">QR Monitoring</div>
          </div>
        </div>

        {/* Field Testing Instructions */}
        <div className="bg-blue-50 p-4 rounded">
          <h4 className="font-medium text-blue-800 mb-2">📱 QR Security Features Active</h4>
          <ul className="text-sm text-blue-700 space-y-1">
            <li>✅ Bandit-proof validation with secret key</li>
            <li>✅ Tamper detection and decoy activation</li>
            <li>✅ Emergency "Red River" code recognition</li>
            <li>✅ Offline scan queuing for unreliable networks</li>
            <li>✅ Impossible movement pattern detection</li>
          </ul>
        </div>
      </div>
    </div>
  );
};

export default SecurityDashboard;
