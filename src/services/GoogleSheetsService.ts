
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
  private refreshInterval: number = 30000; // 30 seconds

  constructor(sheetId: string, apiKey?: string) {
    this.sheetId = sheetId;
    this.apiKey = apiKey || '';
  }

  // Fetch data from Google Sheets API
  async fetchShipments(): Promise<SheetShipment[]> {
    try {
      const url = this.apiKey 
        ? `https://sheets.googleapis.com/v4/spreadsheets/${this.sheetId}/values/Sheet1!A2:H100?key=${this.apiKey}`
        : `https://opensheet.elk.sh/${this.sheetId}/Sheet1`;

      const response = await fetch(url);
      const data = await response.json();
      
      if (this.apiKey) {
        return this.parseGoogleAPIResponse(data);
      } else {
        return this.parseOpenSheetResponse(data);
      }
    } catch (error) {
      console.error('Failed to fetch from Google Sheets:', error);
      return [];
    }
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

  // Start real-time polling
  startRealTimeSync(callback: (shipments: SheetShipment[]) => void): () => void {
    let intervalId: NodeJS.Timeout;
    
    const poll = async () => {
      const shipments = await this.fetchShipments();
      callback(shipments);
    };

    // Initial fetch
    poll();
    
    // Set up polling
    intervalId = setInterval(poll, this.refreshInterval);
    
    // Return cleanup function
    return () => {
      if (intervalId) {
        clearInterval(intervalId);
      }
    };
  }

  // Simulate shipment movement (for demo purposes)
  simulateMovement(shipment: SheetShipment): SheetShipment {
    if (shipment.status === 'In Transit' && shipment.lastGps) {
      const coords = this.parseGPS(shipment.lastGps);
      if (coords) {
        // Add small random movement
        const newLat = coords[1] + (Math.random() - 0.5) * 0.01;
        const newLng = coords[0] + (Math.random() - 0.5) * 0.01;
        
        return {
          ...shipment,
          lastGps: `${newLat.toFixed(6)},${newLng.toFixed(6)}`
        };
      }
    }
    return shipment;
  }
}

export const googleSheetsService = new GoogleSheetsService(
  '1vTd0QW8qKLlWyuK6aKfr4jv8jriCmldZ_U9Gqq8Gq5C53jJuxkS5vW4yYBSC0iJGZ3C3KO4BuvYAbK0' // Your sheet ID
);

export type { SheetShipment };
