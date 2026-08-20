import React from 'react';
import { Outlet } from 'react-router-dom';
import Sidebar from './Sidebar.jsx';
import AppTour from './AppTour.jsx';

export default function DashboardLayout() {
  return (
    <div className="flex h-screen bg-brand-50 dark:bg-gray-900">
      <Sidebar />
      <main className="flex-1 overflow-y-auto p-8">
        <Outlet />
      </main>
      <AppTour />
    </div>
  );
}
