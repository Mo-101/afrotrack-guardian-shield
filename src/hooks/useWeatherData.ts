
import { useState, useEffect, useRef } from 'react';
import mapboxgl from 'mapbox-gl';

export const useWeatherData = (map: React.RefObject<mapboxgl.Map | null>) => {
  const [weatherData, setWeatherData] = useState<any>(null);
  const weatherMarker = useRef<mapboxgl.Marker | null>(null);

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
  }, [weatherData, map]);

  return { weatherData };
};
