
import { useState, useEffect, useCallback } from 'react';
import { googleSheetsService } from '../services/GoogleSheetsService';
import { useToast } from './use-toast';

interface TrackingSession {
  rfid: string;
  productName: string;
  startTime: Date;
  isActive: boolean;
  lastUpdate?: Date;
  totalDistance?: number;
  updateCount: number;
}

export const usePackageTracker = () => {
  const [trackingSession, setTrackingSession] = useState<TrackingSession | null>(null);
  const [currentLocation, setCurrentLocation] = useState<{ lat: number; lng: number } | null>(null);
  const [isTracking, setIsTracking] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const { toast } = useToast();

  // Start tracking a package
  const startTracking = useCallback((rfid: string, productName: string) => {
    const session: TrackingSession = {
      rfid,
      productName,
      startTime: new Date(),
      isActive: true,
      updateCount: 0
    };
    
    setTrackingSession(session);
    setIsTracking(true);
    setError(null);
    
    // Store in localStorage for persistence
    localStorage.setItem('active_tracking_session', JSON.stringify(session));
    
    toast({
      title: "📦 Tracking Started",
      description: `Now tracking ${productName} (${rfid})`,
    });
    
    console.log(`🎯 Started tracking package: ${rfid}`);
  }, [toast]);

  // Stop tracking
  const stopTracking = useCallback(() => {
    if (trackingSession) {
      toast({
        title: "⏹️ Tracking Stopped",
        description: `Stopped tracking ${trackingSession.productName}`,
      });
      
      console.log(`⏹️ Stopped tracking: ${trackingSession.rfid} (${trackingSession.updateCount} updates sent)`);
    }
    
    setTrackingSession(null);
    setIsTracking(false);
    setCurrentLocation(null);
    localStorage.removeItem('active_tracking_session');
  }, [trackingSession, toast]);

  // Update location to Google Sheets
  const updateLocation = useCallback(async (lat: number, lng: number) => {
    if (!trackingSession || !isTracking) return;

    try {
      await googleSheetsService.updatePackageLocation(trackingSession.rfid, lat, lng);
      
      // Update session stats
      const updatedSession = {
        ...trackingSession,
        lastUpdate: new Date(),
        updateCount: trackingSession.updateCount + 1
      };
      
      setTrackingSession(updatedSession);
      localStorage.setItem('active_tracking_session', JSON.stringify(updatedSession));
      
      console.log(`📍 Location updated for ${trackingSession.rfid}: ${lat}, ${lng}`);
      
    } catch (err) {
      console.error('Failed to update location:', err);
      setError('Failed to update location');
    }
  }, [trackingSession, isTracking]);

  // Get current GPS location and update
  const getCurrentLocationAndUpdate = useCallback(() => {
    if (!trackingSession || !isTracking) return;

    navigator.geolocation.getCurrentPosition(
      (position) => {
        const { latitude, longitude } = position.coords;
        setCurrentLocation({ lat: latitude, lng: longitude });
        updateLocation(latitude, longitude);
      },
      (error) => {
        console.error('Geolocation error:', error);
        setError('Failed to get GPS location');
      },
      {
        enableHighAccuracy: true,
        timeout: 10000,
        maximumAge: 5000
      }
    );
  }, [trackingSession, isTracking, updateLocation]);

  // Set up automatic location updates
  useEffect(() => {
    if (!isTracking || !trackingSession) return;

    // Initial location update
    getCurrentLocationAndUpdate();

    // Set up interval for continuous updates
    const interval = setInterval(getCurrentLocationAndUpdate, 10000); // Every 10 seconds

    return () => clearInterval(interval);
  }, [isTracking, trackingSession, getCurrentLocationAndUpdate]);

  // Restore tracking session on page load
  useEffect(() => {
    const storedSession = localStorage.getItem('active_tracking_session');
    if (storedSession) {
      try {
        const session = JSON.parse(storedSession);
        setTrackingSession(session);
        setIsTracking(true);
        console.log('🔄 Restored tracking session:', session.rfid);
      } catch (err) {
        console.error('Failed to restore tracking session:', err);
        localStorage.removeItem('active_tracking_session');
      }
    }
  }, []);

  return {
    trackingSession,
    currentLocation,
    isTracking,
    error,
    startTracking,
    stopTracking,
    getCurrentLocationAndUpdate
  };
};
