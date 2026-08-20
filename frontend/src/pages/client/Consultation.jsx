import React, { useEffect, useState } from 'react';
import { Star, MapPin, UserCheck } from 'lucide-react';
import axiosClient from '../../api/axiosClient.js';

export default function Consultation() {
  const [tab, setTab] = useState('mine');
  const [psychologists, setPsychologists] = useState([]);
  const [clinics, setClinics] = useState([]);

  useEffect(() => {
    if (tab === 'available') {
      axiosClient.get('/connections/available-psychologists').then(({ data }) => setPsychologists(data));
    }
    if (tab === 'clinics') {
      navigator.geolocation?.getCurrentPosition((pos) => {
        axiosClient
          .get('/connections/nearby-clinics', {
            params: { lng: pos.coords.longitude, lat: pos.coords.latitude },
          })
          .then(({ data }) => setClinics(data));
      });
    }
  }, [tab]);

  const connect = async (psychologistId) => {
    await axiosClient.post('/connections/request', { psychologistId });
    alert('Connection request sent.');
  };

  return (
    <div className="max-w-2xl">
      <h2 className="text-xl font-semibold mb-4">Consultation</h2>

      <div className="flex gap-2 mb-6">
        {[
          { key: 'mine', label: 'Your Psychologist' },
          { key: 'available', label: 'Available Psychologists' },
          { key: 'clinics', label: 'Nearby Clinics' },
        ].map((t) => (
          <button
            key={t.key}
            onClick={() => setTab(t.key)}
            className={`px-4 py-2 rounded-full text-sm ${
              tab === t.key ? 'bg-brand-600 text-white' : 'bg-white text-gray-600 border border-gray-200'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {tab === 'mine' && (
        <div className="bg-white dark:bg-gray-800 rounded-xl shadow p-5 flex items-center gap-3">
          <UserCheck size={20} className="text-brand-600" />
          <p className="text-gray-700 dark:text-gray-200">
            View your assigned psychologist's details here once connected.
          </p>
        </div>
      )}

      {tab === 'available' && (
        <div className="space-y-3">
          {psychologists.map((p) => (
            <div key={p._id} className="bg-white dark:bg-gray-800 rounded-xl shadow p-4 flex items-center justify-between">
              <div>
                <p className="font-medium text-gray-800 dark:text-gray-100">{p.fullName}</p>
                <p className="text-sm text-gray-500 flex items-center gap-1">
                  <Star size={14} className="text-yellow-500" /> {p.averageRating?.toFixed(1) || 'New'}
                </p>
              </div>
              <button
                onClick={() => connect(p._id)}
                className="px-4 py-2 rounded-lg bg-brand-600 text-white text-sm hover:bg-brand-700"
              >
                Connect
              </button>
            </div>
          ))}
          {psychologists.length === 0 && <p className="text-gray-400">No available psychologists right now.</p>}
        </div>
      )}

      {tab === 'clinics' && (
        <div className="space-y-3">
          {clinics.map((c) => (
            <div key={c._id} className="bg-white dark:bg-gray-800 rounded-xl shadow p-4 flex items-center gap-3">
              <MapPin size={18} className="text-brand-600" />
              <div>
                <p className="font-medium text-gray-800 dark:text-gray-100">{c.fullName}</p>
                <p className="text-sm text-gray-500">{c.address}</p>
              </div>
            </div>
          ))}
          {clinics.length === 0 && <p className="text-gray-400">Allow location access to find nearby clinics.</p>}
        </div>
      )}
    </div>
  );
}
