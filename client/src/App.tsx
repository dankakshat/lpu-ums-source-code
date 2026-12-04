import { useCallback, useEffect, useState } from 'react';
import { BrowserRouter, Navigate, Route, Routes, useLocation } from 'react-router-dom';
import { apiRequest } from './api/client';
import { AuthProvider, useAuth } from './components/AuthContext';
import DashboardLayout from './components/DashboardLayout';
import ForgotPasswordPage from './pages/ForgotPasswordPage';
import GatewayPage from './pages/GatewayPage';
import LoginPage from './pages/LoginPage';
import SubPortalPage from './pages/SubPortalPage';
import AnnouncementsTab from './pages/dashboard/AnnouncementsTab';
import AttendanceTab from './pages/dashboard/AttendanceTab';
import CoursesTab from './pages/dashboard/CoursesTab';
import ExamsTab from './pages/dashboard/ExamsTab';
import FeesTab from './pages/dashboard/FeesTab';
import MarksTab from './pages/dashboard/MarksTab';
import OverviewTab from './pages/dashboard/OverviewTab';
import ProfileTab from './pages/dashboard/ProfileTab';
import RmsTab from './pages/dashboard/RmsTab';
import TimetableTab from './pages/dashboard/TimetableTab';
import type { DashboardSummary } from './types/ums';

function TitleUpdater() {
  const { pathname } = useLocation();
  useEffect(() => {
    if (pathname === '/') {
      document.title = 'LPU UMS Login – Student & Faculty Login Portal | ums.lpu.in';
    } else if (pathname.startsWith('/lpuums') || pathname.startsWith('/login')) {
      document.title = 'UMS | Lovely Professional University | University Management System';
    } else if (pathname.startsWith('/dashboard')) {
      document.title = 'UMS Dashboard | Lovely Professional University';
    } else {
      document.title = 'LPU UMS Portal Replica';
    }
  }, [pathname]);
  return null;
}

function DashboardShellRoutes() {
  const { user, loading } = useAuth();
  const [unreadCount, setUnreadCount] = useState(0);
  const [openRmsCount, setOpenRmsCount] = useState(0);

  const syncBadges = useCallback(() => {
    if (!user) return;
    apiRequest<DashboardSummary>('/api/dashboard/summary')
      .then((res) => {
        setUnreadCount(res.unreadAnnouncements);
        setOpenRmsCount(res.openRmsCount);
      })
      .catch(() => undefined);
  }, [user]);

  useEffect(() => {
    syncBadges();
  }, [syncBadges]);

  const handleSummaryLoad = useCallback((summary: DashboardSummary) => {
    setUnreadCount(summary.unreadAnnouncements);
    setOpenRmsCount(summary.openRmsCount);
  }, []);

  if (loading) {
    return (
      <div style={{ minHeight: '100vh', display: 'grid', placeItems: 'center', fontFamily: 'Poppins, sans-serif' }}>
        Loading UMS session...
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/lpuums" replace />;
  }

  return (
    <DashboardLayout unreadCount={unreadCount} openRmsCount={openRmsCount}>
      <Routes>
        <Route index element={<OverviewTab onSummaryLoad={handleSummaryLoad} />} />
        <Route path="timetable" element={<TimetableTab />} />
        <Route path="attendance" element={<AttendanceTab />} />
        <Route path="marks" element={<MarksTab />} />
        <Route path="courses" element={<CoursesTab />} />
        <Route path="exams" element={<ExamsTab />} />
        <Route path="fees" element={<FeesTab />} />
        <Route path="rms" element={<RmsTab onCountChange={syncBadges} />} />
        <Route path="announcements" element={<AnnouncementsTab onReadChange={syncBadges} />} />
        <Route path="profile" element={<ProfileTab />} />
        <Route path="*" element={<Navigate to="/dashboard" replace />} />
      </Routes>
    </DashboardLayout>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <TitleUpdater />
        <Routes>
          <Route path="/" element={<GatewayPage />} />
          <Route path="/lpuums" element={<LoginPage />} />
          <Route path="/login" element={<LoginPage />} />
          <Route path="/forgot-password" element={<ForgotPasswordPage />} />
          <Route path="/portal/:slug" element={<SubPortalPage />} />
          <Route path="/dashboard/*" element={<DashboardShellRoutes />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </AuthProvider>
    </BrowserRouter>
  );
}
