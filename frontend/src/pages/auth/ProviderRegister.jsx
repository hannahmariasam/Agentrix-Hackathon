import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import axiosClient from '../../api/axiosClient.js';

export default function ProviderRegister() {
  const { role } = useParams(); // 'psychologist' | 'clinic' — 'admin' is deliberately not supported here
  const navigate = useNavigate();

  useEffect(() => {
    // Admin accounts are bootstrapped server-side (npm run seed:admin), never self-registered.
    if (role === 'admin') {
      navigate('/signin/admin', { replace: true });
    }
  }, [role, navigate]);

  const [form, setForm] = useState({
    fullName: '',
    email: '',
    password: '',
    contactNumber: '',
    address: '',
    qualifications: '',
    licenseNumber: '',
    licenseDetails: '',
  });
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    try {
      const payload = {
        fullName: form.fullName,
        email: form.email,
        password: form.password,
        contactNumber: form.contactNumber,
        address: form.address,
        ...(role === 'psychologist'
          ? { qualifications: form.qualifications.split(',').map((s) => s.trim()), licenseNumber: form.licenseNumber }
          : { licenseDetails: form.licenseDetails }),
      };
      await axiosClient.post(`/auth/register/${role}`, payload);
      setSubmitted(true);
    } catch (err) {
      setError(err.response?.data?.message || 'Registration failed.');
    }
  };

  if (role === 'admin') return null; // redirecting via the effect above

  if (submitted) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-brand-50 px-6 text-center">
        <div className="bg-white rounded-2xl shadow p-8 max-w-md">
          <h2 className="text-xl font-semibold text-brand-700 mb-2">Application submitted.</h2>
          <p className="text-gray-600 mb-6">Pending Admin Verification.</p>
          <button onClick={() => navigate('/')} className="px-4 py-2 rounded-lg bg-brand-600 text-white">
            Back to Home
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-brand-50 flex items-center justify-center px-6 py-10">
      <form onSubmit={handleSubmit} className="bg-white rounded-2xl shadow p-8 max-w-lg w-full space-y-4">
        <h2 className="text-xl font-semibold text-brand-700 capitalize">Register as a {role}</h2>
        {error && <p className="text-red-600 text-sm">{error}</p>}

        <Input label="Name" value={form.fullName} onChange={(v) => setForm({ ...form, fullName: v })} required />
        <Input label="Email" type="email" value={form.email} onChange={(v) => setForm({ ...form, email: v })} required />
        <Input label="Password" type="password" value={form.password} onChange={(v) => setForm({ ...form, password: v })} required />
        <Input label="Contact Number" value={form.contactNumber} onChange={(v) => setForm({ ...form, contactNumber: v })} required />
        <Input label="Address" value={form.address} onChange={(v) => setForm({ ...form, address: v })} required />

        {role === 'psychologist' ? (
          <>
            <Input
              label="Qualifications (comma separated)"
              value={form.qualifications}
              onChange={(v) => setForm({ ...form, qualifications: v })}
            />
            <Input label="License Number" value={form.licenseNumber} onChange={(v) => setForm({ ...form, licenseNumber: v })} required />
          </>
        ) : (
          <Input label="License Details" value={form.licenseDetails} onChange={(v) => setForm({ ...form, licenseDetails: v })} required />
        )}

        <button type="submit" className="w-full py-3 rounded-lg bg-brand-600 text-white font-medium hover:bg-brand-700">
          Submit Application
        </button>
      </form>
    </div>
  );
}

function Input({ label, type = 'text', value, onChange, required }) {
  return (
    <div>
      <label className="block text-sm text-gray-600 mb-1">{label}</label>
      <input
        type={type}
        required={required}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="w-full rounded-lg border border-gray-300 px-3 py-2 focus:outline-none focus:ring-2 focus:ring-brand-400"
      />
    </div>
  );
}
