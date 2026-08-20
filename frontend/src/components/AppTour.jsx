import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useAuth } from '../context/AuthContext.jsx';

const steps = [
  { title: 'Welcome to CareCompanion', body: "This is your space. Let's take a quick look around." },
  { title: 'Your Dashboard', body: 'Chat, journal, reports, and consultations all live in the sidebar.' },
  { title: 'Chat Interface', body: 'Open up whenever you\'re ready — nothing is rushed here.' },
  { title: 'Privacy Controls', body: 'You decide what gets shared, and with whom, in Settings.' },
];

export default function AppTour() {
  const { showTour, setShowTour } = useAuth();
  const [step, setStep] = useState(0);

  if (!showTour) return null;

  const isLast = step === steps.length - 1;

  return (
    <AnimatePresence>
      <motion.div
        className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
      >
        <motion.div
          className="bg-white dark:bg-gray-800 rounded-2xl p-8 max-w-md w-full shadow-xl"
          initial={{ scale: 0.9, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
        >
          <h2 className="text-xl font-semibold mb-2">{steps[step].title}</h2>
          <p className="text-gray-600 dark:text-gray-300 mb-6">{steps[step].body}</p>
          <div className="flex items-center justify-between">
            <button
              onClick={() => setShowTour(false)}
              className="text-sm text-gray-400 hover:text-gray-600"
            >
              Skip
            </button>
            <button
              onClick={() => (isLast ? setShowTour(false) : setStep((s) => s + 1))}
              className="px-4 py-2 rounded-lg bg-brand-600 text-white text-sm hover:bg-brand-700"
            >
              {isLast ? 'Get Started' : 'Next'}
            </button>
          </div>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
}
