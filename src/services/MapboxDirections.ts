
import mapboxgl from 'mapbox-gl';

export interface DirectionsResponse {
  routes: Array<{
    geometry: any;
    duration: number;
    distance: number;
    legs: Array<{
      steps: Array<{
        instruction: string;
        distance: number;
        duration: number;
      }>;
    }>;
  }>;
}

class MapboxDirectionsService {
  private accessToken = 'pk.eyJ1IjoiYWthbmltbzEiLCJhIjoiY2x4czNxbjU2MWM2eTJqc2gwNGIwaWhkMSJ9.jSwZdyaPa1dOHepNU5P71g';

  async getDirections(
    start: [number, number], 
    end: [number, number]
  ): Promise<DirectionsResponse | null> {
    try {
      const url = `https://api.mapbox.com/directions/v5/mapbox/driving/${start[0]},${start[1]};${end[0]},${end[1]}?geometries=geojson&access_token=${this.accessToken}`;
      
      console.log('Fetching directions from:', start, 'to:', end);
      const response = await fetch(url);
      
      if (!response.ok) {
        throw new Error(`Directions API error: ${response.status}`);
      }
      
      const data = await response.json();
      return data;
    } catch (error) {
      console.error('Failed to fetch directions:', error);
      return null;
    }
  }

  addRouteToMap(map: mapboxgl.Map, routeGeometry: any) {
    // Remove existing route if any
    if (map.getSource('route')) {
      map.removeLayer('route');
      map.removeSource('route');
    }

    // Add route source and layer
    map.addSource('route', {
      type: 'geojson',
      data: {
        type: 'Feature',
        properties: {},
        geometry: routeGeometry
      }
    });

    map.addLayer({
      id: 'route',
      type: 'line',
      source: 'route',
      layout: {
        'line-join': 'round',
        'line-cap': 'round'
      },
      paint: {
        'line-color': '#3B82F6',
        'line-width': 5,
        'line-opacity': 0.8
      }
    });
  }

  clearRoute(map: mapboxgl.Map) {
    if (map.getSource('route')) {
      map.removeLayer('route');
      map.removeSource('route');
    }
  }
}

export const mapboxDirections = new MapboxDirectionsService();
