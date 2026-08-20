import React, { useState } from 'react';
import { useNavigate, useParams, Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext.jsx';

const roleHome = { CLIENT: '/client', PSYCHOLOGIST: '/psychologist', ADMIN: '/admin', CLINIC: '/psychologist' };

export default function SignIn() {
  const { role = 'client' } = useParams();
  const { login } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ email: '', password: '' });
  const [error, setError] = useState('');
  const [pendingMsg, setPendingMsg] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setPendingMsg('');
    try {
      const result = await login(form.email, form.password);
      if (result.pending) {
        setPendingMsg(result.message);
        return;
      }
      const stored = JSON.parse(localStorage.getItem('cc_user'));
      navigate(roleHome[stored.role] || '/');
    } catch (err) {
      setError(err.response?.data?.message || 'Invalid credentials.');
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-brand-50 px-6">
      <form onSubmit={handleSubmit} className="bg-white rounded-2xl shadow p-8 max-w-sm w-full">
        <h2 className="text-xl font-semibold text-brand-700 mb-6 capitalize">{role} Sign In</h2>

        {error && <p className="text-red-600 text-sm mb-3">{error}</p>}
        {pendingMsg && <p className="text-amber-600 text-sm mb-3">{pendingMsg}</p>}

        <label className="block text-sm text-gray-600 mb-1">Email</label>
        <input
          type="email"
          required
          value={form.email}
          onChange={(e) => setForm({ ...form, email: e.target.value })}
          className="w-full mb-4 rounded-lg border border-gray-300 px-3 py-2 focus:outline-none focus:ring-2 focus:ring-brand-400"
        />

        <label className="block text-sm text-gray-600 mb-1">Password</label>
        <input
          type="password"
          required
          value={form.password}
          onChange={(e) => setForm({ ...form, password: e.target.value })}
          className="w-full mb-6 rounded-lg border border-gray-300 px-3 py-2 focus:outline-none focus:ring-2 focus:ring-brand-400"
        />

        <button type="submit" className="w-full py-3 rounded-lg bg-brand-600 text-white font-medium hover:bg-brand-700">
          Log In
        </button>

        {role !== 'admin' && (
          <p className="text-sm text-gray-500 mt-4 text-center">
            New here?{' '}
            <Link to={`/register/${role}`} className="text-brand-600 underline">
              Create an account
            </Link>
          </p>
        )}
      </form>
    </div>
  );
}
