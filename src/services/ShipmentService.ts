export interface Shipment {
  id: string;
  name: string;
  description: string;
  origin: string;
  destination: string;
  coordinates: [number, number];
  status: 'pending' | 'in_transit' | 'delivered' | 'delayed' | 'decoy';
  priority: 'low' | 'medium' | 'high' | 'critical';
  rfidTag: string;
  qrCode: string;
  estimatedDelivery: string;
  actualDelivery?: string;
  isDecoy: boolean;
  isStealthMode: boolean;
  lastScanned?: string;
  createdAt: string;
  updatedAt: string;
  metadata: {
    weight?: number;
    temperature?: number;
    humidity?: number;
    securityLevel: 'standard' | 'high' | 'maximum';
  };
}

class ShipmentService {
  private storageKey = 'afro-track-shipments';
  private offlineQueue = 'afro-track-offline-queue';

  generateRFID(): string {
    return Array.from({ length: 4 }, () => 
      Math.floor(Math.random() * 256).toString(16).padStart(2, '0')
    ).join(':').toUpperCase();
  }

  generateQRCode(shipmentId: string): string {
    return `AFRO-TRACK:${shipmentId}:${Date.now()}`;
  }

  getShipments(): Shipment[] {
    const stored = localStorage.getItem(this.storageKey);
    return stored ? JSON.parse(stored) : this.getDefaultShipments();
  }

  private getDefaultShipments(): Shipment[] {
    const defaultShipments: Shipment[] = [
      {
        id: 'SH-4892-23',
        name: 'Medicines for Kampala Hospital',
        description: 'Critical medical supplies including antibiotics and vaccines',
        origin: 'Nairobi, Kenya',
        destination: 'Kampala, Uganda',
        coordinates: [32.5825, 0.3136],
        status: 'in_transit',
        priority: 'critical',
        rfidTag: '7A:89:B2:4F',
        qrCode: 'AFRO-TRACK:SH-4892-23:1703123456',
        estimatedDelivery: '2024-01-15',
        isDecoy: false,
        isStealthMode: true,
        createdAt: '2024-01-10T08:00:00Z',
        updatedAt: '2024-01-12T14:30:00Z',
        metadata: {
          weight: 45,
          temperature: 2,
          securityLevel: 'maximum'
        }
      },
      {
        id: 'SH-6754-23',
        name: 'Agricultural Supplies',
        description: 'Farming equipment and seeds for rural communities',
        origin: 'Nairobi, Kenya',
        destination: 'Nakuru, Kenya',
        coordinates: [36.0667, -0.3031],
        status: 'decoy',
        priority: 'medium',
        rfidTag: '3C:76:A1:9D',
        qrCode: 'AFRO-TRACK:SH-6754-23:1703123457',
        estimatedDelivery: '2024-01-18',
        isDecoy: true,
        isStealthMode: false,
        createdAt: '2024-01-11T10:00:00Z',
        updatedAt: '2024-01-12T16:00:00Z',
        metadata: {
          weight: 120,
          securityLevel: 'standard'
        }
      },
      {
        id: 'SH-3421-23',
        name: 'Vaccines for Rural Clinics',
        description: 'COVID-19 and childhood vaccines for remote health centers',
        origin: 'Lagos, Nigeria',
        destination: 'Kano, Nigeria',
        coordinates: [8.5200, 11.9900],
        status: 'delivered',
        priority: 'critical',
        rfidTag: '5B:23:9F:8A',
        qrCode: 'AFRO-TRACK:SH-3421-23:1703123458',
        estimatedDelivery: '2024-01-10',
        actualDelivery: '2024-01-10T18:45:00Z',
        isDecoy: false,
        isStealthMode: true,
        lastScanned: '2024-01-10T18:45:00Z',
        createdAt: '2024-01-08T09:00:00Z',
        updatedAt: '2024-01-10T18:45:00Z',
        metadata: {
          weight: 25,
          temperature: -18,
          securityLevel: 'maximum'
        }
      }
    ];

    this.saveShipments(defaultShipments);
    return defaultShipments;
  }

  createShipment(shipmentData: Partial<Shipment>): Shipment {
    const shipments = this.getShipments();
    const id = `SH-${Math.floor(Math.random() * 10000)}-${new Date().getFullYear().toString().slice(-2)}`;
    
    const newShipment: Shipment = {
      id,
      name: shipmentData.name || '',
      description: shipmentData.description || '',
      origin: shipmentData.origin || '',
      destination: shipmentData.destination || '',
      coordinates: shipmentData.coordinates || [0, 0],
      status: shipmentData.status || 'pending',
      priority: shipmentData.priority || 'medium',
      rfidTag: this.generateRFID(),
      qrCode: this.generateQRCode(id),
      estimatedDelivery: shipmentData.estimatedDelivery || '',
      isDecoy: shipmentData.isDecoy || false,
      isStealthMode: shipmentData.isStealthMode || false,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      metadata: {
        securityLevel: 'standard',
        ...shipmentData.metadata
      }
    };

    shipments.push(newShipment);
    this.saveShipments(shipments);
    return newShipment;
  }

  updateShipment(id: string, updates: Partial<Shipment>): Shipment | null {
    const shipments = this.getShipments();
    const index = shipments.findIndex(s => s.id === id);
    
    if (index === -1) return null;
    
    shipments[index] = {
      ...shipments[index],
      ...updates,
      updatedAt: new Date().toISOString()
    };
    
    this.saveShipments(shipments);
    return shipments[index];
  }

  scanShipment(id: string, location?: [number, number]): boolean {
    const shipments = this.getShipments();
    const shipment = shipments.find(s => s.id === id);
    
    if (!shipment) return false;
    
    const updatedShipment = this.updateShipment(id, {
      lastScanned: new Date().toISOString(),
      coordinates: location || shipment.coordinates
    });

    // Add to offline queue if offline
    if (!navigator.onLine) {
      this.addToOfflineQueue({
        type: 'scan',
        shipmentId: id,
        timestamp: new Date().toISOString(),
        location
      });
    }

    return !!updatedShipment;
  }

  private saveShipments(shipments: Shipment[]): void {
    localStorage.setItem(this.storageKey, JSON.stringify(shipments));
  }

  private addToOfflineQueue(action: any): void {
    const queue = this.getOfflineQueue();
    queue.push(action);
    localStorage.setItem(this.offlineQueue, JSON.stringify(queue));
  }

  getOfflineQueue(): any[] {
    const stored = localStorage.getItem(this.offlineQueue);
    return stored ? JSON.parse(stored) : [];
  }

  clearOfflineQueue(): void {
    localStorage.removeItem(this.offlineQueue);
  }

  createDecoyShipment(originalId: string): Shipment {
    const original = this.getShipments().find(s => s.id === originalId);
    if (!original) throw new Error('Original shipment not found');

    return this.createShipment({
      name: 'Agricultural Supplies',
      description: 'Standard farming equipment transport',
      origin: original.origin,
      destination: 'Alternative Route Location',
      coordinates: [
        original.coordinates[0] + (Math.random() - 0.5) * 0.5,
        original.coordinates[1] + (Math.random() - 0.5) * 0.5
      ],
      status: 'decoy',
      priority: 'low',
      isDecoy: true,
      isStealthMode: false,
      metadata: {
        securityLevel: 'standard'
      }
    });
  }
}

export const shipmentService = new ShipmentService();
