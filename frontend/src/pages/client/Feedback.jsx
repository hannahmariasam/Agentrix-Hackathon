import React, { useState } from 'react';
import axiosClient from '../../api/axiosClient.js';

export default function Feedback() {
  const [message, setMessage] = useState('');
  const [sent, setSent] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    await axiosClient.post('/feedback', { message, relatedTo: 'PLATFORM' });
    setSent(true);
    setMessage('');
  };

  return (
    <div className="max-w-lg">
      <h2 className="text-xl font-semibold mb-2">Feedback</h2>
      <p className="text-sm text-gray-500 mb-6">Anonymous — your identity is never attached to this.</p>

      {sent && <p className="text-green-600 text-sm mb-4">Thank you, your feedback has been submitted.</p>}

      <form onSubmit={submit} className="space-y-4">
        <textarea
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          required
          rows={5}
          placeholder="Share your thoughts about the platform or a provider…"
          className="w-full rounded-lg border border-gray-300 px-3 py-2 focus:outline-none focus:ring-2 focus:ring-brand-400"
        />
        <button type="submit" className="px-5 py-2 rounded-lg bg-brand-600 text-white hover:bg-brand-700">
          Submit
        </button>
      </form>
    </div>
  );
}
