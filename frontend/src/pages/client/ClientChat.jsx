import React, { useEffect, useRef, useState } from 'react';
import { Send } from 'lucide-react';
import axiosClient from '../../api/axiosClient.js';

export default function ClientChat() {
  const [sessionId, setSessionId] = useState(null);
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const bottomRef = useRef(null);

  useEffect(() => {
    (async () => {
      const { data } = await axiosClient.post('/chat/session');
      setSessionId(data._id);
      setMessages([{ sender: 'AI', content: "Hi, I'm glad you're here. What's on your mind today?" }]);
    })();
  }, []);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const handleSend = async (e) => {
    e.preventDefault();
    if (!input.trim() || !sessionId) return;
    const text = input;
    setInput('');
    setMessages((m) => [...m, { sender: 'USER', content: text }]);
    setLoading(true);
    try {
      const { data } = await axiosClient.post(`/chat/session/${sessionId}/message`, { content: text });
      setMessages((m) => [...m, { sender: 'AI', content: data.aiMessage.content }]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex flex-col h-full max-w-2xl mx-auto w-full">
      <div className="flex-1 overflow-y-auto space-y-3 py-6">
        {messages.map((m, i) => (
          <div key={i} className={`flex ${m.sender === 'USER' ? 'justify-end' : 'justify-start'}`}>
            <div
              className={`px-4 py-2 rounded-2xl max-w-sm ${
                m.sender === 'USER' ? 'bg-brand-600 text-white' : 'bg-white dark:bg-gray-700 shadow'
              }`}
            >
              {m.content}
            </div>
          </div>
        ))}
        {loading && <div className="text-gray-400 text-sm">Typing…</div>}
        <div ref={bottomRef} />
      </div>

      <form onSubmit={handleSend} className="flex items-center gap-2 py-4">
        <input
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Share what's on your mind…"
          className="flex-1 rounded-full border border-gray-300 px-4 py-3 focus:outline-none focus:ring-2 focus:ring-brand-400"
        />
        <button type="submit" className="p-3 rounded-full bg-brand-600 text-white hover:bg-brand-700">
          <Send size={18} />
        </button>
      </form>
    </div>
  );
}
