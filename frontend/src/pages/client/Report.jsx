import React, { useEffect, useState } from 'react';
import { Download, Share2 } from 'lucide-react';
import axiosClient from '../../api/axiosClient.js';

export default function Report() {
  const [reports, setReports] = useState([]);

  useEffect(() => {
    axiosClient.get('/reports/mine').then(({ data }) => setReports(data));
  }, []);

  const handleDownload = async (id) => {
    const { data } = await axiosClient.get(`/reports/${id}/download`);
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `carecompanion-report-${id}.json`;
    a.click();
  };

  return (
    <div className="max-w-2xl">
      <h2 className="text-xl font-semibold mb-6">Your Reports</h2>
      <div className="space-y-4">
        {reports.length === 0 && <p className="text-gray-400">No reports generated yet.</p>}
        {reports.map((r) => (
          <div key={r._id} className="bg-white dark:bg-gray-800 rounded-xl shadow p-5">
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs px-2 py-1 rounded-full bg-brand-100 text-brand-700">{r.riskLevel}</span>
              <span className="text-xs text-gray-400">{new Date(r.createdAt).toLocaleDateString()}</span>
            </div>
            <p className="text-gray-700 dark:text-gray-200 mb-4">{r.summary}</p>
            <div className="flex gap-3">
              <button onClick={() => handleDownload(r._id)} className="flex items-center gap-1 text-sm text-brand-600 hover:underline">
                <Download size={16} /> Download PDF
              </button>
              <button className="flex items-center gap-1 text-sm text-brand-600 hover:underline">
                <Share2 size={16} /> Share
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
