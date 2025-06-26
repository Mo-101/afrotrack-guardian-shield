
import { useState, useEffect, useRef } from 'react';
import mapboxgl from 'mapbox-gl';

export const useLiveLocation = (map: React.RefObject<mapboxgl.Map | null>) => {
  const [liveLocation, setLiveLocation] = useState<{ lat: number; lng: number } | null>(null);
  const liveLocationMarker = useRef<mapboxgl.Marker | null>(null);

  useEffect(() => {
    const watchLiveLocation = () => {
      if ('geolocation' in navigator) {
        const watchId = navigator.geolocation.watchPosition(
          (position) => {
            const { latitude, longitude } = position.coords;
            setLiveLocation({ lat: latitude, lng: longitude });
            console.log('Live location updated:', { lat: latitude, lng: longitude });
          },
          (error) => {
            console.error('Geolocation error:', error);
            // Fallback to coordinates from Google Maps link
            setLiveLocation({ lat: 4.8516, lng: 31.5825 });
          },
          {
            enableHighAccuracy: true,
            timeout: 10000,
            maximumAge: 5000
          }
        );

        return () => navigator.geolocation.clearWatch(watchId);
      }
    };

    const cleanup = watchLiveLocation();
    return cleanup;
  }, []);

  useEffect(() => {
    if (!map.current || !liveLocation) return;

    // Remove existing live location marker
    if (liveLocationMarker.current) {
      liveLocationMarker.current.remove();
    }

    // Create live location marker
    const el = document.createElement('div');
    el.className = 'live-location-marker';
    el.style.width = '30px';
    el.style.height = '30px';
    el.style.borderRadius = '50%';
    el.style.border = '4px solid #FF4444';
    el.style.backgroundColor = '#FF6666';
    el.style.boxShadow = '0 0 20px rgba(255, 68, 68, 0.6)';
    el.style.cursor = 'pointer';
    el.style.position = 'relative';
    
    // Add pulsing animation
    const pulseRing = document.createElement('div');
    pulseRing.style.position = 'absolute';
    pulseRing.style.top = '-10px';
    pulseRing.style.left = '-10px';
    pulseRing.style.width = '50px';
    pulseRing.style.height = '50px';
    pulseRing.style.border = '2px solid #FF4444';
    pulseRing.style.borderRadius = '50%';
    pulseRing.style.animation = 'pulse 2s infinite';
    el.appendChild(pulseRing);

    // Add live location icon
    const liveIcon = document.createElement('div');
    liveIcon.innerHTML = '📍';
    liveIcon.style.position = 'absolute';
    liveIcon.style.top = '50%';
    liveIcon.style.left = '50%';
    liveIcon.style.transform = 'translate(-50%, -50%)';
    liveIcon.style.fontSize = '16px';
    el.appendChild(liveIcon);

    const popup = new mapboxgl.Popup({ offset: 25 }).setHTML(`
      <div class="p-3 min-w-[200px]">
        <div class="flex items-center mb-2">
          <div class="w-3 h-3 rounded-full bg-red-500 mr-2 animate-pulse"></div>
          <h3 class="font-bold text-sm">🔴 LIVE LOCATION</h3>
        </div>
        <div class="space-y-1 text-xs">
          <p><span class="font-medium">Coordinates:</span> ${liveLocation.lat.toFixed(6)}, ${liveLocation.lng.toFixed(6)}</p>
          <p><span class="font-medium">Status:</span> 
            <span class="px-2 py-1 rounded text-white bg-red-500">
              Live Tracking Active
            </span>
          </p>
          <p><span class="font-medium">Update:</span> Real-time GPS</p>
        </div>
        <div class="flex gap-2 mt-2">
          <button onclick="window.open('https://maps.google.com/?q=${liveLocation.lat},${liveLocation.lng}', '_blank')" 
                  class="text-xs bg-red-500 text-white px-2 py-1 rounded hover:bg-red-600">
            📍 View in Google Maps
          </button>
        </div>
        <div class="mt-2 text-xs text-red-600 animate-pulse">🔴 Live GPS tracking active</div>
      </div>
    `);

    liveLocationMarker.current = new mapboxgl.Marker(el)
      .setLngLat([liveLocation.lng, liveLocation.lat])
      .setPopup(popup)
      .addTo(map.current);

    // Auto-center map on live location
    map.current.flyTo({
      center: [liveLocation.lng, liveLocation.lat],
      zoom: 12,
      speed: 0.8
    });

  }, [liveLocation, map]);

  return { liveLocation };
};
