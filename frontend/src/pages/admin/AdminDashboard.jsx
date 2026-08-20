import React, { useEffect, useState } from 'react';
import { Search, Trash2 } from 'lucide-react';
import axiosClient from '../../api/axiosClient.js';

const ROLES = [
  { key: '', label: 'All' },
  { key: 'CLIENT', label: 'Clients' },
  { key: 'PSYCHOLOGIST', label: 'Psychologists' },
  { key: 'CLINIC', label: 'Clinics' },
];

export default function AdminDashboard() {
  const [query, setQuery] = useState('');
  const [role, setRole] = useState('');
  const [sort, setSort] = useState('alphabetic');
  const [users, setUsers] = useState([]);
  const [confirmId, setConfirmId] = useState(null);

  const fetchUsers = async () => {
    const { data } = await axiosClient.get('/admin/search', { params: { query, role, sort } });
    setUsers(data);
  };

  useEffect(() => {
    fetchUsers();
  }, [role, sort]);

  const deleteUser = async (id) => {
    await axiosClient.delete(`/admin/users/${id}`);
    setConfirmId(null);
    fetchUsers();
  };

  return (
    <div>
      <h2 className="text-xl font-semibold mb-6">Search Users</h2>

      <form
        onSubmit={(e) => {
          e.preventDefault();
          fetchUsers();
        }}
        className="flex items-center gap-2 mb-4"
      >
        <div className="flex-1 flex items-center bg-white dark:bg-gray-800 rounded-lg px-3 border border-gray-200">
          <Search size={16} className="text-gray-400" />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search by name or email…"
            className="flex-1 px-2 py-2 bg-transparent focus:outline-none text-sm"
          />
        </div>
        <select value={sort} onChange={(e) => setSort(e.target.value)} className="text-sm border border-gray-200 rounded-lg px-2 py-2">
          <option value="alphabetic">Alphabetic</option>
          <option value="newest">Newest to Oldest</option>
          <option value="oldest">Oldest to Newest</option>
          <option value="rating">Rating Rank</option>
        </select>
      </form>

      <div className="flex gap-2 mb-6">
        {ROLES.map((r) => (
          <button
            key={r.key}
            onClick={() => setRole(r.key)}
            className={`px-4 py-2 rounded-full text-sm ${
              role === r.key ? 'bg-brand-600 text-white' : 'bg-white text-gray-600 border border-gray-200'
            }`}
          >
            {r.label}
          </button>
        ))}
      </div>

      <div className="space-y-2">
        {users.map((u) => (
          <div key={u._id} className="bg-white dark:bg-gray-800 rounded-xl shadow p-4 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <span
                className={`text-xs px-2 py-1 rounded-full ${
                  u.role === 'CLIENT'
                    ? 'bg-blue-100 text-blue-700'
                    : u.role === 'PSYCHOLOGIST'
                    ? 'bg-green-100 text-green-700'
                    : 'bg-purple-100 text-purple-700'
                }`}
              >
                {u.role}
              </span>
              <div>
                <p className="font-medium text-gray-800 dark:text-gray-100">{u.fullName}</p>
                <p className="text-sm text-gray-500">{u.email}</p>
              </div>
            </div>

            {confirmId === u._id ? (
              <div className="flex gap-2">
                <button onClick={() => deleteUser(u._id)} className="text-sm text-red-600 font-medium">
                  Confirm delete
                </button>
                <button onClick={() => setConfirmId(null)} className="text-sm text-gray-400">
                  Cancel
                </button>
              </div>
            ) : (
              <button onClick={() => setConfirmId(u._id)} className="text-gray-400 hover:text-red-600">
                <Trash2 size={18} />
              </button>
            )}
          </div>
        ))}
        {users.length === 0 && <p className="text-gray-400">No users found.</p>}
      </div>
    </div>
  );
}
