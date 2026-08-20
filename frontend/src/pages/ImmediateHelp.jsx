import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, Send } from 'lucide-react';
import axiosClient from '../api/axiosClient.js';

const CATEGORIES = ['Panic', 'Suicidal Thoughts', 'Self Harm Urge', 'Psychosis', 'Sudden Shock', 'Rage'];

export default function ImmediateHelp() {
  const navigate = useNavigate();
  const [category, setCategory] = useState(null);
  const [input, setInput] = useState('');
  const [messages, setMessages] = useState([]);
  const [loading, setLoading] = useState(false);
  const [escalation, setEscalation] = useState(false);

  const handleBack = () => {
    if (messages.length > 0 || category) {
      setMessages([]);
      setCategory(null);
      setEscalation(false);
    } else {
      navigate('/');
    }
  };

  const sendMessage = async (text, pickedCategory = category) => {
    if (!text.trim()) return;
    const nextHistory = [...messages, { sender: 'USER', content: text }];
    setMessages(nextHistory);
    setInput('');
    setLoading(true);
    try {
      const { data } = await axiosClient.post('/immediate-help/message', {
        category: pickedCategory,
        message: text,
        history: messages,
      });
      setMessages([...nextHistory, { sender: 'AI', content: data.reply }]);
      setEscalation(data.escalate);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-brand-50 flex flex-col">
      <div className="p-4">
        <button onClick={handleBack} className="flex items-center gap-2 text-brand-700 hover:underline">
          <ArrowLeft size={18} /> Back
        </button>
      </div>

      <div className="flex-1 flex flex-col items-center px-4 pb-6 max-w-2xl mx-auto w-full">
        {!category && messages.length === 0 && (
          <>
            <h2 className="text-2xl font-semibold text-brand-700 mb-6 text-center">
              What's happening right now?
            </h2>
            <div className="flex flex-wrap gap-3 justify-center mb-6">
              {CATEGORIES.map((c) => (
                <button
                  key={c}
                  onClick={() => {
                    setCategory(c);
                    sendMessage(`I'm dealing with: ${c}`, c);
                  }}
                  className="px-4 py-2 rounded-full border border-brand-300 bg-white text-brand-700 hover:bg-brand-100"
                >
                  {c}
                </button>
              ))}
            </div>
            <p className="text-gray-500 text-sm mb-2">or just tell us what's going on below</p>
          </>
        )}

        <div className="flex-1 w-full overflow-y-auto space-y-3 my-4">
          {messages.map((m, i) => (
            <div key={i} className={`flex ${m.sender === 'USER' ? 'justify-end' : 'justify-start'}`}>
              <div
                className={`px-4 py-2 rounded-2xl max-w-sm ${
                  m.sender === 'USER' ? 'bg-brand-600 text-white' : 'bg-white text-gray-800 shadow'
                }`}
              >
                {m.content}
              </div>
            </div>
          ))}
          {loading && <div className="text-gray-400 text-sm">Thinking with you…</div>}
        </div>

        {escalation && (
          <div className="w-full bg-red-50 border border-red-200 text-red-700 text-sm rounded-lg p-3 mb-3">
            This sounds serious. Please consider reaching out to a crisis line or emergency services
            right now, in addition to talking here.
          </div>
        )}

        <form
          onSubmit={(e) => {
            e.preventDefault();
            sendMessage(input);
          }}
          className="w-full flex items-center gap-2"
        >
          <input
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Type here…"
            className="flex-1 rounded-full border border-gray-300 px-4 py-3 focus:outline-none focus:ring-2 focus:ring-brand-400"
          />
          <button type="submit" className="p-3 rounded-full bg-brand-600 text-white hover:bg-brand-700">
            <Send size={18} />
          </button>
        </form>
      </div>
    </div>
  );
}
