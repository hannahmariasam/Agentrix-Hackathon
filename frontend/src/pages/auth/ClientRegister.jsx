import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import axiosClient from '../../api/axiosClient.js';

const initialState = {
  fullName: '',
  email: '',
  password: '',
  age: '',
  contactNumber: '',
  emergencyContactNumber: '',
  isConsultingElsewhere: false,
  wantsPersonalizedTherapist: false,
  journalPassword: '',
  consents: {
    locationAccess: false,
    shareReportWithPsychologist: false,
    anonymizedResearchUse: false,
    notifyEmergencyContactInCrisis: false,
  },
};

export default function ClientRegister() {
  const navigate = useNavigate();
  const [form, setForm] = useState(initialState);
  const [error, setError] = useState('');
  const [ageBlocked, setAgeBlocked] = useState(false);

  const updateConsent = (key) =>
    setForm((f) => ({ ...f, consents: { ...f.consents, [key]: !f.consents[key] } }));

  const handleAgeChange = (value) => {
    setForm({ ...form, age: value });
    setAgeBlocked(Number(value) > 0 && Number(value) < 18);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (Number(form.age) < 18) {
      setAgeBlocked(true);
      return;
    }

    try {
      const { data } = await axiosClient.post('/auth/register/client', {
        ...form,
        age: Number(form.age),
      });
      localStorage.setItem('cc_token', data.token);
      localStorage.setItem('cc_user', JSON.stringify(data));
      navigate('/client');
    } catch (err) {
      setError(err.response?.data?.message || 'Registration failed.');
    }
  };

  return (
    <div className="min-h-screen bg-brand-50 flex items-center justify-center px-6 py-10">
      {ageBlocked && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <div className="bg-white rounded-xl p-6 max-w-sm text-center shadow-xl">
            <p className="text-gray-800 font-medium mb-4">
              Registration is restricted to individuals 18 years of age or older.
            </p>
            <button
              onClick={() => setAgeBlocked(false)}
              className="px-4 py-2 rounded-lg bg-brand-600 text-white"
            >
              OK
            </button>
          </div>
        </div>
      )}

      <form onSubmit={handleSubmit} className="bg-white rounded-2xl shadow p-8 max-w-lg w-full space-y-4">
        <h2 className="text-xl font-semibold text-brand-700">Create your Client account</h2>
        {error && <p className="text-red-600 text-sm">{error}</p>}

        <Input label="Full Name" value={form.fullName} onChange={(v) => setForm({ ...form, fullName: v })} required />
        <Input label="Email" type="email" value={form.email} onChange={(v) => setForm({ ...form, email: v })} required />
        <Input label="Password" type="password" value={form.password} onChange={(v) => setForm({ ...form, password: v })} required />
        <Input label="Age" type="number" value={form.age} onChange={handleAgeChange} required />
        <Input label="Contact Number" value={form.contactNumber} onChange={(v) => setForm({ ...form, contactNumber: v })} />
        <Input
          label="Emergency Contact Number"
          value={form.emergencyContactNumber}
          onChange={(v) => setForm({ ...form, emergencyContactNumber: v })}
          required
        />

        <Toggle
          label="Are you currently consulting a psychologist/doctor?"
          checked={form.isConsultingElsewhere}
          onChange={() => setForm({ ...form, isConsultingElsewhere: !form.isConsultingElsewhere })}
        />
        <Toggle
          label="Do you need a personalized therapist?"
          checked={form.wantsPersonalizedTherapist}
          onChange={() => setForm({ ...form, wantsPersonalizedTherapist: !form.wantsPersonalizedTherapist })}
        />

        <Input
          label="AI Generated Journal Password"
          type="password"
          value={form.journalPassword}
          onChange={(v) => setForm({ ...form, journalPassword: v })}
          required
        />

        <fieldset className="border border-gray-200 rounded-lg p-4 space-y-2">
          <legend className="text-sm font-medium text-gray-600 px-1">Consent</legend>
          <Toggle label="Permission to access location" checked={form.consents.locationAccess} onChange={() => updateConsent('locationAccess')} />
          <Toggle
            label="Permission to share AI report with psychologists"
            checked={form.consents.shareReportWithPsychologist}
            onChange={() => updateConsent('shareReportWithPsychologist')}
          />
          <Toggle
            label="Permission to use anonymized data for research"
            checked={form.consents.anonymizedResearchUse}
            onChange={() => updateConsent('anonymizedResearchUse')}
          />
          <Toggle
            label="Permission to notify emergency contact in acute crises"
            checked={form.consents.notifyEmergencyContactInCrisis}
            onChange={() => updateConsent('notifyEmergencyContactInCrisis')}
          />
        </fieldset>

        <button type="submit" className="w-full py-3 rounded-lg bg-brand-600 text-white font-medium hover:bg-brand-700">
          Create Account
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

function Toggle({ label, checked, onChange }) {
  return (
    <label className="flex items-center gap-3 text-sm text-gray-700">
      <input type="checkbox" checked={checked} onChange={onChange} className="w-4 h-4 accent-brand-600" />
      {label}
    </label>
  );
}
