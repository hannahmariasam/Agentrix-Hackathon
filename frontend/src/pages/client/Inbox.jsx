import React, { useEffect, useState } from 'react';
import { Bell } from 'lucide-react';
import axiosClient from '../../api/axiosClient.js';

export default function Inbox() {
  const [items, setItems] = useState([]);

  useEffect(() => {
    axiosClient.get('/users/inbox').then(({ data }) => setItems(data));
  }, []);

  return (
    <div className="max-w-xl">
      <h2 className="text-xl font-semibold mb-6">Inbox</h2>
      <div className="space-y-3">
        {items.length === 0 && <p className="text-gray-400">Nothing here yet.</p>}
        {items.map((item, i) => (
          <div key={i} className="bg-white dark:bg-gray-800 rounded-xl shadow p-4 flex items-start gap-3">
            <Bell size={18} className="text-brand-600 mt-0.5" />
            <div>
              <p className="text-gray-700 dark:text-gray-200 text-sm">{item.message}</p>
              <p className="text-xs text-gray-400 mt-1">{new Date(item.createdAt).toLocaleString()}</p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
