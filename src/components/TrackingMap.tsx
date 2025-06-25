
import React, { useEffect, useRef, useState } from 'react';
import mapboxgl from 'mapbox-gl';

const TrackingMap = () => {
  const mapContainer = useRef<HTMLDivElement>(null);
  const map = useRef<mapboxgl.Map | null>(null);
  const [weatherData, setWeatherData] = useState<any>(null);
  const weatherMarker = useRef<mapboxgl.Marker | null>(null);

  useEffect(() => {
    if (!mapContainer.current || map.current) return; // Prevent reinitialization

    // Set Mapbox access token
    mapboxgl.accessToken = 'pk.eyJ1IjoiYWthbmltbzEiLCJhIjoiY2x4czNxbjU2MWM2eTJqc2gwNGIwaWhkMSJ9.jSwZdyaPa1dOHepNU5P71g';
    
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
      el.style.width = '20px';
      el.style.height = '20px';
      el.style.borderRadius = '50%';
      el.style.border = '2px solid white';
      
      // Set marker colors based on status
      if (shipment.status === 'in_transit') {
        el.style.backgroundColor = '#38B2AC';
      } else if (shipment.status === 'delivered') {
        el.style.backgroundColor = '#38A169';
      } else if (shipment.status === 'decoy') {
        el.style.backgroundColor = '#DD6B20';
      }
      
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
      if (map.current) {
        map.current.remove();
        map.current = null;
      }
    };
  }, []); // Remove weatherData dependency

  // Separate effect for weather data that doesn't reinitialize the map
  useEffect(() => {
    const fetchWeather = async () => {
      try {
        const response = await fetch(
          `https://api.openweathermap.org/data/2.5/weather?lat=-1.2921&lon=36.8219&appid=32b25b6e6eb45b6df18d92b934c332a7&units=metric`
        );
        const data = await response.json();
        setWeatherData(data);
      } catch (error) {
        console.error('Error fetching weather data:', error);
      }
    };

    fetchWeather();
  }, []);

  // Effect to add/update weather marker when weather data changes
  useEffect(() => {
    if (!map.current || !weatherData) return;

    // Remove existing weather marker if it exists
    if (weatherMarker.current) {
      weatherMarker.current.remove();
    }

    // Create new weather marker
    const weatherEl = document.createElement('div');
    weatherEl.innerHTML = `
      <div class="bg-white p-2 rounded shadow-lg text-xs">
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
      .setLngLat([36.8219, -1.2921])
      .addTo(map.current);
  }, [weatherData]);

  return (
    <div className="bg-white rounded-lg shadow mb-6">
      <div className="p-4 border-b">
        <div className="flex justify-between items-center">
          <h3 className="text-lg font-medium text-gray-800">Real-time Shipment Tracking</h3>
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
      <div className="map-container relative" style={{ height: '500px' }}>
        <div ref={mapContainer} className="w-full h-full" />
        
        {/* Map legend */}
        <div className="absolute bottom-4 left-4 bg-white rounded-lg shadow-md p-4">
          <h4 className="font-medium mb-2">Shipment Status</h4>
          <div className="flex flex-col space-y-2">
            <div className="flex items-center">
              <div className="w-3 h-3 rounded-full bg-green-500 mr-2"></div>
              <span className="text-sm">Delivered</span>
            </div>
            <div className="flex items-center">
              <div className="w-3 h-3 rounded-full bg-teal-500 mr-2"></div>
              <span className="text-sm">In Transit</span>
            </div>
            <div className="flex items-center">
              <div className="w-3 h-3 rounded-full bg-orange-500 mr-2"></div>
              <span className="text-sm">Decoy</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default TrackingMap;
