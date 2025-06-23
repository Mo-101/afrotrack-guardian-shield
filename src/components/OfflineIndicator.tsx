
import React from 'react';

interface OfflineIndicatorProps {
  isOnline: boolean;
}

const OfflineIndicator = ({ isOnline }: OfflineIndicatorProps) => {
  return (
    <div className={`py-2 text-center text-white transition-all duration-500 ${
      isOnline ? 'bg-gray-500' : 'bg-warning animate-pulse'
    }`}>
      {isOnline ? (
        <>
          <i className="fas fa-wifi mr-2"></i>
          Online: All systems operational
        </>
      ) : (
        <>
          <i className="fas fa-exclamation-triangle mr-2"></i>
          Offline Mode: Data will sync when connection is restored
        </>
      )}
    </div>
  );
};

export default OfflineIndicator;
