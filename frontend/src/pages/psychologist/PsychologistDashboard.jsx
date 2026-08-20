import React, { useEffect, useState } from 'react';
import axiosClient from '../../api/axiosClient.js';

export default function PsychologistDashboard() {
  const [clients, setClients] = useState([]);
  const [selected, setSelected] = useState(null);
  const [report, setReport] = useState(null);
  const [note, setNote] = useState('');
  const [timeslot, setTimeslot] = useState('');

  useEffect(() => {
    // Connected clients are derived from the psychologist's own profile
    axiosClient.get('/auth/me').then(({ data }) => setClients(data.connectedClients || []));
  }, []);

  const openClient = (clientId) => {
    setSelected(clientId);
    setReport(null);
  };

  const requestReport = async () => {
    try {
      const { data } = await axiosClient.post(`/reports/${selected}/request`);
      alert(data.message);
    } catch (err) {
      alert(err.response?.data?.message || 'Unable to request report.');
    }
  };

  const scheduleSession = async () => {
    // Requires an existing ConnectionRequest id in a real flow; using client id placeholder here.
    alert('Scheduling requires the connection ID from your Inbox/Consultation record.');
  };

  const addRecord = async () => {
    await axiosClient.post('/users/records', { clientId: selected, note });
    setNote('');
    alert('Note saved privately.');
  };

  return (
    <div className="flex gap-6 h-full">
      <div className="w-64 shrink-0">
        <h2 className="text-lg font-semibold mb-4">Your Clients</h2>
        <div className="space-y-2">
          {clients.length === 0 && <p className="text-gray-400 text-sm">No connected clients yet.</p>}
          {clients.map((id) => (
            <button
              key={id}
              onClick={() => openClient(id)}
              className={`w-full text-left px-4 py-3 rounded-lg text-sm ${
                selected === id ? 'bg-brand-600 text-white' : 'bg-white dark:bg-gray-800 hover:bg-brand-50'
              }`}
            >
              Client {id.slice(-6)}
            </button>
          ))}
        </div>
      </div>

      {selected && (
        <div className="flex-1 bg-white dark:bg-gray-800 rounded-xl shadow p-6 space-y-6">
          <h3 className="text-lg font-semibold">Client {selected.slice(-6)}</h3>

          <div>
            <h4 className="font-medium text-sm text-gray-500 mb-2">Report</h4>
            {report ? (
              <p className="text-sm text-gray-700 dark:text-gray-200">{report.summary}</p>
            ) : (
              <button onClick={requestReport} className="text-sm text-brand-600 underline">
                Request Report
              </button>
            )}
          </div>

          <div>
            <h4 className="font-medium text-sm text-gray-500 mb-2">Connect with Client</h4>
            <div className="flex gap-2">
              <input
                type="datetime-local"
                value={timeslot}
                onChange={(e) => setTimeslot(e.target.value)}
                className="rounded-lg border border-gray-300 px-3 py-2 text-sm"
              />
              <button onClick={scheduleSession} className="px-4 py-2 rounded-lg bg-brand-600 text-white text-sm">
                Schedule
              </button>
            </div>
          </div>

          <div>
            <h4 className="font-medium text-sm text-gray-500 mb-2">Private Record</h4>
            <textarea
              value={note}
              onChange={(e) => setNote(e.target.value)}
              rows={3}
              placeholder="Confidential notes, visible only to you and Admins…"
              className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm"
            />
            <button onClick={addRecord} className="mt-2 px-4 py-2 rounded-lg bg-brand-600 text-white text-sm">
              Save Note
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
