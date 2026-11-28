import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Mail, ArrowLeft, CheckCircle2, Loader2 } from 'lucide-react';
import { authService } from '../../services/api';

const ClassCoreLogo = () => (
  <div className="flex items-center justify-center gap-2.5">
    <svg
      width="36"
      height="36"
      viewBox="0 0 40 40"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
    >
      <rect x="4" y="12" width="32" height="22" rx="3" fill="#2E5A88" />
      <rect x="7" y="15" width="12" height="16" rx="1.5" fill="#CADCF7" />
      <rect x="21" y="15" width="12" height="16" rx="1.5" fill="#CADCF7" />
      <path d="M20 15v16" stroke="#2E5A88" strokeWidth="1.5" />
      <path
        d="M8 12L20 4l12 8"
        stroke="#0C263B"
        strokeWidth="2.5"
        strokeLinecap="round"
        strokeLinejoin="round"
        fill="none"
      />
      <circle cx="20" cy="4" r="2" fill="#4F7CBC" />
    </svg>
    <span className="text-2xl font-bold text-[#0C263B]">ClassCore</span>
  </div>
);

const ForgotPassword = () => {
  const [email, setEmail] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState('');

  const validateEmail = (val) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(val);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validateEmail(email)) {
      setError('Please enter a valid email address');
      return;
    }
    setError('');
    setIsSubmitting(true);

    try {
      await authService.forgotPassword(email);
      setSubmitted(true);
    } catch {
      setError('Unable to process your request. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div
      className="flex min-h-screen items-center justify-center p-4 font-['Inter',sans-serif]"
      style={{
        background: 'radial-gradient(circle at 50% 20%, #F5F9FF 0%, #EEF4FC 60%, #E2EDFA 100%)',
      }}
    >
      <div
        className="w-full max-w-md rounded-2xl bg-white p-8 shadow-xl sm:p-10 border border-[#CBD5E1]"
        style={{
          boxShadow: '0 20px 60px rgba(12, 38, 59, 0.12)',
        }}
      >
        <div className="flex flex-col items-center text-center">
          <ClassCoreLogo />
        </div>

        {!submitted ? (
          <>
            <div className="mt-6 text-center">
              <h1 className="text-2xl font-bold text-[#0C263B]">Reset Password</h1>
              <p className="mt-2 text-sm text-[#475569]">
                Enter your email address and we'll send you a password reset link.
              </p>
            </div>

            <form onSubmit={handleSubmit} className="mt-6 space-y-4" noValidate>
              <div>
                <label htmlFor="reset-email" className="block text-sm font-medium text-[#334155] mb-1">
                  Email Address
                </label>
                <div className="relative">
                  <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3">
                    <Mail className="h-4 w-4 text-[#94A3B8]" aria-hidden="true" />
                  </div>
                  <input
                    id="reset-email"
                    type="email"
                    value={email}
                    onChange={(e) => {
                      setEmail(e.target.value);
                      if (error) setError('');
                    }}
                    placeholder="name@example.com"
                    className={`block w-full rounded-lg border bg-white py-2.5 pl-10 pr-3 text-sm text-[#0F172A] placeholder-[#94A3B8] outline-none transition focus:border-[#4F7CBC] focus:ring-3 focus:ring-[#4F7CBC]/30 ${error ? 'border-red-400' : 'border-[#CBD5E1]'
                      }`}
                    aria-invalid={!!error}
                    aria-describedby={error ? 'email-error' : undefined}
                  />
                </div>
                {error && (
                  <p id="email-error" className="mt-1 text-xs font-semibold text-red-600">
                    {error}
                  </p>
                )}
              </div>

              <button
                type="submit"
                disabled={isSubmitting}
                className="flex w-full h-[44px] items-center justify-center gap-2 rounded-lg bg-[#2E5A88] text-white font-bold text-sm transition-colors hover:bg-[#234A73] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#2E5A88] focus-visible:ring-offset-2 disabled:opacity-70 disabled:cursor-not-allowed shadow-xs"
              >
                {isSubmitting ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin text-white" aria-hidden="true" />
                    <span>Sending link…</span>
                  </>
                ) : (
                  'Send Reset Link'
                )}
              </button>
            </form>
          </>
        ) : (
          <div className="mt-6 text-center">
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-green-100">
              <CheckCircle2 className="h-6 w-6 text-[#2D5A1E]" aria-hidden="true" />
            </div>
            <h2 className="mt-4 text-xl font-bold text-[#0C263B]">Check your email</h2>
            <p className="mt-2 text-sm text-[#475569]">
              If an account exists for <span className="font-semibold text-[#0F172A]">{email}</span>, you will receive password reset instructions.
            </p>
            <p className="mt-4 text-xs text-[#64748B]">
              Didn't receive an email? Check your spam folder or try again.
            </p>
            <button
              type="button"
              onClick={() => {
                setSubmitted(false);
                setEmail('');
              }}
              className="mt-4 text-sm font-semibold text-[#2E5A88] hover:underline"
            >
              Try another email
            </button>
          </div>
        )}

        <div className="mt-6 text-center">
          <Link
            to="/login"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#2E5A88] hover:text-[#234A73] transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-[#2E5A88] rounded"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            Back to login
          </Link>
        </div>
      </div>
    </div>
  );
};

export default ForgotPassword;
