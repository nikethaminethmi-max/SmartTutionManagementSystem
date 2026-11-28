import { Routes, Route, Navigate } from 'react-router-dom';
import ProtectedRoute from './ProtectedRoute';
import Login from '../pages/auth/Login';
import Register from '../pages/auth/Register';
import ForgotPassword from '../pages/auth/ForgotPassword';
import Forbidden403 from '../pages/shared/Forbidden403';
import NotFound404 from '../pages/shared/NotFound404';
import Profile from '../pages/shared/Profile';
import DashboardLayout from '../layouts/DashboardLayout';

/* ------------------------------------------------------------------ */
/* Lazy-loaded dashboard pages (code-split per role)                   */
/* ------------------------------------------------------------------ */
import { lazy, Suspense } from 'react';
import { Loader2 } from 'lucide-react';

const AdminDashboard = lazy(() => import('../pages/admin/AdminDashboard'));
const Teachers = lazy(() => import('../pages/admin/Teachers'));
const GradesClasses = lazy(() => import('../pages/admin/GradesClasses'));
const Students = lazy(() => import('../pages/admin/Students'));
const ParentLinks = lazy(() => import('../pages/admin/ParentLinks'));
const Schedules = lazy(() => import('../pages/admin/Schedules'));
const RiskRules = lazy(() => import('../pages/admin/RiskRules'));
const AlertLog = lazy(() => import('../pages/admin/AlertLog'));
const StudentDetail = lazy(() => import('../pages/shared/StudentDetail'));
const TeacherDashboard = lazy(() => import('../pages/teacher/TeacherDashboard'));
const TeacherAttendance = lazy(() => import('../pages/teacher/TeacherAttendance'));
const TeacherMarks = lazy(() => import('../pages/teacher/TeacherMarks'));
const TeacherQuizzes = lazy(() => import('../pages/teacher/TeacherQuizzes'));
const TeacherMaterials = lazy(() => import('../pages/teacher/TeacherMaterials'));
const TeacherNeedsAttention = lazy(() => import('../pages/teacher/TeacherNeedsAttention'));
const TeacherSchedule = lazy(() => import('../pages/teacher/TeacherSchedule'));
const StudentDashboard = lazy(() => import('../pages/student/StudentDashboard'));
const StudentAttendanceMarks = lazy(() => import('../pages/student/StudentAttendanceMarks'));
const StudentSubmitMarks = lazy(() => import('../pages/student/StudentSubmitMarks'));
const StudentQuizzes = lazy(() => import('../pages/student/StudentQuizzes'));
const StudentMaterials = lazy(() => import('../pages/student/StudentMaterials'));
const StudentSchedule = lazy(() => import('../pages/student/StudentSchedule'));
const ParentDashboard = lazy(() => import('../pages/parent/ParentDashboard'));
const ParentAlerts = lazy(() => import('../pages/parent/ParentAlerts'));
const ParentSchedule = lazy(() => import('../pages/parent/ParentSchedule'));

const PageLoader = () => (
  <div
    className="flex min-h-[60vh] items-center justify-center"
    role="status"
    aria-label="Loading page"
  >
    <Loader2 className="h-10 w-10 animate-spin text-[#2E5A88]" aria-hidden="true" />
  </div>
);

const SuspenseWrap = ({ children }) => (
  <Suspense fallback={<PageLoader />}>{children}</Suspense>
);

const AppRoutes = () => {
  return (
    <Routes>
      {/* Public routes */}
      <Route path="/" element={<Navigate to="/login" replace />} />
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />
      <Route path="/forgot-password" element={<ForgotPassword />} />
      <Route path="/403" element={<Forbidden403 />} />

      {/* Admin routes */}
      <Route
        path="/admin"
        element={
          <ProtectedRoute allowedRoles={['admin']}>
            <DashboardLayout role="admin" />
          </ProtectedRoute>
        }
      >
        <Route index element={<Navigate to="dashboard" replace />} />
        <Route
          path="dashboard"
          element={
            <SuspenseWrap>
              <AdminDashboard />
            </SuspenseWrap>
          }
        />
        <Route
          path="teachers"
          element={
            <SuspenseWrap>
              <Teachers />
            </SuspenseWrap>
          }
        />
        <Route
          path="grades-classes"
          element={
            <SuspenseWrap>
              <GradesClasses />
            </SuspenseWrap>
          }
        />
        <Route
          path="students"
          element={
            <SuspenseWrap>
              <Students />
            </SuspenseWrap>
          }
        />
        <Route
          path="students/:studentId"
          element={
            <SuspenseWrap>
              <StudentDetail />
            </SuspenseWrap>
          }
        />
        <Route
          path="parent-links"
          element={
            <SuspenseWrap>
              <ParentLinks />
            </SuspenseWrap>
          }
        />
        <Route
          path="schedules"
          element={
            <SuspenseWrap>
              <Schedules />
            </SuspenseWrap>
          }
        />
        <Route
          path="risk-rules"
          element={
            <SuspenseWrap>
              <RiskRules />
            </SuspenseWrap>
          }
        />
        <Route
          path="alert-log"
          element={
            <SuspenseWrap>
              <AlertLog />
            </SuspenseWrap>
          }
        />
        <Route path="profile" element={<Profile />} />
        <Route path="*" element={<NotFound404 />} />
      </Route>

      {/* Teacher routes */}
      <Route
        path="/teacher"
        element={
          <ProtectedRoute allowedRoles={['teacher']}>
            <DashboardLayout role="teacher" />
          </ProtectedRoute>
        }
      >
        <Route index element={<Navigate to="dashboard" replace />} />
        <Route
          path="dashboard"
          element={
            <SuspenseWrap>
              <TeacherDashboard />
            </SuspenseWrap>
          }
        />
        <Route
          path="attendance"
          element={
            <SuspenseWrap>
              <TeacherAttendance />
            </SuspenseWrap>
          }
        />
        <Route
          path="marks"
          element={
            <SuspenseWrap>
              <TeacherMarks />
            </SuspenseWrap>
          }
        />
        <Route
          path="quizzes"
          element={
            <SuspenseWrap>
              <TeacherQuizzes />
            </SuspenseWrap>
          }
        />
        <Route
          path="materials"
          element={
            <SuspenseWrap>
              <TeacherMaterials />
            </SuspenseWrap>
          }
        />
        <Route
          path="attention"
          element={
            <SuspenseWrap>
              <TeacherNeedsAttention />
            </SuspenseWrap>
          }
        />
        <Route
          path="schedule"
          element={
            <SuspenseWrap>
              <TeacherSchedule />
            </SuspenseWrap>
          }
        />
        <Route
          path="students/:studentId"
          element={
            <SuspenseWrap>
              <StudentDetail />
            </SuspenseWrap>
          }
        />
        <Route path="profile" element={<Profile />} />
        <Route path="*" element={<NotFound404 />} />
      </Route>

      {/* Student routes */}
      <Route
        path="/student"
        element={
          <ProtectedRoute allowedRoles={['student']}>
            <DashboardLayout role="student" />
          </ProtectedRoute>
        }
      >
        <Route index element={<Navigate to="dashboard" replace />} />
        <Route
          path="dashboard"
          element={
            <SuspenseWrap>
              <StudentDashboard />
            </SuspenseWrap>
          }
        />
        <Route
          path="attendance-marks"
          element={
            <SuspenseWrap>
              <StudentAttendanceMarks />
            </SuspenseWrap>
          }
        />
        <Route
          path="submit-marks"
          element={
            <SuspenseWrap>
              <StudentSubmitMarks />
            </SuspenseWrap>
          }
        />
        <Route
          path="quizzes"
          element={
            <SuspenseWrap>
              <StudentQuizzes />
            </SuspenseWrap>
          }
        />
        <Route
          path="materials"
          element={
            <SuspenseWrap>
              <StudentMaterials />
            </SuspenseWrap>
          }
        />
        <Route
          path="schedule"
          element={
            <SuspenseWrap>
              <StudentSchedule />
            </SuspenseWrap>
          }
        />
        <Route path="profile" element={<Profile />} />
        <Route path="*" element={<NotFound404 />} />
      </Route>

      {/* Parent routes */}
      <Route
        path="/parent"
        element={
          <ProtectedRoute allowedRoles={['parent']}>
            <DashboardLayout role="parent" />
          </ProtectedRoute>
        }
      >
        <Route index element={<Navigate to="dashboard" replace />} />
        <Route
          path="dashboard"
          element={
            <SuspenseWrap>
              <ParentDashboard />
            </SuspenseWrap>
          }
        />
        <Route
          path="alerts"
          element={
            <SuspenseWrap>
              <ParentAlerts />
            </SuspenseWrap>
          }
        />
        <Route
          path="schedule"
          element={
            <SuspenseWrap>
              <ParentSchedule />
            </SuspenseWrap>
          }
        />
        <Route path="profile" element={<Profile />} />
        <Route path="*" element={<NotFound404 />} />
      </Route>

      {/* Catch-all */}
      <Route path="*" element={<NotFound404 />} />
    </Routes>
  );
};

export default AppRoutes;
