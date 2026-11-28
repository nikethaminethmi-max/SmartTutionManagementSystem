import { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { Eye, EyeOff, Loader2, CheckCircle2, ShieldAlert, BellRing } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

/* ------------------------------------------------------------------ */
/* Inline SVG assets                                                   */
/* ------------------------------------------------------------------ */

const ClassCoreLogo = ({ className = '' }) => (
  <div className={`group flex items-center gap-3 select-none ${className}`}>
    <div className="transition-transform duration-300 ease-out group-hover:scale-105 cursor-pointer">
      <svg
        width="56"
        height="56"
        viewBox="0 0 40 40"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
        className="drop-shadow-sm"
      >
        {/* Book / graduation cap hybrid icon in crisp white and ice blue */}
        <rect x="4" y="12" width="32" height="22" rx="3" fill="#CADCF7" />
        <rect x="7" y="15" width="12" height="16" rx="1.5" fill="#FFFFFF" />
        <rect x="21" y="15" width="12" height="16" rx="1.5" fill="#FFFFFF" />
        <path d="M20 15v16" stroke="#4F7CBC" strokeWidth="1.5" />
        <path
          d="M8 12L20 4l12 8"
          stroke="#FFFFFF"
          strokeWidth="2.5"
          strokeLinecap="round"
          strokeLinejoin="round"
          fill="none"
        />
        <circle cx="20" cy="4" r="2.2" fill="#CADCF7" />
      </svg>
    </div>
    <span className="text-3xl font-extrabold tracking-tight text-white">ClassCore</span>
  </div>
);

const EducationIllustration = () => (
  <div className="relative w-full max-w-[360px] mx-auto">
    {/* Independent twinkling sparkles around composition */}
    <svg
      className="absolute inset-0 w-full h-full pointer-events-none overflow-visible"
      viewBox="0 0 360 270"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
    >
      <g className="anim-sparkle-1" transform="translate(42, 38)">
        <path d="M0 -6 Q0 0 6 0 Q0 0 0 6 Q0 0 -6 0 Q0 0 0 -6Z" fill="#CADCF7" opacity="0.9" />
      </g>
      <g className="anim-sparkle-2" transform="translate(320, 52)">
        <path d="M0 -7 Q0 0 7 0 Q0 0 0 7 Q0 0 -7 0 Q0 0 0 -7Z" fill="#4F7CBC" opacity="0.95" />
      </g>
      <g className="anim-sparkle-3" transform="translate(30, 160)">
        <path d="M0 -5 Q0 0 5 0 Q0 0 0 5 Q0 0 -5 0 Q0 0 0 -5Z" fill="#FFFFFF" opacity="0.85" />
      </g>
      <g className="anim-sparkle-4" transform="translate(330, 180)">
        <path d="M0 -6 Q0 0 6 0 Q0 0 0 6 Q0 0 -6 0 Q0 0 0 -6Z" fill="#CADCF7" opacity="0.9" />
      </g>
    </svg>

    {/* The WHOLE illustration floats as ONE single solid composition */}
    <div className="anim-float-illustration">
      <svg
        width="360"
        height="270"
        viewBox="0 0 360 270"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
        className="mx-auto overflow-visible select-none drop-shadow-md"
      >
        {/* Soft shadow under desk */}
        <ellipse cx="180" cy="246" rx="140" ry="10" fill="#000000" fillOpacity="0.25" />

        {/* Desk top */}
        <rect x="35" y="198" width="290" height="12" rx="6" fill="#BAC9C1" stroke="#CADCF7" strokeWidth="1" />
        {/* Desk legs */}
        <rect x="68" y="210" width="12" height="34" rx="3" fill="#BAC9C1" />
        <rect x="280" y="210" width="12" height="34" rx="3" fill="#BAC9C1" />

        {/* Book Stack resting flat on desk */}
        {/* Bottom book: Cornflower */}
        <rect x="68" y="172" width="102" height="26" rx="4" fill="#4F7CBC" stroke="#2E5A88" strokeWidth="1" />
        <rect x="72" y="175" width="6" height="20" rx="1" fill="#FFFFFF" />
        <line x1="84" y1="185" x2="162" y2="185" stroke="#CADCF7" strokeWidth="1.5" strokeLinecap="round" />

        {/* Middle book: Ice Blue */}
        <rect x="73" y="148" width="94" height="24" rx="4" fill="#CADCF7" stroke="#BAC9C1" strokeWidth="1" />
        <rect x="77" y="151" width="5" height="18" rx="1" fill="#FFFFFF" />
        <line x1="88" y1="160" x2="158" y2="160" stroke="#2E5A88" strokeWidth="1.5" strokeLinecap="round" strokeOpacity="0.8" />

        {/* Top book: White */}
        <rect x="78" y="126" width="86" height="22" rx="4" fill="#FFFFFF" stroke="#CADCF7" strokeWidth="1" />
        <line x1="90" y1="137" x2="154" y2="137" stroke="#4F7CBC" strokeWidth="1.5" strokeLinecap="round" />

        {/* Graduation Cap: Resting securely on top of the book stack */}
        <g transform="translate(71, 74)">
          {/* Skull cap base */}
          <ellipse cx="50" cy="50" rx="22" ry="7" fill="#1E3A5F" />
          <path d="M28 50 C28 62, 72 62, 72 50 Z" fill="#1E3A5F" />

          {/* Diamond mortarboard */}
          <polygon points="50,18 98,34 50,50 2,34" fill="#2E5A88" stroke="#CADCF7" strokeWidth="1.5" />
          {/* Center cap button */}
          <ellipse cx="50" cy="34" rx="4" ry="2.5" fill="#FFFFFF" />

          {/* Tassel: With subtle independent wiggle */}
          <g className="anim-tassel-wiggle">
            <path
              d="M50 34 C64 36, 75 42, 78 54"
              stroke="#CADCF7"
              strokeWidth="2"
              fill="none"
              strokeLinecap="round"
            />
            {/* Tassel band and fringe */}
            <circle cx="78" cy="55" r="3" fill="#FFFFFF" />
            <polygon points="75,57 81,57 83,72 73,72" fill="#FFFFFF" />
          </g>
        </g>

        {/* Pencil Holder & Standing Pencil Beside the Books */}
        <g transform="translate(182, 142)">
          {/* Pencil cup */}
          <rect x="0" y="24" width="28" height="32" rx="4" fill="#12344F" stroke="#CADCF7" strokeWidth="1.5" />
          <line x1="6" y1="36" x2="22" y2="36" stroke="#4F7CBC" strokeWidth="2" strokeLinecap="round" />
          <line x1="6" y1="44" x2="22" y2="44" stroke="#4F7CBC" strokeWidth="2" strokeLinecap="round" />

          {/* Pencil standing inside cup */}
          <g transform="rotate(12 14 30)">
            <rect x="11" y="-14" width="7" height="42" rx="1" fill="#CADCF7" />
            <polygon points="11,-14 18,-14 14.5,-23" fill="#FFFFFF" />
            <rect x="11" y="20" width="7" height="6" fill="#BAC9C1" />
          </g>
          {/* Ruler in cup */}
          <g transform="rotate(-15 10 30)">
            <rect x="5" y="-6" width="6" height="34" rx="1" fill="#FFFFFF" stroke="#BAC9C1" strokeWidth="0.5" />
            <line x1="6" y1="0" x2="9" y2="0" stroke="#2E5A88" strokeWidth="0.8" />
            <line x1="6" y1="6" x2="9" y2="6" stroke="#2E5A88" strokeWidth="0.8" />
            <line x1="6" y1="12" x2="9" y2="12" stroke="#2E5A88" strokeWidth="0.8" />
          </g>
        </g>

        {/* Open Book Resting on Desk on the Right */}
        <g transform="translate(216, 166)">
          {/* Left page */}
          <path
            d="M52 32 C52 14, 30 10, 4 14 L4 32 C28 28, 48 30, 52 32 Z"
            fill="#FFFFFF"
            stroke="#BAC9C1"
            strokeWidth="1"
          />
          {/* Right page */}
          <path
            d="M52 32 C52 14, 74 10, 100 14 L100 32 C76 28, 56 30, 52 32 Z"
            fill="#CADCF7"
            stroke="#BAC9C1"
            strokeWidth="1"
          />
          {/* Center spine */}
          <line x1="52" y1="12" x2="52" y2="32" stroke="#4F7CBC" strokeWidth="1.5" />
          {/* Left page text lines */}
          <line x1="12" y1="18" x2="42" y2="18" stroke="#BAC9C1" strokeWidth="1.5" strokeLinecap="round" />
          <line x1="14" y1="23" x2="40" y2="23" stroke="#BAC9C1" strokeWidth="1.5" strokeLinecap="round" />
          {/* Right page text lines */}
          <line x1="62" y1="18" x2="92" y2="18" stroke="#2E5A88" strokeWidth="1.5" strokeLinecap="round" />
          <line x1="64" y1="23" x2="90" y2="23" stroke="#2E5A88" strokeWidth="1.5" strokeLinecap="round" />
        </g>

        {/* Decorative small particles */}
        <circle cx="48" cy="110" r="3.5" fill="#CADCF7" opacity="0.8" />
        <circle cx="316" cy="112" r="3" fill="#4F7CBC" opacity="0.8" />
      </svg>
    </div>
  </div>
);

/* ------------------------------------------------------------------ */
/* Decorative blob shapes in subtle lighter-navy tints (#2E5A88 ~30%) */
/* ------------------------------------------------------------------ */

const BlobShapes = () => (
  <>
    {/* Subtle lighter-navy blob 1 */}
    <svg
      className="anim-blob-1 pointer-events-none absolute -top-16 -left-16 h-72 w-72"
      viewBox="0 0 200 200"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
    >
      <path
        d="M45.3,-58.2C55.9,-49.4,59.5,-32.1,63.4,-14.9C67.3,2.3,71.5,19.4,65.2,32.1C58.9,44.7,42.1,52.9,25.5,58.6C8.9,64.3,-7.5,67.6,-23.1,63.7C-38.7,59.8,-53.4,48.7,-61.8,34.1C-70.2,19.5,-72.3,1.3,-67.4,-14.1C-62.5,-29.5,-50.6,-42.2,-37.3,-50.5C-24.1,-58.8,-9.5,-62.7,4.6,-68.5C18.7,-74.2,34.7,-67,45.3,-58.2Z"
        transform="translate(100 100)"
        fill="#2E5A88"
        fillOpacity="0.30"
      />
    </svg>

    {/* Subtle lighter-navy blob 2 */}
    <svg
      className="anim-blob-2 pointer-events-none absolute -bottom-14 -right-14 h-56 w-56"
      viewBox="0 0 200 200"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
    >
      <path
        d="M38.5,-51.7C50.3,-42.3,60.6,-31.1,65.1,-17.6C69.5,-4.1,68,11.6,61.1,24.3C54.3,37,42,46.7,28.6,53.1C15.1,59.4,0.3,62.4,-14.6,60C-29.4,57.5,-44.4,49.6,-53.2,37.6C-62,25.6,-64.7,9.5,-62.2,-5.1C-59.7,-19.7,-52,-32.8,-41.3,-42.5C-30.6,-52.2,-16.8,-58.5,-1.6,-56.5C13.5,-54.6,26.7,-61.1,38.5,-51.7Z"
        transform="translate(100 100)"
        fill="#4F7CBC"
        fillOpacity="0.25"
      />
    </svg>

    {/* Subtle highlight blob 3 */}
    <svg
      className="anim-blob-3 pointer-events-none absolute top-1/2 -right-8 h-40 w-40"
      viewBox="0 0 200 200"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
    >
      <path
        d="M44.1,-55.5C56.5,-46.8,65.3,-32.5,69.1,-16.9C72.8,-1.4,71.4,15.4,63.5,27.9C55.6,40.5,41.1,48.8,26.4,54.1C11.7,59.4,-3.2,61.7,-18.7,58.9C-34.1,56.1,-50.2,48.2,-58.8,35.3C-67.5,22.4,-68.7,4.5,-64.7,-11.2C-60.7,-26.9,-51.4,-40.5,-39.4,-49.3C-27.3,-58.1,-12.5,-62.2,2,-64.7C16.5,-67.2,31.7,-64.1,44.1,-55.5Z"
        transform="translate(100 100)"
        fill="#2E5A88"
        fillOpacity="0.22"
      />
    </svg>
  </>
);

/* ------------------------------------------------------------------ */
/* Helpers                                                             */
/* ------------------------------------------------------------------ */

const ROLE_DASHBOARDS = {
  admin: '/admin/dashboard',
  teacher: '/teacher/dashboard',
  student: '/student/dashboard',
  parent: '/parent/dashboard',
};

/* ------------------------------------------------------------------ */
/* Login Component                                                     */
/* ------------------------------------------------------------------ */

const Login = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { login } = useAuth();

  const [formData, setFormData] = useState({ identifier: '', password: '' });
  const [fieldErrors, setFieldErrors] = useState({ identifier: '', password: '' });
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const from = location.state?.from?.pathname;

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    if (fieldErrors[name]) {
      setFieldErrors((prev) => ({ ...prev, [name]: '' }));
    }
    if (error) setError('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    let hasErrors = false;
    const newFieldErrors = { identifier: '', password: '' };

    if (!formData.identifier.trim()) {
      newFieldErrors.identifier = 'Enter your email or Student ID';
      hasErrors = true;
    }
    if (!formData.password) {
      newFieldErrors.password = 'Enter your password';
      hasErrors = true;
    }

    if (hasErrors) {
      setFieldErrors(newFieldErrors);
      return;
    }

    setIsSubmitting(true);
    setError('');

    try {
      const authenticatedUser = await login(
        formData.identifier.trim(),
        formData.password
      );

      const role = authenticatedUser?.role;
      const destination = from || ROLE_DASHBOARDS[role] || '/login';
      navigate(destination, { replace: true });
    } catch (err) {
      setError(err?.message || 'Unable to sign in. Please try again.');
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
        className="flex w-full max-w-[1000px] flex-col overflow-hidden rounded-2xl md:min-h-[640px] md:flex-row border border-[#CBD5E1]"
        style={{
          boxShadow: '0 20px 60px rgba(12, 38, 59, 0.18)',
        }}
        role="main"
      >
        {/* ---- LEFT PANEL (Deep Navy #0C263B subtle gradient to #12344F) ---- */}
        <div
          className="relative flex flex-col justify-center overflow-hidden px-8 py-10 md:w-[55%] md:px-12 md:py-12 select-none"
          style={{
            background: 'linear-gradient(160deg, #0C263B 0%, #12344F 100%)',
          }}
        >
          <BlobShapes />

          <div className="relative z-10 flex flex-col items-center text-center my-auto">
            {/* Logo and Headline */}
            <div className="anim-login-header flex flex-col items-center">
              <ClassCoreLogo />
              <h2 className="mt-4 text-2xl md:text-[28px] font-semibold leading-tight text-white max-w-[380px]">
                Everything your tuition centre needs, in one place
              </h2>
            </div>

            {/* Illustration */}
            <div className="anim-login-illustration-wrap mt-6 hidden md:block w-full">
              <EducationIllustration />
            </div>

            {/* Feature Lines with white text */}
            <div className="mt-6 hidden md:flex flex-col gap-2.5 text-left w-full max-w-[360px] text-white">
              <div className="flex items-center gap-2.5 text-xs font-semibold">
                <div className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-white/15 text-[#CADCF7]">
                  <CheckCircle2 size={13} strokeWidth={2.5} />
                </div>
                <span>Track attendance and marks</span>
              </div>
              <div className="flex items-center gap-2.5 text-xs font-semibold">
                <div className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-white/15 text-[#CADCF7]">
                  <ShieldAlert size={13} strokeWidth={2.5} />
                </div>
                <span>Spot students who need support early</span>
              </div>
              <div className="flex items-center gap-2.5 text-xs font-semibold">
                <div className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-white/15 text-[#CADCF7]">
                  <BellRing size={13} strokeWidth={2.5} />
                </div>
                <span>Keep parents informed automatically</span>
              </div>
            </div>
          </div>
        </div>

        {/* ---- RIGHT PANEL (Solid White) ---- */}
        <div className="flex flex-col justify-center bg-white px-8 py-10 md:w-[45%] md:px-12 md:py-16">
          <h1 className="text-2xl font-bold text-[#0C263B]">Welcome back</h1>
          <p className="mt-1 text-sm text-[#475569]">Sign in to your account</p>

          {error && (
            <div
              className="mt-5 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm font-semibold text-[#8B0000] shadow-xs"
              role="alert"
            >
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="mt-6 space-y-5" noValidate>
            {/* Identifier */}
            <div>
              <label
                htmlFor="identifier"
                className="mb-1.5 block text-sm font-medium text-[#334155]"
              >
                Email or Student ID
              </label>
              <input
                id="identifier"
                name="identifier"
                type="text"
                autoComplete="username"
                value={formData.identifier}
                onChange={handleChange}
                placeholder="you@example.com"
                className={`w-full rounded-lg border bg-white px-4 py-2.5 text-sm text-[#0F172A] placeholder-[#94A3B8] outline-none transition focus:border-[#4F7CBC] focus:ring-3 focus:ring-[#4F7CBC]/30 ${fieldErrors.identifier ? 'border-red-400' : 'border-[#CBD5E1]'
                  }`}
              />
              {fieldErrors.identifier && (
                <p className="mt-1.5 text-xs font-semibold text-red-600">
                  {fieldErrors.identifier}
                </p>
              )}
            </div>

            {/* Password */}
            <div>
              <label
                htmlFor="password"
                className="mb-1.5 block text-sm font-medium text-[#334155]"
              >
                Password
              </label>
              <div className="relative">
                <input
                  id="password"
                  name="password"
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="current-password"
                  value={formData.password}
                  onChange={handleChange}
                  placeholder="••••••••"
                  className={`w-full rounded-lg border bg-white px-4 py-2.5 pr-11 text-sm text-[#0F172A] placeholder-[#94A3B8] outline-none transition focus:border-[#4F7CBC] focus:ring-3 focus:ring-[#4F7CBC]/30 ${fieldErrors.password ? 'border-red-400' : 'border-[#CBD5E1]'
                    }`}
                />
                <div className="group/eye absolute right-3 top-1/2 -translate-y-1/2">
                  <button
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    className="p-1 text-[#475569] hover:text-[#0F172A] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#2E5A88] rounded transition-colors"
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                  >
                    {showPassword ? (
                      <EyeOff className="h-4.5 w-4.5" aria-hidden="true" />
                    ) : (
                      <Eye className="h-4.5 w-4.5" aria-hidden="true" />
                    )}
                  </button>
                  {/* Tooltip */}
                  <span className="pointer-events-none absolute bottom-full left-1/2 -translate-x-1/2 mb-1.5 hidden group-hover/eye:block whitespace-nowrap rounded bg-[#0F172A] px-2 py-1 text-[13px] font-medium text-white shadow-md z-30">
                    {showPassword ? 'Hide password' : 'Show password'}
                  </span>
                </div>
              </div>
              {fieldErrors.password && (
                <p className="mt-1.5 text-xs font-semibold text-red-600">
                  {fieldErrors.password}
                </p>
              )}

              <div className="mt-1.5 text-right">
                <Link
                  to="/forgot-password"
                  className="text-sm font-medium text-[#2E5A88] underline underline-offset-2 hover:text-[#234A73] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#2E5A88] rounded"
                >
                  Forgot password?
                </Link>
              </div>
            </div>

            {/* Submit */}
            <button
              type="submit"
              disabled={isSubmitting}
              className="flex w-full h-[44px] items-center justify-center gap-2 rounded-lg bg-[#2E5A88] text-white font-bold text-sm transition-colors hover:bg-[#234A73] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#2E5A88] focus-visible:ring-offset-2 disabled:opacity-80 disabled:cursor-not-allowed shadow-xs"
            >
              {isSubmitting ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin text-white" aria-hidden="true" />
                  <span>Signing in…</span>
                </>
              ) : (
                'Sign In'
              )}
            </button>
          </form>

          <p className="mt-6 text-center text-sm text-[#475569]">
            Don&apos;t have an account?{' '}
            <Link
              to="/register"
              className="text-[#2E5A88] font-semibold underline underline-offset-2 hover:text-[#234A73] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#2E5A88] rounded"
            >
              Register
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
};

export default Login;
