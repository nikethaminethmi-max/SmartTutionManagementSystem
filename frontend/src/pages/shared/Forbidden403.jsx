import { useNavigate } from 'react-router-dom';
import { ShieldAlert, ArrowLeft } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

const Forbidden403 = () => {
  const { user, isAuthenticated } = useAuth();
  const navigate = useNavigate();

  const handleReturn = () => {
    if (!isAuthenticated || !user?.role) {
      navigate('/login');
    } else {
      navigate(`/${user.role}/dashboard`);
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-[#CADCF7] px-4 py-8">
      <div className="w-full max-w-md rounded-card-lg bg-white p-8 text-center shadow-xl border border-[#BAC9C1]/50">
        <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-[#FEE2E2]">
          <ShieldAlert className="h-10 w-10 text-[#B91C1C]" aria-hidden="true" />
        </div>
        <h1 className="mt-4 text-2xl font-bold text-[#0F172A]">403 - Access Denied</h1>
        <p className="mt-2 text-sm text-[#475569] leading-relaxed">
          You do not have permission to view this resource. Your account role ({user?.role || 'Guest'}) does not grant access to this page.
        </p>

        <div className="mt-6 flex flex-col gap-3">
          <button
            onClick={handleReturn}
            className="flex w-full items-center justify-center gap-2 rounded-lg bg-[#2E5A88] py-2.5 text-sm font-medium text-white transition hover:bg-[#254b73] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#4F7CBC]"
          >
            <ArrowLeft className="h-4 w-4" />
            {isAuthenticated ? 'Return to Dashboard' : 'Return to Login'}
          </button>
        </div>
      </div>
    </div>
  );
};

export default Forbidden403;

