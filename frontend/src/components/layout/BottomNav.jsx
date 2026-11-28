import React, { useState } from 'react';
import { useLocation, Link, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard,
  GraduationCap,
  Users,
  Bell,
  MoreHorizontal,
  ClipboardCheck,
  FileText,
  AlertTriangle,
  HelpCircle,
  Upload,
  Calendar,
  Settings,
  LogOut,
  X,
  BookOpen,
  Link2,
  Shield,
  FileUp,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import RoleBadge from '../ui/RoleBadge';

const roleBottomNavConfig = {
  admin: [
    { icon: LayoutDashboard, label: 'Dashboard', path: '/admin/dashboard' },
    { icon: GraduationCap, label: 'Students', path: '/admin/students' },
    { icon: Users, label: 'Teachers', path: '/admin/teachers' },
    { icon: Bell, label: 'Alerts', path: '/admin/alert-log' },
  ],
  teacher: [
    { icon: LayoutDashboard, label: 'Dashboard', path: '/teacher/dashboard' },
    { icon: ClipboardCheck, label: 'Attendance', path: '/teacher/attendance' },
    { icon: FileText, label: 'Marks', path: '/teacher/marks' },
    { icon: AlertTriangle, label: 'Attention', path: '/teacher/attention' },
  ],
  student: [
    { icon: LayoutDashboard, label: 'Dashboard', path: '/student/dashboard' },
    { icon: HelpCircle, label: 'Quizzes', path: '/student/quizzes' },
    { icon: FileUp, label: 'Marks', path: '/student/submit-marks' },
    { icon: BookOpen, label: 'Materials', path: '/student/materials' },
  ],
  parent: [
    { icon: LayoutDashboard, label: 'Dashboard', path: '/parent/dashboard' },
    { icon: Bell, label: 'Alerts', path: '/parent/alerts' },
    { icon: Calendar, label: 'Schedule', path: '/parent/schedule' },
    { icon: Settings, label: 'Profile', path: '/parent/profile' },
  ],
};

const moreMenuItems = {
  admin: [
    { icon: BookOpen, label: 'Grades & Classes', path: '/admin/grades-classes' },
    { icon: Link2, label: 'Parent Links', path: '/admin/parent-links' },
    { icon: Calendar, label: 'Schedules', path: '/admin/schedules' },
    { icon: Shield, label: 'Risk Rules', path: '/admin/risk-rules' },
    { icon: Settings, label: 'Profile Settings', path: '/admin/profile' },
  ],
  teacher: [
    { icon: HelpCircle, label: 'Quizzes Bank', path: '/teacher/quizzes' },
    { icon: Upload, label: 'Study Materials', path: '/teacher/materials' },
    { icon: Calendar, label: 'My Schedule', path: '/teacher/schedule' },
    { icon: Settings, label: 'Profile Settings', path: '/teacher/profile' },
  ],
  student: [
    { icon: ClipboardCheck, label: 'Attendance & Marks', path: '/student/attendance-marks' },
    { icon: Calendar, label: 'My Schedule', path: '/student/schedule' },
    { icon: Settings, label: 'Profile Settings', path: '/student/profile' },
  ],
  parent: [],
};

function BottomNav({ role }) {
  const location = useLocation();
  const navigate = useNavigate();
  const { logout, user } = useAuth();
  const [sheetOpen, setSheetOpen] = useState(false);

  const mainItems = roleBottomNavConfig[role] || roleBottomNavConfig.admin;
  const overflowItems = moreMenuItems[role] || [];
  const hasMore = overflowItems.length > 0;

  const handleLogout = () => {
    setSheetOpen(false);
    logout();
    navigate('/login');
  };

  const isMoreActive =
    sheetOpen ||
    overflowItems.some((item) => location.pathname === item.path);

  return (
    <>
      {/* Bottom Sheet for 'More' menu */}
      {sheetOpen && (
        <div
          className="fixed inset-0 z-50 bg-black/50 lg:hidden flex flex-col justify-end transition-opacity"
          onClick={() => setSheetOpen(false)}
        >
          <div
            className="w-full bg-white rounded-t-2xl max-h-[80vh] overflow-y-auto p-5 shadow-2xl border-t border-[#E2E8F0] space-y-4"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between pb-3 border-b border-[#E2E8F0]">
              <div className="flex items-center gap-2">
                <span className="font-bold text-[#0F172A] text-base">Menu & Tools</span>
                <RoleBadge role={role} />
              </div>
              <button
                type="button"
                onClick={() => setSheetOpen(false)}
                className="p-1 rounded-full hover:bg-gray-100 text-gray-500"
                aria-label="Close menu"
              >
                <X size={20} />
              </button>
            </div>

            <nav className="grid grid-cols-1 gap-1">
              {overflowItems.map((item) => {
                const Icon = item.icon;
                const isActive = location.pathname === item.path;
                return (
                  <Link
                    key={item.path}
                    to={item.path}
                    onClick={() => setSheetOpen(false)}
                    className={`flex items-center gap-3 px-3.5 py-3 rounded-lg text-sm font-semibold transition ${
                      isActive
                        ? 'bg-[#EEF4FC] text-[#2E5A88]'
                        : 'text-[#334155] hover:bg-gray-50'
                    }`}
                  >
                    <Icon size={18} className="text-[#4F7CBC]" />
                    <span>{item.label}</span>
                  </Link>
                );
              })}

              <button
                type="button"
                onClick={handleLogout}
                className="flex items-center gap-3 w-full px-3.5 py-3 rounded-lg text-sm font-semibold text-red-600 hover:bg-red-50 transition text-left mt-2 border-t border-gray-100"
              >
                <LogOut size={18} />
                <span>Log Out</span>
              </button>
            </nav>
          </div>
        </div>
      )}

      {/* Fixed Bottom Bar: 64px, safe area inset, white bg, top border #E2E8F0, soft shadow */}
      <nav
        className="fixed bottom-0 left-0 right-0 z-40 h-[64px] pb-[env(safe-area-inset-bottom)] bg-white border-t border-[#E2E8F0] shadow-[0_-2px_10px_rgba(15,23,42,0.04)] lg:hidden flex items-center justify-around px-2"
        aria-label="Mobile Navigation"
      >
        {mainItems.map((item) => {
          const Icon = item.icon;
          const isActive = location.pathname === item.path;
          return (
            <Link
              key={item.path}
              to={item.path}
              className={`relative flex flex-col items-center justify-center min-w-[56px] h-full min-h-[48px] px-1 transition-colors ${
                isActive ? 'text-[#2E5A88]' : 'text-[#64748B] hover:text-[#0F172A]'
              }`}
              aria-current={isActive ? 'page' : undefined}
            >
              {isActive && (
                <span className="absolute top-0 left-2 right-2 h-[3px] bg-[#2E5A88] rounded-b-full" />
              )}
              <Icon size={20} className="shrink-0" />
              <span className="text-[12px] font-semibold mt-1 truncate max-w-[68px]">
                {item.label}
              </span>
            </Link>
          );
        })}

        {hasMore && (
          <button
            type="button"
            onClick={() => setSheetOpen((prev) => !prev)}
            className={`relative flex flex-col items-center justify-center min-w-[56px] h-full min-h-[48px] px-1 transition-colors ${
              isMoreActive ? 'text-[#2E5A88]' : 'text-[#64748B] hover:text-[#0F172A]'
            }`}
            aria-expanded={sheetOpen}
            aria-label="More menu options"
          >
            {isMoreActive && (
              <span className="absolute top-0 left-2 right-2 h-[3px] bg-[#2E5A88] rounded-b-full" />
            )}
            <MoreHorizontal size={20} className="shrink-0" />
            <span className="text-[12px] font-semibold mt-1">More</span>
          </button>
        )}
      </nav>
    </>
  );
}

export default BottomNav;
