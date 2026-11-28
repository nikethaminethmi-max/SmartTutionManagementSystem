import { useLocation, Link, useNavigate } from 'react-router-dom';
import {
  GraduationCap,
  LayoutDashboard,
  LogOut,
  X,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import RoleBadge from '../ui/RoleBadge';

const navConfig = {
  admin: [{ icon: LayoutDashboard, label: 'Dashboard', path: '/admin/dashboard' }],
  teacher: [{ icon: LayoutDashboard, label: 'Dashboard', path: '/teacher/dashboard' }],
  student: [{ icon: LayoutDashboard, label: 'Dashboard', path: '/student/dashboard' }],
  parent: [{ icon: LayoutDashboard, label: 'Dashboard', path: '/parent/dashboard' }],
};

function Sidebar({ role, isOpen, onClose }) {
  const location = useLocation();
  const navigate = useNavigate();
  const { logout } = useAuth();
  const items = navConfig[role] || [];

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const sidebarContent = (
    <div className="flex flex-col h-full bg-primary-dark text-white w-[240px]">
      {/* Logo */}
      <div className="flex items-center justify-between px-5 py-5">
        <Link to={`/${role}/dashboard`} className="flex items-center gap-2.5" aria-label="ClassCore Home">
          <GraduationCap size={28} className="text-cornflower" />
          <span className="text-xl font-bold tracking-tight">ClassCore</span>
          <RoleBadge role={role} />
        </Link>
        {/* Mobile close button */}
        <button
          onClick={onClose}
          className="lg:hidden p-1 rounded-md hover:bg-white/10 transition-colors focus:outline-none focus:ring-2 focus:ring-cornflower"
          aria-label="Close sidebar"
        >
          <X size={20} />
        </button>
      </div>

      <hr className="border-white/15 mx-4" />

      {/* Navigation */}
      <nav className="flex-1 overflow-y-auto py-4 px-2" aria-label="Main navigation">
        <ul className="space-y-1">
          {items.map((item) => {
            const Icon = item.icon;
            const isActive = location.pathname === item.path;
            return (
              <li key={item.path}>
                <Link
                  to={item.path}
                  onClick={onClose}
                  className={`flex items-center gap-3 px-4 py-2.5 rounded-r-lg transition-all text-sm font-medium ${
                    isActive
                      ? 'bg-white/10 text-white border-l-[3px] border-cornflower'
                      : 'text-gray-300 hover:bg-white/5 hover:text-white border-l-[3px] border-transparent'
                  }`}
                  aria-current={isActive ? 'page' : undefined}
                >
                  <Icon size={20} className="shrink-0" />
                  <span>{item.label}</span>
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>

      {/* Logout */}
      <div className="px-2 pb-5">
        <hr className="border-white/15 mx-2 mb-4" />
        <button
          onClick={handleLogout}
          className="flex items-center gap-3 px-4 py-2.5 rounded-r-lg transition-all text-sm font-medium text-gray-300 hover:bg-white/5 hover:text-white w-full focus:outline-none focus:ring-2 focus:ring-cornflower"
          aria-label="Logout"
        >
          <LogOut size={20} className="shrink-0" />
          <span>Logout</span>
        </button>
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop sidebar */}
      <aside className="hidden lg:block fixed left-0 top-0 h-screen z-30" aria-label="Sidebar navigation">
        {sidebarContent}
      </aside>

      {/* Mobile overlay */}
      {isOpen && (
        <div
          className="fixed inset-0 bg-black/50 z-40 lg:hidden"
          onClick={onClose}
          aria-hidden="true"
        />
      )}

      {/* Mobile sidebar */}
      <aside
        className={`fixed left-0 top-0 h-screen z-50 lg:hidden transition-transform duration-300 ${
          isOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
        aria-label="Mobile sidebar navigation"
      >
        {sidebarContent}
      </aside>
    </>
  );
}

export default Sidebar;
