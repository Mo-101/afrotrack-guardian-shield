
import { useEffect, useRef } from 'react';
import mapboxgl from 'mapbox-gl';
import { SheetShipment } from '../services/GoogleSheetsService';
import { googleSheetsService } from '../services/GoogleSheetsService';

export const useShipmentMarkers = (
  map: React.RefObject<mapboxgl.Map | null>,
  shipments: SheetShipment[]
) => {
  const markers = useRef<Map<string, mapboxgl.Marker>>(new Map());

  useEffect(() => {
    if (!map.current || !shipments.length) return;

    console.log('Updating map with shipments:', shipments.length);

    shipments.forEach(shipment => {
      const coords = googleSheetsService.parseGPS(shipment.lastGps);
      if (!coords) return;

      const existingMarker = markers.current.get(shipment.rfidTag);
      
      if (existingMarker) {
        // Animate existing marker to new position
        existingMarker.setLngLat(coords);
      } else {
        // Create new marker
        const el = document.createElement('div');
        el.className = 'shipment-marker';
        el.style.width = '24px';
        el.style.height = '24px';
        el.style.borderRadius = '50%';
        el.style.border = '3px solid white';
        el.style.boxShadow = '0 2px 8px rgba(0,0,0,0.3)';
        el.style.cursor = 'pointer';
        
        // Set marker colors based on status
        if (shipment.status.toLowerCase() === 'in transit') {
          el.style.backgroundColor = '#3B82F6';
          el.classList.add('animate-pulse');
        } else if (shipment.status.toLowerCase() === 'delivered') {
          el.style.backgroundColor = '#10B981';
        } else if (shipment.status.toLowerCase() === 'delayed') {
          el.style.backgroundColor = '#EF4444';
        } else if (shipment.status.toLowerCase() === 'checkpoint') {
          el.style.backgroundColor = '#8B5CF6';
        }

        // Add movement indicator for in-transit items
        if (shipment.status.toLowerCase() === 'in transit') {
          const movementIcon = document.createElement('div');
          movementIcon.innerHTML = '🚛';
          movementIcon.style.position = 'absolute';
          movementIcon.style.top = '-8px';
          movementIcon.style.right = '-8px';
          movementIcon.style.fontSize = '12px';
          el.appendChild(movementIcon);
        }

        const popup = new mapboxgl.Popup({ offset: 25 }).setHTML(`
          <div class="p-3 min-w-[250px]">
            <div class="flex items-center mb-2">
              <div class="w-3 h-3 rounded-full mr-2" style="background-color: ${el.style.backgroundColor}"></div>
              <h3 class="font-bold text-sm">${shipment.productDescription}</h3>
            </div>
            <div class="space-y-1 text-xs">
              <p><span class="font-medium">RFID:</span> ${shipment.rfidTag}</p>
              <p><span class="font-medium">Status:</span> 
                <span class="px-2 py-1 rounded text-white" style="background-color: ${el.style.backgroundColor}">
                  ${shipment.status}
                </span>
              </p>
              <p><span class="font-medium">Destination:</span> ${shipment.destination}</p>
              <p><span class="font-medium">Priority:</span> ${shipment.priority}</p>
              <p><span class="font-medium">ETA:</span> ${shipment.estimatedDelivery}</p>
              <p><span class="font-medium">GPS:</span> ${shipment.lastGps}</p>
            </div>
            <div class="flex gap-2 mt-2">
              <button onclick="window.open('https://maps.google.com/?q=${shipment.lastGps}', '_blank')" 
                      class="text-xs bg-blue-500 text-white px-2 py-1 rounded hover:bg-blue-600">
                📍 View Location
              </button>
              <button onclick="window.open('https://www.google.com/maps/dir/?api=1&destination=${shipment.lastGps}', '_blank')" 
                      class="text-xs bg-green-500 text-white px-2 py-1 rounded hover:bg-green-600">
                🗺️ Get Directions
              </button>
            </div>
            ${shipment.status.toLowerCase() === 'in transit' ? 
              '<div class="mt-2 text-xs text-blue-600 animate-pulse">🚛 Live tracking active</div>' : 
              ''
            }
          </div>
        `);

        const marker = new mapboxgl.Marker(el)
          .setLngLat(coords)
          .setPopup(popup)
          .addTo(map.current!);

        markers.current.set(shipment.rfidTag, marker);
      }
    });

    // Remove markers for shipments no longer in the data
    const currentRfidTags = new Set(shipments.map(s => s.rfidTag));
    markers.current.forEach((marker, rfidTag) => {
      if (!currentRfidTags.has(rfidTag)) {
        marker.remove();
        markers.current.delete(rfidTag);
      }
    });

  }, [shipments, map]);
};
