import React from 'react';
import { useAuth } from '../../context/AuthContext.jsx';

export default function Profile() {
  const { user } = useAuth();

  return (
    <div className="max-w-xl">
      <h2 className="text-xl font-semibold mb-6">Profile</h2>
      <div className="bg-white dark:bg-gray-800 rounded-xl shadow p-6 space-y-3">
        <Row label="Name" value={user?.fullName} />
        <Row label="Email" value={user?.email} />
        <Row label="Age" value={user?.age} />
        <Row label="Emergency Contact" value={user?.emergencyContactNumber} />
        <div>
          <p className="text-sm text-gray-500 mb-1">Consent Preferences</p>
          <ul className="text-sm text-gray-700 dark:text-gray-300 list-disc list-inside space-y-1">
            {user?.consents &&
              Object.entries(user.consents).map(([key, val]) => (
                <li key={key}>
                  {key}: {val ? 'Granted' : 'Not granted'}
                </li>
              ))}
          </ul>
        </div>
      </div>
    </div>
  );
}

function Row({ label, value }) {
  return (
    <div className="flex justify-between text-sm border-b border-gray-100 dark:border-gray-700 pb-2">
      <span className="text-gray-500">{label}</span>
      <span className="text-gray-800 dark:text-gray-200 font-medium">{value ?? '—'}</span>
    </div>
  );
}
