
interface SheetShipment {
  status: string;
  rfidTag: string;
  productDescription: string;
  destination: string;
  lastGps: string;
  estimatedDelivery: string;
  priority: string;
  qrCodeUrl: string;
}

class GoogleSheetsService {
  private sheetId: string;
  private apiKey: string;
  private refreshInterval: number = 10000; // 10 seconds for more frequent updates
  private movementSimulator: Map<string, { lat: number; lng: number; direction: number }> = new Map();

  constructor(sheetId: string, apiKey?: string) {
    this.sheetId = sheetId;
    this.apiKey = apiKey || '';
  }

  // Update shipment location from QR scan
  async updateShipmentLocation(rfid: string, lat: number, lng: number): Promise<boolean> {
    const coordinates = `${lat},${lng}`;
    
    try {
      // For demo purposes, we'll update local storage and trigger refresh
      // In production, this would make an API call to update the sheet
      
      const shipments = await this.fetchShipments();
      const shipmentIndex = shipments.findIndex(s => s.rfidTag === rfid);
      
      if (shipmentIndex !== -1) {
        // Update the shipment coordinates
        shipments[shipmentIndex].lastGps = coordinates;
        
        // Store updated data locally for immediate UI update
        localStorage.setItem('qr_updated_shipments', JSON.stringify(shipments));
        
        console.log(`📍 Updated ${rfid} location to ${coordinates}`);
        
        // Log the update for tracking
        const updateLog = JSON.parse(localStorage.getItem('location_updates') || '[]');
        updateLog.push({
          rfid,
          coordinates,
          timestamp: new Date().toISOString(),
          source: 'QR_SCAN'
        });
        localStorage.setItem('location_updates', JSON.stringify(updateLog));
        
        return true;
      } else {
        console.warn(`Shipment with RFID ${rfid} not found`);
        return false;
      }
    } catch (error) {
      console.error('Failed to update shipment location:', error);
      throw error;
    }
  }

  // Generate QR code data for field testing
  generateQRData(shipment: SheetShipment): string {
    const qrData = {
      rfid: shipment.rfidTag,
      product: shipment.productDescription,
      last_location: shipment.lastGps,
      secret_key: 'afro_bandit_proof_2025',
      timestamp: Date.now()
    };
    
    return JSON.stringify(qrData);
  }

  // Simulate boda movement for testing
  simulateBodyMovement(rfid: string, route: Array<{lat: number, lng: number}>): void {
    let currentIndex = 0;
    
    const moveToNext = () => {
      if (currentIndex < route.length) {
        const { lat, lng } = route[currentIndex];
        this.updateShipmentLocation(rfid, lat, lng);
        currentIndex++;
        
        // Move every 5 minutes for realistic boda speed
        setTimeout(moveToNext, 300000);
      }
    };
    
    moveToNext();
  }

  // Get South Sudan field test routes
  getFieldTestRoutes() {
    return {
      juba_to_bor: [
        { lat: 4.8516, lng: 31.5825, name: 'Juba Start' },
        { lat: 5.1200, lng: 31.4000, name: 'Checkpoint 1' },
        { lat: 5.3602, lng: 31.4080, name: 'Mangalla' },
        { lat: 6.2000, lng: 31.3500, name: 'Checkpoint 2' },
        { lat: 6.2077, lng: 31.2523, name: 'Bor Destination' }
      ],
      juba_to_wau: [
        { lat: 4.8516, lng: 31.5825, name: 'Juba Start' },
        { lat: 6.0000, lng: 29.0000, name: 'Rumbek' },
        { lat: 7.7011, lng: 27.9954, name: 'Wau Destination' }
      ]
    };
  }

  // Fetch data from Google Sheets API
  async fetchShipments(): Promise<SheetShipment[]> {
    try {
      // Check for QR-updated data first
      const qrUpdated = localStorage.getItem('qr_updated_shipments');
      if (qrUpdated) {
        const updatedShipments = JSON.parse(qrUpdated);
        // Clear the update cache after 30 seconds
        setTimeout(() => {
          localStorage.removeItem('qr_updated_shipments');
        }, 30000);
        return updatedShipments;
      }

      const url = this.apiKey 
        ? `https://sheets.googleapis.com/v4/spreadsheets/${this.sheetId}/values/Sheet1!A2:H100?key=${this.apiKey}`
        : `https://opensheet.elk.sh/${this.sheetId}/Sheet1`;

      const response = await fetch(url);
      const data = await response.json();
      
      let shipments: SheetShipment[];
      if (this.apiKey) {
        shipments = this.parseGoogleAPIResponse(data);
      } else {
        shipments = this.parseOpenSheetResponse(data);
      }

      // Add sample data if sheet is empty for demo purposes
      if (shipments.length === 0) {
        shipments = this.getSampleShipments();
      }

      return shipments;
    } catch (error) {
      console.error('Failed to fetch from Google Sheets:', error);
      // Return sample data for demo if API fails
      return this.getSampleShipments();
    }
  }

  private getSampleShipments(): SheetShipment[] {
    return [
      {
        status: 'In Transit',
        rfidTag: 'SS-TAG-028A',
        productDescription: 'Cholera Rapid Tests',
        destination: 'Bor County',
        lastGps: '4.8516,31.5825',
        estimatedDelivery: '2024-12-27 14:30',
        priority: 'High',
        qrCodeUrl: 'https://api.qrserver.com/v1/create-qr-code/?size=150x150&data=' + 
          encodeURIComponent(JSON.stringify({
            rfid: 'SS-TAG-028A',
            product: 'Cholera Rapid Tests',
            last_location: '4.8516,31.5825',
            secret_key: 'afro_bandit_proof_2025'
          }))
      },
      {
        status: 'In Transit',
        rfidTag: 'SS-TAG-027B',
        productDescription: 'Medical Gowns',
        destination: 'Juba Hospital',
        lastGps: '5.3601,31.4085',
        estimatedDelivery: '2024-12-27 16:00',
        priority: 'Medium',
        qrCodeUrl: 'https://api.qrserver.com/v1/create-qr-code/?size=150x150&data=' + 
          encodeURIComponent(JSON.stringify({
            rfid: 'SS-TAG-027B',
            product: 'Medical Gowns',
            last_location: '5.3601,31.4085',
            secret_key: 'afro_bandit_proof_2025'
          }))
      },
      {
        status: 'Checkpoint',
        rfidTag: 'SS-TAG-027H',
        productDescription: 'Protective Aprons',
        destination: 'Wau Medical Center',
        lastGps: '7.7011,27.9954',
        estimatedDelivery: '2024-12-27 18:00',
        priority: 'Low',
        qrCodeUrl: 'https://api.qrserver.com/v1/create-qr-code/?size=150x150&data=' + 
          encodeURIComponent(JSON.stringify({
            rfid: 'SS-TAG-027H',
            product: 'Protective Aprons',
            last_location: '7.7011,27.9954',
            secret_key: 'afro_bandit_proof_2025'
          }))
      },
      {
        status: 'Delayed',
        rfidTag: 'SS-TAG-029C',
        productDescription: 'Emergency Medications',
        destination: 'Malakal Hospital',
        lastGps: '9.5334,31.6590',
        estimatedDelivery: '2024-12-28 10:00',
        priority: 'High',
        qrCodeUrl: 'https://api.qrserver.com/v1/create-qr-code/?size=150x150&data=' + 
          encodeURIComponent(JSON.stringify({
            rfid: 'SS-TAG-029C',
            product: 'Emergency Medications',
            last_location: '9.5334,31.6590',
            secret_key: 'afro_bandit_proof_2025'
          }))
      }
    ];
  }

  private parseGoogleAPIResponse(data: any): SheetShipment[] {
    if (!data.values) return [];
    
    return data.values.map((row: string[]) => ({
      status: row[0] || '',
      rfidTag: row[1] || '',
      productDescription: row[2] || '',
      destination: row[3] || '',
      lastGps: row[4] || '',
      estimatedDelivery: row[5] || '',
      priority: row[6] || '',
      qrCodeUrl: row[7] || ''
    }));
  }

  private parseOpenSheetResponse(data: any[]): SheetShipment[] {
    if (!Array.isArray(data)) {
      console.warn('Expected array but received:', typeof data);
      return [];
    }
    
    return data.map((row: any) => ({
      status: row.Status || '',
      rfidTag: row['RFID Tag'] || '',
      productDescription: row['Product Description'] || '',
      destination: row.Destination || '',
      lastGps: row['Last GPS'] || '',
      estimatedDelivery: row['Estimated Delivery'] || '',
      priority: row.Priority || '',
      qrCodeUrl: row['QR Code URL'] || ''
    }));
  }

  // Convert GPS string to coordinates
  parseGPS(gpsString: string): [number, number] | null {
    if (!gpsString) return null;
    
    const coords = gpsString.split(',').map(coord => parseFloat(coord.trim()));
    if (coords.length === 2 && !isNaN(coords[0]) && !isNaN(coords[1])) {
      return [coords[1], coords[0]]; // [lng, lat] for Mapbox
    }
    return null;
  }

  // Enhanced movement simulation with more realistic patterns
  simulateMovement(shipment: SheetShipment): SheetShipment {
    if (shipment.status !== 'In Transit' || !shipment.lastGps) {
      return shipment;
    }

    const coords = this.parseGPS(shipment.lastGps);
    if (!coords) return shipment;

    let currentPos = this.movementSimulator.get(shipment.rfidTag);
    
    if (!currentPos) {
      // Initialize position and random direction
      currentPos = {
        lat: coords[1],
        lng: coords[0],
        direction: Math.random() * 360
      };
      this.movementSimulator.set(shipment.rfidTag, currentPos);
    }

    // Simulate more realistic movement along roads
    const speed = 0.001; // ~100m movement per update
    const directionChange = (Math.random() - 0.5) * 30; // ±15 degrees variation
    
    currentPos.direction += directionChange;
    const radians = (currentPos.direction * Math.PI) / 180;
    
    currentPos.lat += Math.cos(radians) * speed;
    currentPos.lng += Math.sin(radians) * speed;

    // Add some randomness to simulate real vehicle movement
    currentPos.lat += (Math.random() - 0.5) * 0.0005;
    currentPos.lng += (Math.random() - 0.5) * 0.0005;

    return {
      ...shipment,
      lastGps: `${currentPos.lat.toFixed(6)},${currentPos.lng.toFixed(6)}`
    };
  }

  // Start real-time polling with faster updates
  startRealTimeSync(callback: (shipments: SheetShipment[]) => void): () => void {
    let intervalId: NodeJS.Timeout;
    
    const poll = async () => {
      console.log('Fetching shipment updates...');
      const shipments = await this.fetchShipments();
      callback(shipments);
    };

    // Initial fetch
    poll();
    
    // Set up more frequent polling for real-time feel
    intervalId = setInterval(poll, this.refreshInterval);
    
    // Return cleanup function
    return () => {
      if (intervalId) {
        clearInterval(intervalId);
      }
    };
  }
}

export const googleSheetsService = new GoogleSheetsService(
  '1vTd0QW8qKLlWyuK6aKfr4jv8jriCmldZ_U9Gqq8Gq5C53jJuxkS5vW4yYBSC0iJGZ3C3KO4BuvYAbK0'
);

export type { SheetShipment };
