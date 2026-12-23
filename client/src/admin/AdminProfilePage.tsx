import React, { useEffect, useState } from 'react';
import { UserCheck, KeyRound, Save, Check, Eye, EyeOff, ShieldCheck } from 'lucide-react';
import { api } from '../services/api';
import { useAuth } from '../context/AuthContext';

export const AdminProfilePage: React.FC = () => {
  const { user, setUserData } = useAuth();

  const [profileForm, setProfileForm] = useState({
    name: '',
    email: '',
    designation: '',
    phone: '',
  });
  const [savingProfile, setSavingProfile] = useState(false);
  const [profileMsg, setProfileMsg] = useState('');
  const [profileError, setProfileError] = useState('');

  const [passwordForm, setPasswordForm] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: '',
  });
  const [showCurrent, setShowCurrent] = useState(false);
  const [showNew, setShowNew] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [savingPassword, setSavingPassword] = useState(false);
  const [passwordMsg, setPasswordMsg] = useState('');
  const [passwordError, setPasswordError] = useState('');

  useEffect(() => {
    if (user) {
      setProfileForm({
        name: user.name || '',
        email: user.email || '',
        designation: user.designation || '',
        phone: user.phone || '',
      });
    }
  }, [user]);

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setProfileMsg('');
    setProfileError('');
    setSavingProfile(true);
    try {
      const res = await api.put('/auth/profile', profileForm);
      if (res.data?.user) {
        setUserData(res.data.user);
      }
      setProfileMsg(res.data?.message || 'Profile details saved.');
      setTimeout(() => setProfileMsg(''), 3500);
    } catch (err: any) {
      setProfileError(
        err?.response?.data?.message || err?.message || 'Could not update profile details.'
      );
    } finally {
      setSavingProfile(false);
    }
  };

  const handleChangePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setPasswordMsg('');
    setPasswordError('');

    if (passwordForm.newPassword.length < 8) {
      setPasswordError('New password must be at least 8 characters long.');
      return;
    }
    if (passwordForm.newPassword !== passwordForm.confirmPassword) {
      setPasswordError('New password and confirmation do not match.');
      return;
    }

    setSavingPassword(true);
    try {
      const res = await api.put('/auth/password', {
        currentPassword: passwordForm.currentPassword,
        newPassword: passwordForm.newPassword,
      });
      setPasswordForm({ currentPassword: '', newPassword: '', confirmPassword: '' });
      setPasswordMsg(res.data?.message || 'Password updated successfully.');
      setTimeout(() => setPasswordMsg(''), 5000);
    } catch (err: any) {
      setPasswordError(
        err?.response?.data?.message || err?.message || 'Could not update password.'
      );
    } finally {
      setSavingPassword(false);
    }
  };

  if (!user) return null;

  return (
    <div className="space-y-8 max-w-5xl">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <p className="text-xs uppercase tracking-[0.22em] text-[#1E4E79]">Account & Security</p>
          <h1 className="font-display text-3xl font-medium mt-1">My Profile & Password</h1>
          <p className="text-xs text-[#59677B] mt-1">
            Update your name, login email, designation, and change your admin password anytime.
          </p>
        </div>

        <div className="bg-white border border-[#162235]/10 px-4 py-2.5 text-xs flex items-center gap-3 self-start">
          <ShieldCheck className="w-4 h-4 text-[#1E4E79]" />
          <div>
            <span className="text-[10px] uppercase tracking-wider text-[#59677B] block">
              Assigned Role
            </span>
            <span className="font-medium uppercase tracking-wider text-[#162235]">
              {user.role.replace(/_/g, ' ')}
            </span>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-start">
        {/* Profile Details Card */}
        <form
          onSubmit={handleSaveProfile}
          className="bg-white border border-[#162235]/10 p-6 sm:p-8 space-y-5 text-xs"
        >
          <div className="flex items-center gap-2 border-b border-[#162235]/10 pb-3">
            <UserCheck className="w-4 h-4 text-[#1E4E79]" />
            <h2 className="font-display text-xl font-medium">Profile Details</h2>
          </div>

          {profileError && (
            <div className="bg-red-50 border border-red-200 text-red-700 px-3.5 py-2.5">
              {profileError}
            </div>
          )}
          {profileMsg && (
            <div className="bg-emerald-50 border border-emerald-200 text-emerald-700 px-3.5 py-2.5 flex items-center gap-2">
              <Check className="w-4 h-4" />
              <span>{profileMsg}</span>
            </div>
          )}

          <div className="space-y-4">
            <div>
              <label className="block uppercase tracking-wider text-[#59677B] mb-1.5">
                Full Name *
              </label>
              <input
                required
                value={profileForm.name}
                onChange={(e) => setProfileForm({ ...profileForm, name: e.target.value })}
                className="w-full border border-[#162235]/20 px-3.5 py-2.5 focus:outline-none focus:border-[#1E4E79]"
              />
            </div>

            <div>
              <label className="block uppercase tracking-wider text-[#59677B] mb-1.5">
                Login Email Address *
              </label>
              <input
                required
                type="email"
                value={profileForm.email}
                onChange={(e) => setProfileForm({ ...profileForm, email: e.target.value })}
                className="w-full border border-[#162235]/20 px-3.5 py-2.5 focus:outline-none focus:border-[#1E4E79]"
              />
            </div>

            <div>
              <label className="block uppercase tracking-wider text-[#59677B] mb-1.5">
                Designation / Title
              </label>
              <input
                value={profileForm.designation}
                onChange={(e) => setProfileForm({ ...profileForm, designation: e.target.value })}
                placeholder="e.g., Principal Architect"
                className="w-full border border-[#162235]/20 px-3.5 py-2.5 focus:outline-none focus:border-[#1E4E79]"
              />
            </div>

            <div>
              <label className="block uppercase tracking-wider text-[#59677B] mb-1.5">
                Phone Number (Internal)
              </label>
              <input
                value={profileForm.phone}
                onChange={(e) => setProfileForm({ ...profileForm, phone: e.target.value })}
                placeholder="+91 98XXX XXXXX"
                className="w-full border border-[#162235]/20 px-3.5 py-2.5 focus:outline-none focus:border-[#1E4E79]"
              />
            </div>
          </div>

          {user.lastLoginAt && (
            <p className="text-[11px] text-[#59677B] pt-1">
              Last login: {new Date(user.lastLoginAt).toLocaleString()}
            </p>
          )}

          <button
            type="submit"
            disabled={savingProfile}
            className="w-full inline-flex items-center justify-center gap-2 bg-[#0D1B2A] text-white py-3 uppercase tracking-[0.18em] hover:bg-[#1E4E79] transition-colors disabled:opacity-50"
          >
            <Save className="w-3.5 h-3.5" />
            <span>{savingProfile ? 'Saving...' : 'Save Profile Changes'}</span>
          </button>
        </form>

        {/* Change Password Card */}
        <form
          onSubmit={handleChangePassword}
          className="bg-white border border-[#162235]/10 p-6 sm:p-8 space-y-5 text-xs"
        >
          <div className="flex items-center gap-2 border-b border-[#162235]/10 pb-3">
            <KeyRound className="w-4 h-4 text-[#1E4E79]" />
            <h2 className="font-display text-xl font-medium">Change Password</h2>
          </div>

          {passwordError && (
            <div className="bg-red-50 border border-red-200 text-red-700 px-3.5 py-2.5">
              {passwordError}
            </div>
          )}
          {passwordMsg && (
            <div className="bg-emerald-50 border border-emerald-200 text-emerald-700 px-3.5 py-2.5 flex items-center gap-2">
              <Check className="w-4 h-4" />
              <span>{passwordMsg}</span>
            </div>
          )}

          <div className="space-y-4">
            <div>
              <label className="block uppercase tracking-wider text-[#59677B] mb-1.5">
                Current Password *
              </label>
              <div className="relative">
                <input
                  required
                  type={showCurrent ? 'text' : 'password'}
                  autoComplete="current-password"
                  value={passwordForm.currentPassword}
                  onChange={(e) =>
                    setPasswordForm({ ...passwordForm, currentPassword: e.target.value })
                  }
                  placeholder="Enter your current password"
                  className="w-full border border-[#162235]/20 px-3.5 py-2.5 pr-10 focus:outline-none focus:border-[#1E4E79]"
                />
                <button
                  type="button"
                  onClick={() => setShowCurrent((p) => !p)}
                  aria-label={showCurrent ? 'Hide current password' : 'Show current password'}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-[#59677B] hover:text-[#162235]"
                >
                  {showCurrent ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            <div>
              <label className="block uppercase tracking-wider text-[#59677B] mb-1.5">
                New Password (min 8 chars) *
              </label>
              <div className="relative">
                <input
                  required
                  minLength={8}
                  type={showNew ? 'text' : 'password'}
                  autoComplete="new-password"
                  value={passwordForm.newPassword}
                  onChange={(e) =>
                    setPasswordForm({ ...passwordForm, newPassword: e.target.value })
                  }
                  placeholder="Create a strong new password"
                  className="w-full border border-[#162235]/20 px-3.5 py-2.5 pr-10 focus:outline-none focus:border-[#1E4E79]"
                />
                <button
                  type="button"
                  onClick={() => setShowNew((p) => !p)}
                  aria-label={showNew ? 'Hide new password' : 'Show new password'}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-[#59677B] hover:text-[#162235]"
                >
                  {showNew ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            <div>
              <label className="block uppercase tracking-wider text-[#59677B] mb-1.5">
                Confirm New Password *
              </label>
              <div className="relative">
                <input
                  required
                  minLength={8}
                  type={showConfirm ? 'text' : 'password'}
                  autoComplete="new-password"
                  value={passwordForm.confirmPassword}
                  onChange={(e) =>
                    setPasswordForm({ ...passwordForm, confirmPassword: e.target.value })
                  }
                  placeholder="Re-enter new password"
                  className="w-full border border-[#162235]/20 px-3.5 py-2.5 pr-10 focus:outline-none focus:border-[#1E4E79]"
                />
                <button
                  type="button"
                  onClick={() => setShowConfirm((p) => !p)}
                  aria-label={showConfirm ? 'Hide confirm password' : 'Show confirm password'}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-[#59677B] hover:text-[#162235]"
                >
                  {showConfirm ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>
          </div>

          <button
            type="submit"
            disabled={savingPassword}
            className="w-full inline-flex items-center justify-center gap-2 bg-[#1E4E79] text-white py-3 uppercase tracking-[0.18em] hover:bg-[#163A5C] transition-colors disabled:opacity-50"
          >
            <KeyRound className="w-3.5 h-3.5" />
            <span>{savingPassword ? 'Updating...' : 'Update Password'}</span>
          </button>
        </form>
      </div>
    </div>
  );
};
