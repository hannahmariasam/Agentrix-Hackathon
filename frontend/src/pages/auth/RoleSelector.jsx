import React from 'react';
import { useNavigate } from 'react-router-dom';

const roles = [
  { key: 'client', label: 'Client' },
  { key: 'psychologist', label: 'Psychologist' },
  { key: 'clinic', label: 'Registered Clinic' },
];

export default function RoleSelector() {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-brand-50 px-6">
      <h2 className="text-2xl font-semibold text-brand-700 mb-8">I am signing in as a…</h2>
      <div className="flex flex-col sm:flex-row gap-4">
        {roles.map((r) => (
          <button
            key={r.key}
            onClick={() => navigate(`/signin/${r.key}`)}
            className="px-8 py-4 rounded-xl bg-white shadow border border-brand-200 text-brand-700 font-medium hover:bg-brand-100"
          >
            {r.label}
          </button>
        ))}
      </div>

      {/* Admin sign-in is intentionally not a big public button — admins are
          bootstrapped via `npm run seed:admin` on the backend, not self-registration.
          This discreet link just routes to the same generic /signin/:role page. */}
      <button
        onClick={() => navigate('/signin/admin')}
        className="mt-10 text-xs text-gray-400 hover:text-gray-600 underline"
      >
        Admin sign in
      </button>
    </div>
  );
}
