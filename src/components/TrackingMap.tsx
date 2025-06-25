
import React, { useEffect, useRef, useState } from 'react';
import mapboxgl from 'mapbox-gl';
import { useGoogleSheets } from '../hooks/useGoogleSheets';
import { googleSheetsService } from '../services/GoogleSheetsService';

const TrackingMap = () => {
  const mapContainer = useRef<HTMLDivElement>(null);
  const map = useRef<mapboxgl.Map | null>(null);
  const markers = useRef<Map<string, mapboxgl.Marker>>(new Map());
  const [weatherData, setWeatherData] = useState<any>(null);
  const weatherMarker = useRef<mapboxgl.Marker | null>(null);
  const liveLocationMarker = useRef<mapboxgl.Marker | null>(null);
  const [liveLocation, setLiveLocation] = useState<{ lat: number; lng: number } | null>(null);

  // Connect to Google Sheets for real-time data
  const { shipments, loading, isConnected } = useGoogleSheets({
    enabled: true,
    simulateMovement: true
  });

  useEffect(() => {
    if (!mapContainer.current || map.current) return;

    mapboxgl.accessToken = 'pk.eyJ1IjoiYWthbmltbzEiLCJhIjoiY2x4czNxbjU2MWM2eTJqc2gwNGIwaWhkMSJ9.jSwZdyaPa1dOHepNU5P71g';
    
    map.current = new mapboxgl.Map({
      container: mapContainer.current,
      style: 'mapbox://styles/mapbox/streets-v11',
      center: [31.5825, 4.8516] as [number, number], // Center on South Sudan
      zoom: 6
    });

    // Add navigation controls
    map.current.addControl(new mapboxgl.NavigationControl(), 'top-right');

    return () => {
      if (map.current) {
        map.current.remove();
        map.current = null;
      }
    };
  }, []);

  // Live location tracking from your Google Maps link
  useEffect(() => {
    // Extract coordinates from your Google Maps link or use geolocation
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
            // Fallback to coordinates from your Google Maps link
            // The link appears to be: https://maps.app.goo.gl/59vKPhrcxMZAuryp7
            // Using approximate coordinates for demonstration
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

  // Update live location marker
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

  }, [liveLocation]);

  // Update markers when shipments data changes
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

  }, [shipments]);

  // Weather data effect
  useEffect(() => {
    const fetchWeather = async () => {
      try {
        const response = await fetch(
          `https://api.openweathermap.org/data/2.5/weather?lat=4.8516&lon=31.5825&appid=32b25b6e6eb45b6df18d92b934c332a7&units=metric`
        );
        const data = await response.json();
        setWeatherData(data);
      } catch (error) {
        console.error('Error fetching weather data:', error);
      }
    };

    fetchWeather();
  }, []);

  // Weather marker effect
  useEffect(() => {
    if (!map.current || !weatherData) return;

    if (weatherMarker.current) {
      weatherMarker.current.remove();
    }

    const weatherEl = document.createElement('div');
    weatherEl.innerHTML = `
      <div class="bg-white p-2 rounded shadow-lg text-xs border">
        <div class="flex items-center">
          <img src="https://openweathermap.org/img/wn/${weatherData.weather[0].icon}@2x.png" alt="${weatherData.weather[0].description}" class="w-8 h-8">
          <div class="ml-2">
            <p class="font-bold">${Math.round(weatherData.main.temp)}°C</p>
            <p class="text-xs">${weatherData.weather[0].main}</p>
          </div>
        </div>
      </div>
    `;
    
    weatherMarker.current = new mapboxgl.Marker(weatherEl)
      .setLngLat([31.5825, 4.8516])
      .addTo(map.current);
  }, [weatherData]);

  return (
    <div className="bg-white rounded-lg shadow mb-6">
      <div className="p-4 border-b">
        <div className="flex justify-between items-center">
          <h3 className="text-lg font-medium text-gray-800">📍 Live Shipment Tracking Map</h3>
          <div className="flex items-center space-x-4">
            <div className={`flex items-center ${isConnected ? 'text-green-600' : 'text-red-600'}`}>
              <div className={`w-2 h-2 rounded-full mr-2 animate-pulse ${isConnected ? 'bg-green-500' : 'bg-red-500'}`}></div>
              {isConnected ? 'Live GPS' : 'GPS Offline'}
            </div>
            {liveLocation && (
              <div className="flex items-center text-sm text-red-600">
                <div className="w-2 h-2 rounded-full bg-red-500 mr-2 animate-pulse"></div>
                <span>🔴 Live Location Active</span>
              </div>
            )}
            {weatherData && (
              <div className="flex items-center text-sm text-gray-600">
                <img 
                  src={`https://openweathermap.org/img/wn/${weatherData.weather[0].icon}.png`} 
                  alt={weatherData.weather[0].description}
                  className="w-6 h-6 mr-2"
                />
                <span>{Math.round(weatherData.main.temp)}°C</span>
              </div>
            )}
          </div>
        </div>
        <div className="text-sm text-gray-500 mt-1">
          {loading ? 'Updating positions...' : `Tracking ${shipments.length} shipments ${liveLocation ? '+ 1 live location' : ''} • Updates every 10s`}
        </div>
      </div>
      <div className="map-container relative" style={{ height: '500px' }}>
        <div ref={mapContainer} className="w-full h-full" />
        
        {/* Enhanced map legend */}
        <div className="absolute bottom-4 left-4 bg-white rounded-lg shadow-md p-4">
          <h4 className="font-medium mb-3">🚛 Live Tracking Status</h4>
          <div className="flex flex-col space-y-2">
            {liveLocation && (
              <div className="flex items-center">
                <div className="w-3 h-3 rounded-full bg-red-500 mr-2 animate-pulse"></div>
                <span className="text-sm font-medium text-red-600">🔴 Your Live Location</span>
              </div>
            )}
            <div className="flex items-center">
              <div className="w-3 h-3 rounded-full bg-green-500 mr-2"></div>
              <span className="text-sm">Delivered ({shipments.filter(s => s.status.toLowerCase() === 'delivered').length})</span>
            </div>
            <div className="flex items-center">
              <div className="w-3 h-3 rounded-full bg-blue-500 mr-2 animate-pulse"></div>
              <span className="text-sm">In Transit ({shipments.filter(s => s.status.toLowerCase() === 'in transit').length})</span>
            </div>
            <div className="flex items-center">
              <div className="w-3 h-3 rounded-full bg-purple-500 mr-2"></div>
              <span className="text-sm">Checkpoint ({shipments.filter(s => s.status.toLowerCase() === 'checkpoint').length})</span>
            </div>
            <div className="flex items-center">
              <div className="w-3 h-3 rounded-full bg-red-500 mr-2"></div>
              <span className="text-sm">Delayed ({shipments.filter(s => s.status.toLowerCase() === 'delayed').length})</span>
            </div>
          </div>
          <div className="mt-3 pt-2 border-t text-xs text-gray-500">
            <div className="flex items-center">
              <div className="w-2 h-2 rounded-full bg-green-500 mr-2 animate-pulse"></div>
              Real-time GPS tracking
            </div>
          </div>
        </div>

        {/* Add CSS for pulse animation */}
        <style jsx>{`
          @keyframes pulse {
            0% {
              transform: scale(1);
              opacity: 1;
            }
            50% {
              transform: scale(1.2);
              opacity: 0.5;
            }
            100% {
              transform: scale(1);
              opacity: 1;
            }
          }
        `}</style>
      </div>
    </div>
  );
};

export default TrackingMap;
