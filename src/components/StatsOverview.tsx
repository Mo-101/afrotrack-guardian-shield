
import React from 'react';

const StatsOverview = () => {
  const stats = [
    {
      title: 'Total Shipments',
      value: '142',
      icon: 'fas fa-boxes',
      bgColor: 'bg-blue-100',
      iconColor: 'text-primary'
    },
    {
      title: 'In Transit',
      value: '24',
      icon: 'fas fa-truck',
      bgColor: 'bg-yellow-100',
      iconColor: 'text-warning'
    },
    {
      title: 'Delivered',
      value: '98',
      icon: 'fas fa-check-circle',
      bgColor: 'bg-green-100',
      iconColor: 'text-success'
    },
    {
      title: 'Bandit Encounters',
      value: '3',
      icon: 'fas fa-shield-alt',
      bgColor: 'bg-red-100',
      iconColor: 'text-destructive'
    }
  ];

  return (
    <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
      {stats.map((stat, index) => (
        <div key={index} className="bg-white rounded-lg shadow p-4 hover:shadow-lg transition-shadow">
          <div className="flex justify-between items-center">
            <div>
              <p className="text-sm text-gray-500">{stat.title}</p>
              <p className="text-2xl font-bold">{stat.value}</p>
            </div>
            <div className={`${stat.bgColor} p-3 rounded-full`}>
              <i className={`${stat.icon} ${stat.iconColor} text-xl`}></i>
            </div>
          </div>
        </div>
      ))}
    </div>
  );
};

export default StatsOverview;
