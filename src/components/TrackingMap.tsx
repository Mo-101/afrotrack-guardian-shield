import React, { useEffect, useRef } from 'react';
import mapboxgl from 'mapbox-gl';
import { useGoogleSheets } from '../hooks/useGoogleSheets';
import { useLiveLocation } from '../hooks/useLiveLocation';
import { useWeatherData } from '../hooks/useWeatherData';
import { useShipmentMarkers } from '../hooks/useShipmentMarkers';
import { useMapDirections } from '../hooks/useMapDirections';
import { useMapControlContext } from '../hooks/useMapControl';
import MapHeader from './MapHeader';
import MapLegend from './MapLegend';
import MapControls from './MapControls';

const TrackingMap = () => {
  const mapContainer = useRef<HTMLDivElement>(null);
  const map = useRef<mapboxgl.Map | null>(null);

  // Map control system
  const { activeAction, selectedShipment, clearAction } = useMapControlContext();

  // Connect to Google Sheets for real-time data
  const { shipments, loading, isConnected } = useGoogleSheets({
    enabled: true,
    simulateMovement: true
  });

  // Custom hooks for different functionalities
  const { liveLocation } = useLiveLocation(map);
  const { weatherData } = useWeatherData(map);
  useShipmentMarkers(map, shipments);
  useMapDirections(map, activeAction, liveLocation ? [liveLocation.lng, liveLocation.lat] : null);

  useEffect(() => {
    if (!mapContainer.current || map.current) return;

    mapboxgl.accessToken = 'pk.eyJ1IjoiYWthbmltbzEiLCJhIjoiY2x4czNxbjU2MWM2eTJqc2gwNGIwaWhkMSJ9.jSwZdyaPa1dOHepNU5P71g';
    
    // Custom hybrid map style with Google Satellite and Hybrid layers
    const hybridStyle: mapboxgl.StyleSpecification = {
      version: 8,
      name: "qgis2web export",
      light: {
        intensity: 0.2
      },
      sources: {
        GoogleSatellite_0: {
          type: "raster",
          tiles: ["https://mt1.google.com/vt/lyrs=s&x={x}&y={y}&z={z}"],
          tileSize: 256
        },
        GoogleHybrid_1: {
          type: "raster",
          tiles: ["https://mt1.google.com/vt/lyrs=y&x={x}&y={y}&z={z}"],
          tileSize: 256
        }
      },
      sprite: "",
      glyphs: "https://glfonts.lukasmartinelli.ch/fonts/{fontstack}/{range}.pbf",
      layers: [
        {
          id: "background",
          type: "background",
          layout: {},
          paint: {
            "background-color": "#ffffff"
          }
        },
        {
          id: "lyr_GoogleSatellite_0_0",
          type: "raster",
          source: "GoogleSatellite_0"
        },
        {
          id: "lyr_GoogleHybrid_1_1",
          type: "raster",
          source: "GoogleHybrid_1"
        }
      ]
    };
    
    map.current = new mapboxgl.Map({
      container: mapContainer.current,
      style: hybridStyle,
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
        <MapControls 
          activeAction={activeAction}
          selectedShipment={selectedShipment}
          onClearAction={clearAction}
        />
      </div>
    </div>
  );
};

export default TrackingMap;
