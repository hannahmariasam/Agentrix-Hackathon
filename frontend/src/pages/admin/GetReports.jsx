import React, { useEffect, useState } from 'react';
import { Download } from 'lucide-react';
import axiosClient from '../../api/axiosClient.js';

export default function GetReports() {
  const [reports, setReports] = useState([]);

  useEffect(() => {
    axiosClient.get('/admin/research-reports').then(({ data }) => setReports(data));
  }, []);

  const downloadAll = () => {
    const blob = new Blob([JSON.stringify(reports, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'carecompanion-anonymized-research-reports.json';
    a.click();
  };

  return (
    <div className="max-w-2xl">
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-xl font-semibold">Get Reports</h2>
        <button
          onClick={downloadAll}
          className="flex items-center gap-2 px-4 py-2 rounded-lg bg-brand-600 text-white text-sm hover:bg-brand-700"
        >
          <Download size={16} /> Batch Download ({reports.length})
        </button>
      </div>
      <p className="text-sm text-gray-500 mb-6">
        Anonymized reports where the client has granted research-use permission.
      </p>
      <div className="space-y-3">
        {reports.map((r) => (
          <div key={r._id} className="bg-white dark:bg-gray-800 rounded-xl shadow p-4">
            <span className="text-xs px-2 py-1 rounded-full bg-brand-100 text-brand-700">{r.riskLevel}</span>
            <p className="text-sm text-gray-700 dark:text-gray-200 mt-2">{r.summary}</p>
          </div>
        ))}
      </div>
    </div>
  );
}
