import React, { useEffect, useState } from 'react';
import axiosClient from '../../api/axiosClient.js';

export default function Feedbacks() {
  const [items, setItems] = useState([]);

  useEffect(() => {
    axiosClient.get('/admin/feedbacks').then(({ data }) => setItems(data));
  }, []);

  return (
    <div className="max-w-2xl">
      <h2 className="text-xl font-semibold mb-6">Feedbacks</h2>
      <div className="space-y-3">
        {items.length === 0 && <p className="text-gray-400">No feedback submitted yet.</p>}
        {items.map((f) => (
          <div key={f._id} className="bg-white dark:bg-gray-800 rounded-xl shadow p-4">
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs px-2 py-1 rounded-full bg-gray-100 text-gray-600">{f.submitterRole}</span>
              <span className="text-xs text-gray-400">{new Date(f.createdAt).toLocaleDateString()}</span>
            </div>
            <p className="text-sm text-gray-700 dark:text-gray-200">{f.message}</p>
          </div>
        ))}
      </div>
    </div>
  );
}
