import React, { useState } from 'react';
import { useAuth } from '../../context/AuthContext.jsx';
import axiosClient from '../../api/axiosClient.js';

export default function Availability() {
  const { user, setUser } = useAuth();
  const [isAvailable, setIsAvailable] = useState(user?.isAvailable || false);

  const toggle = async () => {
    const next = !isAvailable;
    setIsAvailable(next);
    await axiosClient.patch('/users/availability', { isAvailable: next });
  };

  return (
    <div className="max-w-md">
      <h2 className="text-xl font-semibold mb-6">Availability</h2>
      <div className="bg-white dark:bg-gray-800 rounded-xl shadow p-6 flex items-center justify-between">
        <div>
          <p className="font-medium text-gray-800 dark:text-gray-100">Visible to clients</p>
          <p className="text-sm text-gray-500">
            Only available psychologists appear in the client "Available Psychologists" search.
          </p>
        </div>
        <button
          onClick={toggle}
          className={`w-14 h-7 rounded-full transition-colors ${isAvailable ? 'bg-brand-600' : 'bg-gray-300'}`}
        >
          <span
            className={`block w-6 h-6 bg-white rounded-full shadow transform transition-transform ${
              isAvailable ? 'translate-x-7' : 'translate-x-1'
            }`}
          />
        </button>
      </div>
    </div>
  );
}
