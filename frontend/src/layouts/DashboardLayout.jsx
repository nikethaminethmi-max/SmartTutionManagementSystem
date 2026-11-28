import { useState } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import Sidebar from '../components/layout/Sidebar';
import TopBar from '../components/layout/TopBar';
import Breadcrumbs from '../components/layout/Breadcrumbs';
import BottomNav from '../components/layout/BottomNav';
import SessionExpired from '../pages/shared/SessionExpired';
import ErrorBoundary from '../components/common/ErrorBoundary';
import { useAuth } from '../context/AuthContext';

const pageTitleMap = {
  dashboard: 'Dashboard',
  profile: 'Profile & Settings',
  teachers: 'Manage Teachers',
  students: 'Manage Students',
  'grades-classes': 'Grades, Subjects & Classes',
  'parent-links': 'Parent Student Links',
  schedules: 'Class Schedules',
  schedule: 'My Schedule',
  'risk-rules': 'Risk Rules Configuration',
  'alert-log': 'System Alert Log',
  attendance: 'Class Attendance',
  marks: 'Marks & Assessment',
  quizzes: 'Quizzes & Question Bank',
  materials: 'Study Materials Repository',
  attention: 'Students Needing Attention',
  'attendance-marks': 'My Attendance & Marks',
  'submit-marks': 'Submit Term Marks',
  alerts: 'Notifications & Alerts',
};

const DashboardLayout = ({ role }) => {
  const { isSessionExpired, closeSessionExpired } = useAuth();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const location = useLocation();

  // Determine current page title
  const segments = location.pathname.split('/').filter(Boolean);
  const currentSegment = segments[segments.length - 1] || 'dashboard';
  const pageTitle = pageTitleMap[currentSegment] || 'ClassCore';

  return (
    <div className="flex h-screen overflow-hidden bg-gray-50">
      {/* Sidebar (Desktop fixed, mobile drawer) */}
      <Sidebar
        role={role}
        isOpen={sidebarOpen}
        onClose={() => setSidebarOpen(false)}
      />

      {/* Main Wrapper */}
      <div className="flex flex-1 flex-col overflow-hidden lg:pl-[240px]">
        {/* TopBar */}
        <TopBar
          title={pageTitle}
          onToggleSidebar={() => setSidebarOpen((prev) => !prev)}
        />

        {/* Page Content: with bottom padding for mobile navigation */}
        <main className="flex-1 overflow-y-auto bg-[#EEF4FC] p-4 sm:p-6 pb-20 lg:pb-6">
          <div className="mx-auto max-w-[1200px]">
            <Breadcrumbs />
            <ErrorBoundary>
              {location.pathname === `/${role}/dashboard` ? (
                <Outlet />
              ) : (
                <section className="rounded-xl border border-amber-200 bg-amber-50 p-6 text-amber-950">
                  <h1 className="text-lg font-semibold">This screen is not connected yet</h1>
                  <p className="mt-2 text-sm">
                    The FastAPI backend does not currently provide the data or actions required for this screen.
                    It has been disabled to avoid showing demo or placeholder data.
                  </p>
                </section>
              )}
            </ErrorBoundary>
          </div>
        </main>
      </div>

      {/* Mobile Bottom Navigation (screens < 768px) */}
      <BottomNav role={role} />

      {/* Global Session Expired Modal */}
      <SessionExpired isOpen={isSessionExpired} onClose={closeSessionExpired} />
    </div>
  );
};

export default DashboardLayout;
