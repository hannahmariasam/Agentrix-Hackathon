import React, { useState } from 'react';
import { Lock } from 'lucide-react';
import axiosClient from '../../api/axiosClient.js';

export default function Journal() {
  const [password, setPassword] = useState('');
  const [entries, setEntries] = useState(null);
  const [error, setError] = useState('');

  const unlock = async (e) => {
    e.preventDefault();
    setError('');
    try {
      const { data } = await axiosClient.post('/journal/unlock', { journalPassword: password });
      setEntries(data.entries);
    } catch (err) {
      setError(err.response?.data?.message || 'Unable to unlock journal.');
    }
  };

  if (!entries) {
    return (
      <div className="max-w-sm mx-auto mt-16 text-center">
        <Lock size={32} className="mx-auto text-brand-600 mb-4" />
        <h2 className="text-lg font-semibold mb-4">Enter your Journal Password</h2>
        <form onSubmit={unlock} className="space-y-3">
          <input
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="w-full rounded-lg border border-gray-300 px-3 py-2 focus:outline-none focus:ring-2 focus:ring-brand-400"
          />
          {error && <p className="text-red-600 text-sm">{error}</p>}
          <button type="submit" className="w-full py-2 rounded-lg bg-brand-600 text-white">
            Unlock
          </button>
        </form>
      </div>
    );
  }

  return (
    <div className="max-w-2xl">
      <h2 className="text-xl font-semibold mb-6">AI Generated Journal</h2>
      <p className="text-sm text-gray-500 mb-6">Read-only — articulated from your chat history.</p>
      <div className="space-y-4">
        {entries.length === 0 && <p className="text-gray-400">No journal entries yet.</p>}
        {entries.map((entry) => (
          <div key={entry._id} className="bg-white dark:bg-gray-800 rounded-xl shadow p-5">
            <p className="text-xs text-gray-400 mb-2">
              {new Date(entry.createdAt).toLocaleDateString()}
            </p>
            <p className="text-gray-700 dark:text-gray-200 whitespace-pre-line">{entry.narrative}</p>
          </div>
        ))}
      </div>
    </div>
  );
}
