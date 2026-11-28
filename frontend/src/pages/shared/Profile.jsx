import { useState } from 'react';
import { User, Lock, CheckCircle2, Shield, Phone, Mail, Eye, EyeOff } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import { authService } from '../../services/api';
import { formatPhone } from '../../utils/helpers';

const Profile = () => {
  const { user } = useAuth();
  const { addToast } = useToast();

  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showCurrent, setShowCurrent] = useState(false);
  const [showNew, setShowNew] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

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

  const isPasswordValid =
    currentPassword.length > 0 &&
    newPassword.length >= 8 &&
    /[a-zA-Z]/.test(newPassword) &&
    /[0-9]/.test(newPassword) &&
    newPassword === confirmPassword;

  const handleChangePassword = async (e) => {
    e.preventDefault();
    if (!isPasswordValid) return;

    setIsSubmitting(true);
    try {
      await authService.changePassword(currentPassword, newPassword);
      addToast('success', 'Password updated successfully!');
      setCurrentPassword('');
      setNewPassword('');
      setConfirmPassword('');
    } catch {
      addToast('error', 'Failed to update password. Please check your credentials.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleEditNotice = () => {
    addToast('info', 'Profile editing will be enabled in the upcoming release.');
  };

  return (
    <div className="space-y-6 max-w-4xl mx-auto">
      <div>
        <h1 className="text-2xl font-bold text-[#0F172A]">Account & Profile Settings</h1>
        <p className="text-sm text-[#475569] mt-1">
          Manage your personal information and update your account security credentials.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Profile Card */}
        <div className="rounded-card bg-white p-6 shadow-sm border border-[#BAC9C1]/40 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between pb-4 border-b border-[#BAC9C1]/30">
              <h2 className="text-base font-semibold text-[#0F172A] flex items-center gap-2">
                <User className="h-5 w-5 text-[#2E5A88]" />
                Profile Information
              </h2>
              <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold bg-[#CADCF7] text-[#2E5A88]">
                {roleName}
              </span>
            </div>

            <div className="mt-6 flex flex-col items-center text-center">
              <div className="flex h-20 w-20 items-center justify-center rounded-full bg-[#2E5A88] text-white text-2xl font-bold shadow-md">
                {initials}
              </div>
              <h3 className="mt-3 text-lg font-bold text-[#0F172A]">{user?.name || 'ClassCore User'}</h3>
              <p className="text-xs text-[#475569] font-medium uppercase tracking-wider">{roleName} Account</p>
            </div>

            <div className="mt-6 space-y-3">
              <div className="flex items-center gap-3 p-3 rounded-lg bg-gray-50 border border-gray-100">
                <Mail className="h-4 w-4 text-[#475569]" />
                <div className="text-left">
                  <p className="text-xs text-[#475569]">Email</p>
                  <p className="text-sm font-medium text-[#0F172A]">{user?.email || 'N/A'}</p>
                </div>
              </div>

              {user?.studentId && (
                <div className="flex items-center gap-3 p-3 rounded-lg bg-gray-50 border border-gray-100">
                  <Shield className="h-4 w-4 text-[#475569]" />
                  <div className="text-left">
                    <p className="text-xs text-[#475569]">Student ID</p>
                    <p className="text-sm font-medium text-[#0F172A]">{user.studentId}</p>
                  </div>
                </div>
              )}

              <div className="flex items-center gap-3 p-3 rounded-lg bg-gray-50 border border-gray-100">
                <Phone className="h-4 w-4 text-[#475569]" />
                <div className="text-left">
                  <p className="text-xs text-[#475569]">Phone</p>
                  <p className="text-sm font-medium text-[#0F172A]">
                    {user?.phone ? formatPhone(user.phone) : '077 123 4567'}
                  </p>
                </div>
              </div>
            </div>
          </div>

          <div className="mt-6 pt-4 border-t border-[#BAC9C1]/30">
            <button
              type="button"
              onClick={handleEditNotice}
              className="w-full rounded-lg border border-[#BAC9C1] py-2 text-sm font-medium text-[#2E5A88] hover:bg-[#CADCF7]/40 transition focus:outline-none focus:ring-2 focus:ring-[#4F7CBC]"
            >
              Edit Profile Details
            </button>
          </div>
        </div>

        {/* Change Password Card */}
        <div className="rounded-card bg-white p-6 shadow-sm border border-[#BAC9C1]/40">
          <div className="flex items-center justify-between pb-4 border-b border-[#BAC9C1]/30">
            <h2 className="text-base font-semibold text-[#0F172A] flex items-center gap-2">
              <Lock className="h-5 w-5 text-[#2E5A88]" />
              Change Password
            </h2>
          </div>

          <form onSubmit={handleChangePassword} className="mt-6 space-y-4">
            <div>
              <label className="block text-xs font-semibold text-[#0F172A] mb-1">
                Current Password <span className="text-[#B91C1C]">*</span>
              </label>
              <div className="relative">
                <input
                  type={showCurrent ? 'text' : 'password'}
                  value={currentPassword}
                  onChange={(e) => setCurrentPassword(e.target.value)}
                  required
                  placeholder="Enter current password"
                  className="w-full rounded-lg border border-[#BAC9C1] px-3 py-2 text-sm text-[#0F172A] pr-10 focus:outline-none focus:ring-2 focus:ring-[#4F7CBC]"
                />
                <button
                  type="button"
                  onClick={() => setShowCurrent(!showCurrent)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-[#475569] hover:text-[#0F172A]"
                  aria-label={showCurrent ? 'Hide current password' : 'Show current password'}
                >
                  {showCurrent ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#0F172A] mb-1">
                New Password <span className="text-[#B91C1C]">*</span>
              </label>
              <div className="relative">
                <input
                  type={showNew ? 'text' : 'password'}
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  required
                  placeholder="Min 8 characters (letters & numbers)"
                  className="w-full rounded-lg border border-[#BAC9C1] px-3 py-2 text-sm text-[#0F172A] pr-10 focus:outline-none focus:ring-2 focus:ring-[#4F7CBC]"
                />
                <button
                  type="button"
                  onClick={() => setShowNew(!showNew)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-[#475569] hover:text-[#0F172A]"
                  aria-label={showNew ? 'Hide new password' : 'Show new password'}
                >
                  {showNew ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
              {newPassword && (
                <p className="mt-1 text-xs text-[#475569]">
                  {newPassword.length >= 8 && /[a-zA-Z]/.test(newPassword) && /[0-9]/.test(newPassword) ? (
                    <span className="text-[#4A7123] flex items-center gap-1">
                      <CheckCircle2 size={12} /> Password meets requirements
                    </span>
                  ) : (
                    <span className="text-[#B45309]">Must be at least 8 characters with letters and numbers</span>
                  )}
                </p>
              )}
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#0F172A] mb-1">
                Confirm New Password <span className="text-[#B91C1C]">*</span>
              </label>
              <input
                type="password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                required
                placeholder="Re-enter new password"
                className="w-full rounded-lg border border-[#BAC9C1] px-3 py-2 text-sm text-[#0F172A] focus:outline-none focus:ring-2 focus:ring-[#4F7CBC]"
              />
              {confirmPassword && confirmPassword !== newPassword && (
                <p className="mt-1 text-xs text-[#B91C1C]">Passwords do not match</p>
              )}
            </div>

            <button
              type="submit"
              disabled={!isPasswordValid || isSubmitting}
              className="mt-2 w-full rounded-lg bg-[#2E5A88] py-2.5 text-sm font-medium text-white transition hover:bg-[#254b73] focus:outline-none focus:ring-2 focus:ring-[#4F7CBC] disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {isSubmitting ? 'Updating Password…' : 'Update Password'}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};

export default Profile;

