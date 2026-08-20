import React from 'react';
import { NavLink } from 'react-router-dom';
import {
  User, BookLock, FileText, Stethoscope, MessageSquare, Settings, Inbox,
  ToggleLeft, Star, Search, ShieldCheck, ClipboardList,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext.jsx';

const clientLinks = [
  { to: '/client', label: 'Home', icon: MessageSquare, end: true },
  { to: '/client/profile', label: 'Profile', icon: User },
  { to: '/client/journal', label: 'AI Journal', icon: BookLock },
  { to: '/client/report', label: 'Report', icon: FileText },
  { to: '/client/consultation', label: 'Consultation', icon: Stethoscope },
  { to: '/client/inbox', label: 'Inbox', icon: Inbox },
  { to: '/client/feedback', label: 'Feedback', icon: ClipboardList },
  { to: '/client/settings', label: 'Settings', icon: Settings },
];

const psychLinks = [
  { to: '/psychologist', label: 'Clients', icon: MessageSquare, end: true },
  { to: '/psychologist/profile', label: 'Profile', icon: User },
  { to: '/psychologist/availability', label: 'Availability', icon: ToggleLeft },
  { to: '/psychologist/rating', label: 'Rating', icon: Star },
  { to: '/psychologist/inbox', label: 'Inbox', icon: Inbox },
  { to: '/psychologist/feedback', label: 'Feedback', icon: ClipboardList },
  { to: '/psychologist/settings', label: 'Settings', icon: Settings },
];

const adminLinks = [
  { to: '/admin', label: 'Search', icon: Search, end: true },
  { to: '/admin/feedbacks', label: 'Feedbacks', icon: ClipboardList },
  { to: '/admin/reports', label: 'Get Reports', icon: FileText },
  { to: '/admin/onboarding', label: 'Onboarding Approvals', icon: ShieldCheck },
];

export default function Sidebar() {
  const { user, logout } = useAuth();
  const links = user?.role === 'ADMIN' ? adminLinks : user?.role === 'PSYCHOLOGIST' ? psychLinks : clientLinks;

  return (
    <aside className="w-64 shrink-0 h-full bg-brand-700 text-white flex flex-col">
      <div className="px-6 py-5 text-xl font-semibold tracking-tight border-b border-brand-600">
        CareCompanion
      </div>
      <nav className="flex-1 overflow-y-auto py-4 space-y-1 px-3">
        {links.map(({ to, label, icon: Icon, end }) => (
          <NavLink
            key={to}
            to={to}
            end={end}
            className={({ isActive }) =>
              `flex items-center gap-3 px-3 py-2 rounded-lg text-sm transition-colors ${
                isActive ? 'bg-brand-500 text-white' : 'text-brand-100 hover:bg-brand-600'
              }`
            }
          >
            <Icon size={18} />
            {label}
          </NavLink>
        ))}
      </nav>
      <button
        onClick={logout}
        className="m-3 px-3 py-2 text-sm rounded-lg bg-brand-600 hover:bg-brand-500 transition-colors"
      >
        Log Out
      </button>
    </aside>
  );
}
