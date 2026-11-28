import { Clock, LogIn } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';

const SessionExpired = ({ isOpen, onClose }) => {
  const { logout } = useAuth();
  const navigate = useNavigate();

  if (!isOpen) return null;

  const handleSignIn = () => {
    logout();
    if (onClose) onClose();
    navigate('/login');
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="session-title"
    >
      <div className="w-full max-w-sm rounded-card-lg bg-white p-6 shadow-2xl text-center border border-[#BAC9C1]/50 animate-in fade-in zoom-in-95 duration-200">
        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-[#FEF3C7]">
          <Clock className="h-8 w-8 text-[#B45309]" aria-hidden="true" />
        </div>
        <h2 id="session-title" className="mt-4 text-xl font-bold text-[#0F172A]">
          Session Expired
        </h2>
        <p className="mt-2 text-sm text-[#475569] leading-relaxed">
          Your active session has expired for security reasons. Please sign in again to continue.
        </p>

        <div className="mt-6">
          <button
            onClick={handleSignIn}
            className="flex w-full items-center justify-center gap-2 rounded-lg bg-[#2E5A88] py-2.5 text-sm font-medium text-white transition hover:bg-[#254b73] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#4F7CBC]"
          >
            <LogIn className="h-4 w-4" />
            Sign In Again
          </button>
        </div>
      </div>
    </div>
  );
};

export default SessionExpired;

