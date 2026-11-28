import { useState, useCallback } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Loader2 } from 'lucide-react';
import { useToast } from '../../context/ToastContext';
import { authService } from '../../services/api';

/* ------------------------------------------------------------------ */
/* Logo                                                                */
/* ------------------------------------------------------------------ */

const ClassCoreLogo = () => (
  <div className="flex items-center gap-2.5">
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

/* ------------------------------------------------------------------ */
/* Validation helpers                                                  */
/* ------------------------------------------------------------------ */

const validateEmail = (email) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
const validatePhone = (phone) => /^07[0-9]{1}\s?[0-9]{3}\s?[0-9]{4}$/.test(phone.replace(/\s/g, ''));
const validatePassword = (pw) =>
  pw.length >= 8 && /[a-zA-Z]/.test(pw) && /[0-9]/.test(pw);

const INITIAL_STUDENT = {
  fullName: '',
  email: '',
  phone: '',
  dateOfBirth: '',
  gender: '',
  password: '',
  confirmPassword: '',
};

const INITIAL_PARENT = {
  fullName: '',
  email: '',
  phone: '',
  studentId: '',
  password: '',
  confirmPassword: '',
};

const Register = () => {
  const navigate = useNavigate();
  const { showToast } = useToast();

  const [role, setRole] = useState('student');
  const [formData, setFormData] = useState(INITIAL_STUDENT);
  const [errors, setErrors] = useState({});
  const [touched, setTouched] = useState({});
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleRoleChange = (newRole) => {
    setRole(newRole);
    setFormData(newRole === 'student' ? INITIAL_STUDENT : INITIAL_PARENT);
    setErrors({});
    setTouched({});
  };

  const validateField = useCallback(
    (name, value) => {
      switch (name) {
        case 'fullName':
          if (!value.trim()) return 'Full name is required';
          if (value.trim().length < 3) return 'Name must be at least 3 characters';
          return '';
        case 'email':
          if (!value.trim()) return 'Email is required';
          if (!validateEmail(value)) return 'Enter a valid email address';
          return '';
        case 'phone':
          if (!value.trim()) return 'Phone number is required';
          if (!validatePhone(value)) return 'Format: 07X XXX XXXX (Sri Lankan mobile)';
          return '';
        case 'dateOfBirth':
          if (role === 'student' && !value) return 'Date of birth is required';
          return '';
        case 'gender':
          if (role === 'student' && !value) return 'Please select a gender';
          return '';
        case 'studentId':
          if (role === 'parent' && !value.trim()) return 'Student ID is required';
          return '';
        case 'password':
          if (!value) return 'Password is required';
          if (!validatePassword(value))
            return 'Min 8 chars, at least 1 letter and 1 number';
          return '';
        case 'confirmPassword':
          if (!value) return 'Please confirm your password';
          if (value !== formData.password) return 'Passwords do not match';
          return '';
        default:
          return '';
      }
    },
    [role, formData.password]
  );

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    if (touched[name]) {
      setErrors((prev) => ({ ...prev, [name]: validateField(name, value) }));
    }
  };

  const handleBlur = (e) => {
    const { name, value } = e.target;
    setTouched((prev) => ({ ...prev, [name]: true }));
    setErrors((prev) => ({ ...prev, [name]: validateField(name, value) }));
  };

  const isFormValid = Object.keys(formData).every((key) => {
    if (role === 'parent' && (key === 'dateOfBirth' || key === 'gender')) return true;
    if (role === 'student' && key === 'studentId') return true;
    return formData[key] && !validateField(key, formData[key]);
  });

  const handleSubmit = async (e) => {
    e.preventDefault();

    const newErrors = {};
    Object.keys(formData).forEach((key) => {
      if (role === 'parent' && (key === 'dateOfBirth' || key === 'gender')) return;
      if (role === 'student' && key === 'studentId') return;
      const err = validateField(key, formData[key]);
      if (err) newErrors[key] = err;
    });

    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      setTouched(
        Object.keys(formData).reduce((acc, k) => ({ ...acc, [k]: true }), {})
      );
      return;
    }

    setIsSubmitting(true);
    try {
      await authService.register({ ...formData, role });
      showToast(
        'Registration successful! Please sign in with your credentials.',
        'success'
      );
      navigate('/login');
    } catch (error) {
      showToast(error.message || 'Registration failed.', 'error');
    } finally {
      setIsSubmitting(false);
    }
  };

  const renderField = (name, label, type = 'text', { placeholder = '', hint = '', options = [] } = {}) => {
    const hasError = touched[name] && !!errors[name];

    if (type === 'select') {
      return (
        <div key={name}>
          <label htmlFor={name} className="mb-1.5 block text-sm font-medium text-[#334155]">
            {label}
          </label>
          <select
            id={name}
            name={name}
            value={formData[name]}
            onChange={handleChange}
            onBlur={handleBlur}
            className={`w-full rounded-lg border bg-white px-4 py-2.5 text-sm text-[#0F172A] outline-none transition focus:border-[#4F7CBC] focus:ring-3 focus:ring-[#4F7CBC]/30 ${
              hasError ? 'border-red-400' : 'border-[#CBD5E1]'
            }`}
          >
            <option value="">Select {label}</option>
            {options.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </select>
          {hasError && <p className="mt-1 text-xs font-semibold text-red-600">{errors[name]}</p>}
        </div>
      );
    }

    return (
      <div key={name}>
        <label htmlFor={name} className="mb-1.5 block text-sm font-medium text-[#334155]">
          {label}
        </label>
        <input
          id={name}
          name={name}
          type={type}
          value={formData[name]}
          onChange={handleChange}
          onBlur={handleBlur}
          placeholder={placeholder}
          className={`w-full rounded-lg border bg-white px-4 py-2.5 text-sm text-[#0F172A] placeholder-[#94A3B8] outline-none transition focus:border-[#4F7CBC] focus:ring-3 focus:ring-[#4F7CBC]/30 ${
            hasError ? 'border-red-400' : 'border-[#CBD5E1]'
          }`}
        />
        {hint && !hasError && <p className="mt-1 text-xs text-[#64748B]">{hint}</p>}
        {hasError && <p className="mt-1 text-xs font-semibold text-red-600">{errors[name]}</p>}
      </div>
    );
  };

  return (
    <div
      className="flex min-h-screen items-center justify-center p-4 font-['Inter',sans-serif]"
      style={{
        background: 'radial-gradient(circle at 50% 20%, #F5F9FF 0%, #EEF4FC 60%, #E2EDFA 100%)',
      }}
    >
      <div
        className="w-full max-w-lg rounded-2xl bg-white p-8 shadow-xl sm:p-10 border border-[#CBD5E1]"
        style={{
          boxShadow: '0 20px 60px rgba(12, 38, 59, 0.12)',
        }}
      >
        {/* Header */}
        <div className="mb-6 flex flex-col items-center text-center">
          <ClassCoreLogo />
          <h1 className="mt-4 text-2xl font-bold text-[#0C263B]">Create your account</h1>
          <p className="mt-1 text-sm text-[#475569]">Join ClassCore Tuition Management</p>
        </div>

        {/* Role Selector Tabs */}
        <div className="mb-6 flex rounded-lg bg-[#F1F5F9] p-1 border border-[#E2E8F0]" role="tablist">
          <button
            type="button"
            role="tab"
            aria-selected={role === 'student'}
            onClick={() => handleRoleChange('student')}
            className={`flex-1 rounded-md py-2 text-sm font-semibold transition-all ${
              role === 'student'
                ? 'bg-white text-[#2E5A88] shadow-xs'
                : 'text-[#64748B] hover:text-[#0F172A]'
            }`}
          >
            I am a Student
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={role === 'parent'}
            onClick={() => handleRoleChange('parent')}
            className={`flex-1 rounded-md py-2 text-sm font-semibold transition-all ${
              role === 'parent'
                ? 'bg-white text-[#2E5A88] shadow-xs'
                : 'text-[#64748B] hover:text-[#0F172A]'
            }`}
          >
            I am a Parent
          </button>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="space-y-4" noValidate>
          {renderField('fullName', 'Full Name', 'text', { placeholder: 'Enter your full name' })}
          {renderField('email', 'Email', 'email', { placeholder: 'you@example.com' })}
          {renderField('phone', 'Phone', 'tel', {
            placeholder: '07X XXX XXXX',
            hint: 'Sri Lankan format: 07X XXX XXXX',
          })}

          {role === 'student' && (
            <>
              {renderField('dateOfBirth', 'Date of Birth', 'date')}
              {renderField('gender', 'Gender', 'select', {
                options: [
                  { value: 'male', label: 'Male' },
                  { value: 'female', label: 'Female' },
                  { value: 'other', label: 'Other' },
                ],
              })}
            </>
          )}

          {role === 'parent' &&
            renderField('studentId', "Student ID of Child", 'text', {
              placeholder: 'e.g. STU-10042',
            })}

          {renderField('password', 'Password', 'password', {
            placeholder: '••••••••',
            hint: 'Min 8 characters with at least one letter and one number.',
          })}
          {renderField('confirmPassword', 'Confirm Password', 'password', {
            placeholder: '••••••••',
          })}

          <button
            type="submit"
            disabled={!isFormValid || isSubmitting}
            className="flex w-full h-[44px] items-center justify-center gap-2 rounded-lg bg-[#2E5A88] text-white font-bold text-sm transition-colors hover:bg-[#234A73] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#2E5A88] focus-visible:ring-offset-2 disabled:opacity-70 disabled:cursor-not-allowed shadow-xs"
          >
            {isSubmitting ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin text-white" aria-hidden="true" />
                <span>Creating account…</span>
              </>
            ) : (
              'Create Account'
            )}
          </button>
        </form>

        <p className="mt-6 text-center text-sm text-[#475569]">
          Already have an account?{' '}
          <Link
            to="/login"
            className="text-[#2E5A88] font-semibold underline underline-offset-2 hover:text-[#234A73] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#2E5A88] rounded"
          >
            Sign in
          </Link>
        </p>
      </div>
    </div>
  );
};

export default Register;
