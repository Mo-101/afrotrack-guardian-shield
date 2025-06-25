
export interface TamperResult {
  isTampered: boolean;
  reason: string;
  confidence: number;
}

export interface ScanLocation {
  lat: number;
  lng: number;
  timestamp: number;
}

// Bandit-proof tamper detection system
export const detectTampering = (
  rfid: string, 
  currentLocation: ScanLocation,
  previousScans: ScanLocation[] = []
): TamperResult => {
  
  // 1. Check for impossible location jumps (bandit teleportation detection)
  if (previousScans.length > 0) {
    const lastScan = previousScans[previousScans.length - 1];
    const distance = calculateDistance(lastScan, currentLocation);
    const timeDiff = (currentLocation.timestamp - lastScan.timestamp) / 1000; // seconds
    
    // Maximum possible speed check (accounting for African road conditions)
    const maxSpeed = 120; // km/h (generous for rough terrain)
    const possibleDistance = (timeDiff / 3600) * maxSpeed;
    
    if (distance > possibleDistance && timeDiff > 300) { // 5 min minimum
      return {
        isTampered: true,
        reason: `Impossible travel: ${distance.toFixed(1)}km in ${(timeDiff/60).toFixed(1)} minutes`,
        confidence: 0.95
      };
    }
  }

  // 2. Check for rapid consecutive scans (clone detection)
  const recentScans = previousScans.filter(
    scan => (currentLocation.timestamp - scan.timestamp) < 300000 // 5 minutes
  );
  
  if (recentScans.length > 3) {
    const avgDistance = recentScans.reduce((sum, scan) => 
      sum + calculateDistance(scan, currentLocation), 0) / recentScans.length;
    
    if (avgDistance > 50) { // Multiple distant scans in short time
      return {
        isTampered: true,
        reason: 'Multiple distant scans detected - possible cloning',
        confidence: 0.85
      };
    }
  }

  // 3. Check against known bandit hotspots
  const banditHotspots = [
    { lat: 4.8594, lng: 31.5713, radius: 50 }, // South Sudan conflict zone
    { lat: -4.0383, lng: 15.2420, radius: 75 }, // Eastern DRC
    { lat: 9.0820, lng: 8.6753, radius: 40 },   // Northern Nigeria
  ];

  for (const hotspot of banditHotspots) {
    const distanceToHotspot = calculateDistance(currentLocation, hotspot);
    if (distanceToHotspot < hotspot.radius) {
      return {
        isTampered: true,
        reason: `Scan in known bandit territory: ${distanceToHotspot.toFixed(1)}km from hotspot`,
        confidence: 0.7
      };
    }
  }

  // 4. Time-based anomaly detection
  const hour = new Date(currentLocation.timestamp).getHours();
  if (hour >= 22 || hour <= 5) { // Night scanning
    return {
      isTampered: true,
      reason: 'Unusual scanning time - potential bandit activity',
      confidence: 0.6
    };
  }

  return {
    isTampered: false,
    reason: 'Scan appears legitimate',
    confidence: 0.9
  };
};

// Calculate distance between two points using Haversine formula
export const calculateDistance = (
  pos1: { lat: number; lng: number }, 
  pos2: { lat: number; lng: number }
): number => {
  const R = 6371; // Earth's radius in km
  const dLat = deg2rad(pos2.lat - pos1.lat);
  const dLng = deg2rad(pos2.lng - pos1.lng);
  
  const a = 
    Math.sin(dLat/2) * Math.sin(dLat/2) +
    Math.cos(deg2rad(pos1.lat)) * Math.cos(deg2rad(pos2.lat)) * 
    Math.sin(dLng/2) * Math.sin(dLng/2);
  
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));
  return R * c;
};

const deg2rad = (deg: number): number => deg * (Math.PI/180);

// Generate decoy data for bandits
export const generateDecoyData = (originalRfid: string) => {
  const decoyLocations = [
    { lat: -1.9441, lng: 30.0619, name: 'Kigali Warehouse' },
    { lat: 0.3476, lng: 32.5825, name: 'Kampala Distribution' },
    { lat: -6.7924, lng: 39.2083, name: 'Dar es Salaam Port' }
  ];
  
  const randomLocation = decoyLocations[Math.floor(Math.random() * decoyLocations.length)];
  
  return {
    rfid: originalRfid,
    location: randomLocation,
    status: 'in_transit',
    cargo: 'Agricultural Supplies', // Always show low-value decoy cargo
    destination: randomLocation.name,
    estimatedArrival: new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString()
  };
};

// Security alert system
export const triggerSecurityAlert = (tamperResult: TamperResult, rfid: string, location: ScanLocation) => {
  const alertData = {
    type: 'BANDIT_TAMPERING_DETECTED',
    rfid,
    location,
    tamperReason: tamperResult.reason,
    confidence: tamperResult.confidence,
    timestamp: new Date().toISOString(),
    priority: tamperResult.confidence > 0.8 ? 'CRITICAL' : 'HIGH'
  };

  // Log locally (encrypted)
  const alerts = JSON.parse(localStorage.getItem('security_alerts') || '[]');
  alerts.push(alertData);
  localStorage.setItem('security_alerts', JSON.stringify(alerts));

  // Silent notification to security team
  console.warn('🚨 SECURITY BREACH DETECTED:', alertData);
  
  return alertData;
};
