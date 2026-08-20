import React from 'react';
import { useNavigate } from 'react-router-dom';
import { HeartHandshake } from 'lucide-react';

export default function LandingPage() {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-brand-50 px-6 text-center">
      <HeartHandshake size={48} className="text-brand-600 mb-6" />
      <h1 className="text-3xl md:text-4xl font-semibold text-brand-700 max-w-2xl leading-snug">
        You don't have to have the right words. We are here with you. Take one step at a time —
        we'll figure out the rest together.
      </h1>

      <button
        onClick={() => navigate('/immediate-help')}
        className="mt-10 px-8 py-4 rounded-full bg-brand-600 text-white text-lg font-medium shadow-lg hover:bg-brand-700 transition-colors"
      >
        Immediate Help
      </button>

      <div className="mt-6">
        <button
          onClick={() => navigate('/signin')}
          className="text-brand-600 underline underline-offset-4 hover:text-brand-700"
        >
          Sign In / Log In
        </button>
      </div>
    </div>
  );
}
