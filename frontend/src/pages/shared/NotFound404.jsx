import { useNavigate } from 'react-router-dom';
import { FileQuestion, Home } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

const NotFound404 = () => {
  const { user, isAuthenticated } = useAuth();
  const navigate = useNavigate();

  const handleGoHome = () => {
    if (!isAuthenticated || !user?.role) {
      navigate('/login');
    } else {
      navigate(`/${user.role}/dashboard`);
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-[#CADCF7] px-4 py-8">
      <div className="w-full max-w-md rounded-card-lg bg-white p-8 text-center shadow-xl border border-[#BAC9C1]/50">
        <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-[#CADCF7]/60">
          <FileQuestion className="h-10 w-10 text-[#2E5A88]" aria-hidden="true" />
        </div>
        <h1 className="mt-4 text-2xl font-bold text-[#0F172A]">404 - Page Not Found</h1>
        <p className="mt-2 text-sm text-[#475569] leading-relaxed">
          The page you are looking for does not exist or may have been moved.
        </p>

        <div className="mt-6">
          <button
            onClick={handleGoHome}
            className="flex w-full items-center justify-center gap-2 rounded-lg bg-[#2E5A88] py-2.5 text-sm font-medium text-white transition hover:bg-[#254b73] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#4F7CBC]"
          >
            <Home className="h-4 w-4" />
            {isAuthenticated ? 'Back to Dashboard' : 'Back to Login'}
          </button>
        </div>
      </div>
    </div>
  );
};

export default NotFound404;

