
import { useEffect, useRef } from 'react';
import mapboxgl from 'mapbox-gl';
import { MapAction } from './useMapControl';
import { mapboxDirections } from '../services/MapboxDirections';

export const useMapDirections = (
  map: React.RefObject<mapboxgl.Map | null>,
  action: MapAction | null,
  userLocation: [number, number] | null = [31.5825, 4.8516] // Default to Juba
) => {
  const activeRouteRef = useRef<string | null>(null);

  useEffect(() => {
    if (!map.current || !action) return;

    const handleMapAction = async () => {
      switch (action.type) {
        case 'VIEW_LOCATION':
          console.log('Viewing location for shipment:', action.shipmentId);
          map.current!.flyTo({
            center: action.coordinates,
            zoom: 14,
            duration: 2000
          });
          break;

        case 'GET_DIRECTIONS':
          if (!userLocation) {
            console.warn('User location not available for directions');
            return;
          }

          console.log('Getting directions from:', userLocation, 'to:', action.coordinates);
          
          // Clear existing route
          mapboxDirections.clearRoute(map.current!);
          
          // Get and display new route
          const directions = await mapboxDirections.getDirections(userLocation, action.coordinates);
          
          if (directions && directions.routes.length > 0) {
            const route = directions.routes[0];
            mapboxDirections.addRouteToMap(map.current!, route.geometry);
            
            // Fit map to show entire route
            const bounds = new mapboxgl.LngLatBounds();
            bounds.extend(userLocation);
            bounds.extend(action.coordinates);
            
            map.current!.fitBounds(bounds, {
              padding: 50,
              duration: 2000
            });

            activeRouteRef.current = action.shipmentId;
            console.log(`Route displayed: ${(route.distance / 1000).toFixed(1)}km, ${Math.round(route.duration / 60)}min`);
          }
          break;

        case 'CLEAR_ROUTE':
          mapboxDirections.clearRoute(map.current!);
          activeRouteRef.current = null;
          break;
      }
    };

    handleMapAction();
  }, [action, map, userLocation]);

  return {
    activeRoute: activeRouteRef.current
  };
};
