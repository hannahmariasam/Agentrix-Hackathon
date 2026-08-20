import React, { useEffect, useState } from 'react';
import { Check, X } from 'lucide-react';
import axiosClient from '../../api/axiosClient.js';

export default function OnboardingApprovals() {
  const [queue, setQueue] = useState([]);

  const fetchQueue = async () => {
    const { data } = await axiosClient.get('/admin/onboarding-queue');
    setQueue(data);
  };

  useEffect(() => {
    fetchQueue();
  }, []);

  const review = async (id, approve) => {
    await axiosClient.patch(`/admin/onboarding/${id}`, { approve });
    fetchQueue();
  };

  return (
    <div className="max-w-2xl">
      <h2 className="text-xl font-semibold mb-6">Onboarding Approvals</h2>
      <div className="space-y-3">
        {queue.length === 0 && <p className="text-gray-400">No pending applications.</p>}
        {queue.map((u) => (
          <div key={u._id} className="bg-white dark:bg-gray-800 rounded-xl shadow p-4 flex items-center justify-between">
            <div>
              <span className="text-xs px-2 py-1 rounded-full bg-amber-100 text-amber-700 mr-2">{u.role}</span>
              <span className="font-medium text-gray-800 dark:text-gray-100">{u.fullName}</span>
              <p className="text-sm text-gray-500">{u.email}</p>
              {u.licenseNumber && <p className="text-xs text-gray-400">License: {u.licenseNumber}</p>}
              {u.licenseDetails && <p className="text-xs text-gray-400">License: {u.licenseDetails}</p>}
            </div>
            <div className="flex gap-2">
              <button onClick={() => review(u._id, true)} className="p-2 rounded-lg bg-green-100 text-green-700 hover:bg-green-200">
                <Check size={18} />
              </button>
              <button onClick={() => review(u._id, false)} className="p-2 rounded-lg bg-red-100 text-red-700 hover:bg-red-200">
                <X size={18} />
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
