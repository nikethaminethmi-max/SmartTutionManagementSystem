import { useState, useRef, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Menu, Search, Bell, LogOut, User, GraduationCap } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import RoleBadge from '../ui/RoleBadge';

const mockNotifications = [
  {
    id: 1,
    message: "Kasun Silva's risk status changed to Warning",
    time: '2 hours ago',
    dotColor: 'bg-amber-500',
    read: false,
  },
  {
    id: 2,
    message: 'New quiz submitted for Grade 10-A Mathematics',
    time: '5 hours ago',
    dotColor: 'bg-blue-500',
    read: false,
  },
  {
    id: 3,
    message: 'Attendance report ready for October 2026',
    time: '1 day ago',
    dotColor: 'bg-green-500',
    read: true,
  },
  {
    id: 4,
    message: 'Parent account linked to Amaya Bandara',
    time: '2 days ago',
    dotColor: 'bg-purple-500',
    read: true,
  },
];

function TopBar({ title, onToggleSidebar }) {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [notifOpen, setNotifOpen] = useState(false);
  const [userMenuOpen, setUserMenuOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');

  const notifRef = useRef(null);
  const userRef = useRef(null);

  const unreadCount = mockNotifications.filter((n) => !n.read).length;

  const initials = user?.name
    ? user.name
        .split(' ')
        .map((w) => w[0])
        .join('')
        .toUpperCase()
        .slice(0, 2)
    : 'U';

  const roleName = user?.role
    ? user.role.charAt(0).toUpperCase() + user.role.slice(1)
    : 'User';

  useEffect(() => {
    function handleClickOutside(e) {
      if (notifRef.current && !notifRef.current.contains(e.target)) {
        setNotifOpen(false);
      }
      if (userRef.current && !userRef.current.contains(e.target)) {
        setUserMenuOpen(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleLogout = () => {
    setUserMenuOpen(false);
    logout();
    navigate('/login');
  };

  return (
    <header className="sticky top-0 z-20 h-16 bg-white border-b border-[#E2E8F0] shadow-xs flex items-center justify-between px-4 lg:px-6">
      {/* Left side: Mobile logo + RoleBadge, or desktop wider search */}
      <div className="flex items-center gap-3">
        <button
          onClick={onToggleSidebar}
          className="lg:hidden p-2 rounded-md hover:bg-gray-100 transition-colors focus:outline-none focus:ring-2 focus:ring-[#2E5A88]"
          aria-label="Toggle sidebar"
        >
          <Menu size={22} className="text-[#0F172A]" />
        </button>

        {/* Mobile top bar shows logo + RoleBadge */}
        <div className="flex items-center gap-2 lg:hidden">
          <GraduationCap size={24} className="text-[#4F7CBC]" />
          <span className="text-lg font-bold tracking-tight text-[#0C263B]">ClassCore</span>
          <RoleBadge role={user?.role} />
        </div>

        {/* Desktop: Title is removed (already shown in breadcrumbs & page heading); wider search bar placed here */}
        <div className="relative hidden lg:block w-80 xl:w-96">
          <Search size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400" />
          <input
            type="text"
            placeholder="Search students, classes, records..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-10 pr-4 py-2 text-[13px] rounded-lg bg-gray-50 border border-[#E2E8F0] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#4F7CBC] focus:border-transparent transition-all"
            aria-label="Search system"
          />
        </div>
      </div>

      {/* Right side: Search button on mobile, notification bell and avatar */}
      <div className="flex items-center gap-3">
        {/* Tablet search input */}
        <div className="relative hidden md:block lg:hidden">
          <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
          <input
            type="text"
            placeholder="Search..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-48 pl-9 pr-3 py-1.5 text-[13px] rounded-lg bg-gray-50 border border-gray-200 focus:outline-none focus:ring-2 focus:ring-[#2E5A88]"
            aria-label="Search"
          />
        </div>

        {/* Notifications */}
        <div className="relative" ref={notifRef}>
          <button
            onClick={() => {
              setNotifOpen((prev) => !prev);
              setUserMenuOpen(false);
            }}
            className="relative p-2 rounded-full hover:bg-gray-100 transition-colors focus:outline-none focus:ring-2 focus:ring-primary"
            aria-label={`Notifications, ${unreadCount} unread`}
            aria-expanded={notifOpen}
          >
            <Bell size={20} className="text-text-muted" />
            {unreadCount > 0 && (
              <span className="absolute top-1.5 right-1.5 w-2.5 h-2.5 bg-red-500 rounded-full border-2 border-white" />
            )}
          </button>

          {notifOpen && (
            <div className="absolute right-0 mt-2 w-80 bg-white rounded-card shadow-lg border border-gray-200 overflow-hidden" role="menu">
              <div className="flex items-center justify-between px-4 py-3 border-b border-gray-100">
                <h3 className="text-sm font-semibold text-text-primary">Notifications</h3>
                <button className="text-xs text-primary hover:text-primary-dark font-medium focus:outline-none">
                  Mark all read
                </button>
              </div>
              <ul className="max-h-72 overflow-y-auto">
                {mockNotifications.map((notif) => (
                  <li
                    key={notif.id}
                    className={`flex items-start gap-3 px-4 py-3 hover:bg-gray-50 transition-colors cursor-pointer ${
                      !notif.read ? 'bg-ice/30' : ''
                    }`}
                  >
                    <span className={`mt-1.5 w-2 h-2 rounded-full shrink-0 ${notif.dotColor}`} />
                    <div className="flex-1 min-w-0">
                      <p className="text-sm text-text-primary leading-snug">{notif.message}</p>
                      <p className="text-xs text-text-muted mt-0.5">{notif.time}</p>
                    </div>
                  </li>
                ))}
              </ul>
              <div className="border-t border-gray-100 px-4 py-2.5">
                <button className="text-xs text-primary hover:text-primary-dark font-medium w-full text-center focus:outline-none">
                  View all notifications
                </button>
              </div>
            </div>
          )}
        </div>

        {/* User Menu */}
        <div className="relative" ref={userRef}>
          <button
            onClick={() => {
              setUserMenuOpen((prev) => !prev);
              setNotifOpen(false);
            }}
            className="flex items-center justify-center w-9 h-9 rounded-full bg-primary text-white text-sm font-semibold hover:bg-primary-dark transition-colors focus:outline-none focus:ring-2 focus:ring-primary focus:ring-offset-2"
            aria-label="User menu"
            aria-expanded={userMenuOpen}
          >
            {initials}
          </button>

          {userMenuOpen && (
            <div className="absolute right-0 mt-2 w-56 bg-white rounded-card shadow-lg border border-gray-200 overflow-hidden" role="menu">
              <div className="px-4 py-3 border-b border-gray-100">
                <p className="text-sm font-semibold text-text-primary">{user?.name || 'User'}</p>
                <p className="text-xs text-text-muted mt-0.5">{roleName}</p>
              </div>
              <ul>
                <li>
                  <button
                    onClick={() => {
                      setUserMenuOpen(false);
                      navigate(`/${user?.role || 'admin'}/profile`);
                    }}
                    className="flex items-center gap-3 w-full px-4 py-2.5 text-sm text-text-primary hover:bg-gray-50 transition-colors focus:outline-none"
                    role="menuitem"
                  >
                    <User size={16} className="text-text-muted" />
                    Profile
                  </button>
                </li>
                <li>
                  <button
                    onClick={handleLogout}
                    className="flex items-center gap-3 w-full px-4 py-2.5 text-sm text-red-600 hover:bg-red-50 transition-colors focus:outline-none"
                    role="menuitem"
                  >
                    <LogOut size={16} />
                    Logout
                  </button>
                </li>
              </ul>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}

export default TopBar;
