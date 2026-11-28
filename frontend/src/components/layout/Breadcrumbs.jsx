import { Link, useLocation } from 'react-router-dom';
import { ChevronRight, Home } from 'lucide-react';

const routeNameMap = {
  admin: 'Admin',
  teacher: 'Teacher',
  student: 'Student',
  parent: 'Parent',
  dashboard: 'Dashboard',
  profile: 'Profile & Settings',
  teachers: 'Teachers',
  students: 'Students',
  'grades-classes': 'Grades & Classes',
  'parent-links': 'Parent Links',
  schedules: 'Schedules',
  schedule: 'Schedule',
  'risk-rules': 'Risk Rules',
  'alert-log': 'Alert Log',
  attendance: 'Attendance',
  marks: 'Marks',
  quizzes: 'Quizzes',
  materials: 'Study Materials',
  attention: 'Needs Attention',
  'attendance-marks': 'Attendance & Marks',
  'submit-marks': 'Submit Marks',
  alerts: 'Alerts',
};

function Breadcrumbs({ items }) {
  const location = useLocation();

  let breadcrumbList = items;

  if (!breadcrumbList) {
    const pathnames = location.pathname.split('/').filter(Boolean);
    breadcrumbList = pathnames.map((segment, index) => {
      const url = `/${pathnames.slice(0, index + 1).join('/')}`;
      const label = routeNameMap[segment] || segment.charAt(0).toUpperCase() + segment.slice(1);
      return { label, path: url, isLast: index === pathnames.length - 1 };
    });
  }

  if (breadcrumbList.length <= 1) {
    return null; // Don't show on root dashboard
  }

  return (
    <nav aria-label="Breadcrumb" className="mb-4 flex items-center gap-1.5 text-xs text-[#475569]">
      <Link
        to="/"
        className="flex items-center gap-1 hover:text-[#2E5A88] transition focus:outline-none focus-visible:ring-1 focus-visible:ring-[#4F7CBC] rounded"
        aria-label="Home"
      >
        <Home size={14} />
      </Link>

      {breadcrumbList.map((crumb, idx) => {
        const isLast = idx === breadcrumbList.length - 1;
        return (
          <div key={crumb.path || idx} className="flex items-center gap-1.5">
            <ChevronRight size={12} className="text-[#BAC9C1]" aria-hidden="true" />
            {isLast ? (
              <span className="font-semibold text-[#0F172A]" aria-current="page">
                {crumb.label}
              </span>
            ) : (
              <Link
                to={crumb.path}
                className="hover:text-[#2E5A88] transition focus:outline-none focus-visible:ring-1 focus-visible:ring-[#4F7CBC] rounded"
              >
                {crumb.label}
              </Link>
            )}
          </div>
        );
      })}
    </nav>
  );
}

export default Breadcrumbs;

