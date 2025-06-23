
import React from 'react';

interface NavigationProps {
  stealthMode: boolean;
  onToggleStealth: () => void;
}

const Navigation = ({ stealthMode, onToggleStealth }: NavigationProps) => {
  return (
    <nav className="bg-primary text-white shadow-lg">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between h-16">
          <div className="flex items-center">
            <div className="flex-shrink-0 flex items-center">
              <i className="fas fa-map-marked-alt text-2xl mr-2"></i>
              <span className="text-xl font-bold">AFRO-TRACK</span>
            </div>
            <div className="hidden md:ml-6 md:flex md:items-center md:space-x-4">
              <a href="#" className="px-3 py-2 rounded-md text-sm font-medium bg-primary hover:bg-blue-700 transition-colors">Dashboard</a>
              <a href="#" className="px-3 py-2 rounded-md text-sm font-medium hover:bg-blue-700 transition-colors">Shipments</a>
              <a href="#" className="px-3 py-2 rounded-md text-sm font-medium hover:bg-blue-700 transition-colors">Scan</a>
              <a href="#" className="px-3 py-2 rounded-md text-sm font-medium hover:bg-blue-700 transition-colors">Reports</a>
              <a href="#" className="px-3 py-2 rounded-md text-sm font-medium hover:bg-blue-700 transition-colors">Settings</a>
            </div>
          </div>
          <div className="flex items-center space-x-4">
            <button 
              onClick={onToggleStealth}
              className="bg-dark hover:bg-gray-800 text-white px-4 py-2 rounded-md text-sm font-medium flex items-center transition-colors"
            >
              <i className={`fas ${stealthMode ? 'fa-user-secret' : 'fa-user'} mr-2`}></i> 
              Stealth Mode: {stealthMode ? 'ON' : 'OFF'}
            </button>
            <div className="flex items-center">
              <div className="mr-3 text-sm">
                <span className="font-medium">Admin User</span>
                <div className="text-xs opacity-75">Administrator</div>
              </div>
              <div className="relative">
                <img className="h-8 w-8 rounded-full" src="https://ui-avatars.com/api/?name=Admin+User&background=0D8ABC&color=fff" alt="User" />
                <span className="absolute bottom-0 right-0 block h-2 w-2 rounded-full bg-success ring-2 ring-white"></span>
              </div>
            </div>
            <button className="bg-secondary hover:bg-teal-600 text-white px-4 py-2 rounded-md text-sm font-medium flex items-center transition-colors">
              <i className="fas fa-sync-alt mr-2"></i> Sync Data
            </button>
          </div>
        </div>
      </div>
    </nav>
  );
};

export default Navigation;
