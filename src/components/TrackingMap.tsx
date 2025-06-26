
import React, { useEffect, useRef } from 'react';
import mapboxgl from 'mapbox-gl';
import { useGoogleSheets } from '../hooks/useGoogleSheets';
import { useLiveLocation } from '../hooks/useLiveLocation';
import { useWeatherData } from '../hooks/useWeatherData';
import { useShipmentMarkers } from '../hooks/useShipmentMarkers';
import MapHeader from './MapHeader';
import MapLegend from './MapLegend';

const TrackingMap = () => {
  const mapContainer = useRef<HTMLDivElement>(null);
  const map = useRef<mapboxgl.Map | null>(null);

  // Connect to Google Sheets for real-time data
  const { shipments, loading, isConnected } = useGoogleSheets({
    enabled: true,
    simulateMovement: true
  });

  // Custom hooks for different functionalities
  const { liveLocation } = useLiveLocation(map);
  const { weatherData } = useWeatherData(map);
  useShipmentMarkers(map, shipments);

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

  return (
    <div className="bg-white rounded-lg shadow mb-6">
      <MapHeader 
        isConnected={isConnected}
        liveLocation={liveLocation}
        weatherData={weatherData}
        loading={loading}
        shipmentsCount={shipments.length}
      />
      <div className="map-container relative" style={{ height: '500px' }}>
        <div ref={mapContainer} className="w-full h-full" />
        <MapLegend shipments={shipments} liveLocation={liveLocation} />
      </div>
    </div>
  );
};

export default TrackingMap;
