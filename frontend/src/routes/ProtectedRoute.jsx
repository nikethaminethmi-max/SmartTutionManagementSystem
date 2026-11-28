import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Loader2 } from 'lucide-react';

/**
 * UI-level role guard only. Real RBAC is enforced on the Python back end (NFR-SEC-02).
 */
const ProtectedRoute = ({ children, allowedRoles = [] }) => {
  const { user, isAuthenticated, loading } = useAuth();
  const location = useLocation();

  if (loading) {
    return (
      <div
        className="flex min-h-screen items-center justify-center bg-[#CADCF7]"
        role="status"
        aria-label="Loading application"
      >
        <div className="flex flex-col items-center gap-4">
          <Loader2
            className="h-12 w-12 animate-spin text-[#2E5A88]"
            aria-hidden="true"
          />
          <p className="text-sm font-medium text-[#475569]">Loading…</p>
        </div>
      </div>
    );
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  if (allowedRoles.length > 0 && !allowedRoles.includes(user.role)) {
    return <Navigate to="/403" replace />;
  }

  return children;
};

export default ProtectedRoute;
