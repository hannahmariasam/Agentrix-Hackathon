import React, { useEffect, useState } from 'react';
import { Star } from 'lucide-react';
import axiosClient from '../../api/axiosClient.js';

export default function Rating() {
  const [data, setData] = useState(null);

  useEffect(() => {
    axiosClient.get('/auth/me').then(({ data }) => setData(data));
  }, []);

  return (
    <div className="max-w-md">
      <h2 className="text-xl font-semibold mb-6">Rating</h2>
      <div className="bg-white dark:bg-gray-800 rounded-xl shadow p-6 text-center">
        <div className="flex justify-center items-center gap-1 mb-2">
          <Star size={28} className="text-yellow-500 fill-yellow-500" />
          <span className="text-3xl font-semibold">{data?.averageRating?.toFixed(1) || '—'}</span>
        </div>
        <p className="text-sm text-gray-500">Based on {data?.ratings?.length || 0} anonymous reviews</p>
      </div>
    </div>
  );
}
