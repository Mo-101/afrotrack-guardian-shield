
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
  private sheetName: string = 'AFROSIGHT';
  private refreshInterval: number = 10000;
  private movementSimulator: Map<string, { lat: number; lng: number; direction: number }> = new Map();

  constructor(sheetId: string, apiKey: string) {
    this.sheetId = sheetId;
    this.apiKey = apiKey;
  }

  // Update specific package location by RFID in Google Sheets
  async updatePackageLocation(rfid: string, lat: number, lng: number): Promise<boolean> {
    try {
      // First, get all data to find the target row
      const url = `https://sheets.googleapis.com/v4/spreadsheets/${this.sheetId}/values/${this.sheetName}!A1:Z?majorDimension=ROWS&key=${this.apiKey}`;
      const response = await fetch(url);
      const data = await response.json();

      if (!data.values) {
        console.error('No data found in sheet');
        return false;
      }

      const rows = data.values;
      const header = rows[0];
      
      // Find column indices
      const rfidIndex = header.findIndex((col: string) => col.toLowerCase().includes('rfid'));
      const latIndex = header.findIndex((col: string) => col.toLowerCase().includes('lat'));
      const lngIndex = header.findIndex((col: string) => col.toLowerCase().includes('lng') || col.toLowerCase().includes('long'));
      const timestampIndex = header.findIndex((col: string) => col.toLowerCase().includes('timestamp'));
      const gpsIndex = header.findIndex((col: string) => col.toLowerCase().includes('gps'));

      // Find the row with matching RFID
      let targetRowIndex = -1;
      for (let i = 1; i < rows.length; i++) {
        if (rows[i][rfidIndex] === rfid) {
          targetRowIndex = i + 1; // Google Sheets is 1-indexed
          break;
        }
      }

      if (targetRowIndex === -1) {
        console.error(`RFID ${rfid} not found in sheet`);
        return false;
      }

      // Prepare update data
      const timestamp = new Date().toISOString();
      const gpsCoords = `${lat},${lng}`;
      
      // Update multiple columns
      const updates: any[] = [];
      
      if (latIndex !== -1) {
        updates.push({
          range: `${this.sheetName}!${String.fromCharCode(65 + latIndex)}${targetRowIndex}`,
          values: [[lat]]
        });
      }
      
      if (lngIndex !== -1) {
        updates.push({
          range: `${this.sheetName}!${String.fromCharCode(65 + lngIndex)}${targetRowIndex}`,
          values: [[lng]]
        });
      }
      
      if (timestampIndex !== -1) {
        updates.push({
          range: `${this.sheetName}!${String.fromCharCode(65 + timestampIndex)}${targetRowIndex}`,
          values: [[timestamp]]
        });
      }
      
      if (gpsIndex !== -1) {
        updates.push({
          range: `${this.sheetName}!${String.fromCharCode(65 + gpsIndex)}${targetRowIndex}`,
          values: [[gpsCoords]]
        });
      }

      // Batch update all columns
      const batchUrl = `https://sheets.googleapis.com/v4/spreadsheets/${this.sheetId}/values:batchUpdate?key=${this.apiKey}`;
      const batchBody = {
        valueInputOption: 'USER_ENTERED',
        data: updates
      };

      const batchResponse = await fetch(batchUrl, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(batchBody)
      });

      if (batchResponse.ok) {
        console.log(`✅ Updated ${rfid} location to ${lat}, ${lng}`);
        
        // Log the update for tracking
        const updateLog = JSON.parse(localStorage.getItem('location_updates') || '[]');
        updateLog.push({
          rfid,
          coordinates: gpsCoords,
          timestamp,
          source: 'LIVE_TRACKING'
        });
        localStorage.setItem('location_updates', JSON.stringify(updateLog));
        
        return true;
      } else {
        console.error('Failed to update sheet:', await batchResponse.text());
        return false;
      }
    } catch (error) {
      console.error('Error updating package location:', error);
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

      const url = `https://sheets.googleapis.com/v4/spreadsheets/${this.sheetId}/values/${this.sheetName}!A2:H100?key=${this.apiKey}`;
      const response = await fetch(url);
      const data = await response.json();
      
      let shipments: SheetShipment[];
      shipments = this.parseGoogleAPIResponse(data);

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
        status: 'In Transit',
        rfidTag: 'SS-TAG-027D',
        productDescription: 'Emergency Supplies',
        destination: 'Malakal Hospital',
        lastGps: '9.5334,31.6590',
        estimatedDelivery: '2024-12-27 18:00',
        priority: 'High',
        qrCodeUrl: 'https://api.qrserver.com/v1/create-qr-code/?size=150x150&data=' + 
          encodeURIComponent(JSON.stringify({
            rfid: 'SS-TAG-027D',
            product: 'Emergency Supplies',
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
  '1BMlzxRwB8kSe4ffQTSphTzBueG3rZhTrln09L8BNRHI',
  'AIzaSyAQ25KgF2nTpqh5z0iDCUSB2oj-DCceWgo'
);

export type { SheetShipment };
