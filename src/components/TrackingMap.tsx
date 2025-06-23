
import React, { useEffect, useRef } from 'react';
import mapboxgl from 'mapbox-gl';

const TrackingMap = () => {
  const mapContainer = useRef<HTMLDivElement>(null);
  const map = useRef<mapboxgl.Map | null>(null);

  useEffect(() => {
    if (!mapContainer.current) return;

    // Use a demo token - users should replace with their own
    mapboxgl.accessToken = 'pk.eyJ1IjoibG92YWJsZSIsImEiOiJjbDR2NnJhcDUwOGZyM2NydDJubmRsY3R5In0.xqClvNBqwDQfGOB9w7D_Bg';
    
    map.current = new mapboxgl.Map({
      container: mapContainer.current,
      style: 'mapbox://styles/mapbox/streets-v11',
      center: [36.8219, -1.2921] as [number, number], // Nairobi coordinates
      zoom: 6
    });

    // Add sample shipment markers
    const shipments = [
      {
        id: 'SH-4892-23',
        name: 'Medicines for Kampala',
        coords: [32.5825, 0.3136] as [number, number], // Kampala
        status: 'in_transit'
      },
      {
        id: 'SH-6754-23',
        name: 'Agricultural Supplies',
        coords: [36.8219, -1.2921] as [number, number], // Nairobi
        status: 'decoy'
      },
      {
        id: 'SH-3421-23',
        name: 'Vaccines for Rural Clinics',
        coords: [3.3792, 6.5244] as [number, number], // Lagos
        status: 'delivered'
      }
    ];

    shipments.forEach(shipment => {
      const el = document.createElement('div');
      el.className = `marker ${shipment.status}`;
      
      new mapboxgl.Marker(el)
        .setLngLat(shipment.coords)
        .setPopup(new mapboxgl.Popup().setHTML(`
          <div class="p-2">
            <h3 class="font-bold">${shipment.name}</h3>
            <p class="text-sm">ID: ${shipment.id}</p>
            <p class="text-xs ${shipment.status === 'decoy' ? 'text-orange-600' : 'text-green-600'}">
              ${shipment.status.replace('_', ' ')}
            </p>
          </div>
        `))
        .addTo(map.current!);
    });

    return () => {
      map.current?.remove();
    };
  }, []);

  return (
    <div className="bg-white rounded-lg shadow mb-6">
      <div className="p-4 border-b">
        <h3 className="text-lg font-medium text-gray-800">Real-time Shipment Tracking</h3>
      </div>
      <div className="map-container relative">
        <div ref={mapContainer} className="w-full h-full" />
        
        {/* Map legend */}
        <div className="absolute bottom-4 left-4 bg-white rounded-lg shadow-md p-4">
          <h4 className="font-medium mb-2">Shipment Status</h4>
          <div className="flex flex-col space-y-2">
            <div className="flex items-center">
              <div className="w-3 h-3 rounded-full bg-success mr-2"></div>
              <span className="text-sm">Delivered</span>
            </div>
            <div className="flex items-center">
              <div className="w-3 h-3 rounded-full bg-secondary mr-2"></div>
              <span className="text-sm">In Transit</span>
            </div>
            <div className="flex items-center">
              <div className="w-3 h-3 rounded-full bg-warning mr-2"></div>
              <span className="text-sm">Decoy</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default TrackingMap;
