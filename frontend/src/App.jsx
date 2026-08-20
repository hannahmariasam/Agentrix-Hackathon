import React from 'react';
import { Routes, Route } from 'react-router-dom';

import LandingPage from './pages/LandingPage.jsx';
import ImmediateHelp from './pages/ImmediateHelp.jsx';
import RoleSelector from './pages/auth/RoleSelector.jsx';
import SignIn from './pages/auth/SignIn.jsx';
import ClientRegister from './pages/auth/ClientRegister.jsx';
import ProviderRegister from './pages/auth/ProviderRegister.jsx';

import DashboardLayout from './components/DashboardLayout.jsx';
import ProtectedRoute from './components/ProtectedRoute.jsx';

import ClientChat from './pages/client/ClientChat.jsx';
import ClientProfile from './pages/client/Profile.jsx';
import Journal from './pages/client/Journal.jsx';
import Report from './pages/client/Report.jsx';
import Consultation from './pages/client/Consultation.jsx';
import ClientFeedback from './pages/client/Feedback.jsx';
import ClientSettings from './pages/client/Settings.jsx';
import ClientInbox from './pages/client/Inbox.jsx';

import PsychologistDashboard from './pages/psychologist/PsychologistDashboard.jsx';
import PsychProfile from './pages/psychologist/Profile.jsx';
import Availability from './pages/psychologist/Availability.jsx';
import Rating from './pages/psychologist/Rating.jsx';

import AdminDashboard from './pages/admin/AdminDashboard.jsx';
import Feedbacks from './pages/admin/Feedbacks.jsx';
import GetReports from './pages/admin/GetReports.jsx';
import OnboardingApprovals from './pages/admin/OnboardingApprovals.jsx';

export default function App() {
  return (
    <Routes>
      {/* Public */}
      <Route path="/" element={<LandingPage />} />
      <Route path="/immediate-help" element={<ImmediateHelp />} />
      <Route path="/signin" element={<RoleSelector />} />
      <Route path="/signin/:role" element={<SignIn />} />
      <Route path="/register/client" element={<ClientRegister />} />
      <Route path="/register/:role" element={<ProviderRegister />} />

      {/* Client module */}
      <Route
        path="/client"
        element={
          <ProtectedRoute allowedRoles={['CLIENT']}>
            <DashboardLayout />
          </ProtectedRoute>
        }
      >
        <Route index element={<ClientChat />} />
        <Route path="profile" element={<ClientProfile />} />
        <Route path="journal" element={<Journal />} />
        <Route path="report" element={<Report />} />
        <Route path="consultation" element={<Consultation />} />
        <Route path="feedback" element={<ClientFeedback />} />
        <Route path="settings" element={<ClientSettings />} />
        <Route path="inbox" element={<ClientInbox />} />
      </Route>

      {/* Psychologist module */}
      <Route
        path="/psychologist"
        element={
          <ProtectedRoute allowedRoles={['PSYCHOLOGIST']}>
            <DashboardLayout />
          </ProtectedRoute>
        }
      >
        <Route index element={<PsychologistDashboard />} />
        <Route path="profile" element={<PsychProfile />} />
        <Route path="availability" element={<Availability />} />
        <Route path="rating" element={<Rating />} />
        <Route path="inbox" element={<ClientInbox />} />
        <Route path="feedback" element={<ClientFeedback />} />
        <Route path="settings" element={<ClientSettings />} />
      </Route>

      {/* Admin module */}
      <Route
        path="/admin"
        element={
          <ProtectedRoute allowedRoles={['ADMIN']}>
            <DashboardLayout />
          </ProtectedRoute>
        }
      >
        <Route index element={<AdminDashboard />} />
        <Route path="feedbacks" element={<Feedbacks />} />
        <Route path="reports" element={<GetReports />} />
        <Route path="onboarding" element={<OnboardingApprovals />} />
      </Route>
    </Routes>
  );
}
