import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext.jsx';
import axiosClient from '../../api/axiosClient.js';

export default function Settings() {
  const { user, setUser, logout } = useAuth();
  const navigate = useNavigate();
  const [darkMode, setDarkMode] = useState(user?.darkMode || false);
  const [confirmDelete, setConfirmDelete] = useState(false);

  const toggleDark = async () => {
    const next = !darkMode;
    setDarkMode(next);
    await axiosClient.patch('/users/settings', { darkMode: next });
    document.documentElement.classList.toggle('dark', next);
  };

  const clearHistory = async () => {
    await axiosClient.delete('/users/clear-history');
    alert('History cleared.');
  };

  const deleteAccount = async () => {
    await axiosClient.delete('/users/me');
    logout();
    navigate('/');
  };

  return (
    <div className="max-w-lg space-y-6">
      <h2 className="text-xl font-semibold">Settings</h2>

      <SettingRow label="Dark / Light Mode">
        <button
          onClick={toggleDark}
          className={`w-12 h-6 rounded-full transition-colors ${darkMode ? 'bg-brand-600' : 'bg-gray-300'}`}
        >
          <span
            className={`block w-5 h-5 bg-white rounded-full shadow transform transition-transform ${
              darkMode ? 'translate-x-6' : 'translate-x-1'
            }`}
          />
        </button>
      </SettingRow>

      <SettingRow label="About the App">
        <span className="text-sm text-gray-400">CareCompanion v1.0</span>
      </SettingRow>

      <SettingRow label="Data Privacy Policy">
        <button className="text-sm text-brand-600 underline">View</button>
      </SettingRow>

      <SettingRow label="Clear All History">
        <button onClick={clearHistory} className="text-sm text-amber-600 underline">
          Clear
        </button>
      </SettingRow>

      <SettingRow label="Password & Security">
        <button className="text-sm text-brand-600 underline">Manage</button>
      </SettingRow>

      <SettingRow label="Language">
        <select className="text-sm border border-gray-300 rounded-lg px-2 py-1">
          <option>English</option>
          <option>Español</option>
          <option>हिन्दी</option>
        </select>
      </SettingRow>

      <SettingRow label="Delete Account">
        {confirmDelete ? (
          <div className="flex gap-2">
            <button onClick={deleteAccount} className="text-sm text-red-600 font-medium">
              Confirm
            </button>
            <button onClick={() => setConfirmDelete(false)} className="text-sm text-gray-400">
              Cancel
            </button>
          </div>
        ) : (
          <button onClick={() => setConfirmDelete(true)} className="text-sm text-red-600 underline">
            Delete
          </button>
        )}
      </SettingRow>

      <SettingRow label="Log Out">
        <button onClick={() => { logout(); navigate('/'); }} className="text-sm text-gray-600 underline">
          Log Out
        </button>
      </SettingRow>
    </div>
  );
}

function SettingRow({ label, children }) {
  return (
    <div className="flex items-center justify-between bg-white dark:bg-gray-800 rounded-xl shadow px-5 py-4">
      <span className="text-gray-700 dark:text-gray-200">{label}</span>
      {children}
    </div>
  );
}
