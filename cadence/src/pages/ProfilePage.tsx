import { FormEvent, useEffect, useState } from 'react';
import {
  ArrowLeft,
  Download,
  Lock,
  LogOut,
  Moon,
  Sun,
} from 'lucide-react';
import { AppRoute, ThemeMode } from '../types/todo';
import { useAuth } from '../context/AuthContext';
import {
  apiChangePassword,
  apiGetLists,
  apiGetTasks,
  computeTaskStats,
  exportUserDataAsJSON,
} from '../services/mockBackend';
import { BrandMark } from '../components/BrandMark';
import { getUserInitials } from '../utils/storage';

interface ProfilePageProps {
  theme: ThemeMode;
  onToggleTheme: () => void;
  onNavigate: (route: AppRoute) => void;
}

export function ProfilePage({ theme, onToggleTheme, onNavigate }: ProfilePageProps) {
  const { user, updateProfile, logout } = useAuth();

  const [name, setName] = useState(user?.name ?? '');
  const [phone, setPhone] = useState(user?.phone ?? '');
  const [bio, setBio] = useState(user?.bio ?? '');
  const [profileMessage, setProfileMessage] = useState<{
    type: 'success' | 'error';
    text: string;
  } | null>(null);
  const [isSavingProfile, setIsSavingProfile] = useState(false);

  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [passwordMessage, setPasswordMessage] = useState<{
    type: 'success' | 'error';
    text: string;
  } | null>(null);
  const [isSavingPassword, setIsSavingPassword] = useState(false);

  const [taskSummary, setTaskSummary] = useState({
    total: 0,
    pending: 0,
    completed: 0,
    overdue: 0,
  });

  useEffect(() => {
    if (!user) return;
    setName(user.name);
    setPhone(user.phone);
    setBio(user.bio);

    apiGetTasks()
      .then((tasks) => {
        const stats = computeTaskStats(tasks);
        setTaskSummary({
          total: stats.total,
          pending: stats.pending,
          completed: stats.completed,
          overdue: stats.overdue,
        });
      })
      .catch(() => {});
  }, [user]);

  if (!user) return null;

  const handleSaveProfile = async (e: FormEvent) => {
    e.preventDefault();
    setProfileMessage(null);
    setIsSavingProfile(true);
    try {
      await updateProfile({ name, phone, bio });
      setProfileMessage({ type: 'success', text: 'Profile updated successfully.' });
    } catch (err) {
      setProfileMessage({
        type: 'error',
        text: err instanceof Error ? err.message : 'Unable to update profile.',
      });
    } finally {
      setIsSavingProfile(false);
    }
  };

  const handleChangePassword = async (e: FormEvent) => {
    e.preventDefault();
    setPasswordMessage(null);

    if (newPassword.length < 8) {
      setPasswordMessage({
        type: 'error',
        text: 'New password must be at least 8 characters long.',
      });
      return;
    }
    if (newPassword !== confirmPassword) {
      setPasswordMessage({
        type: 'error',
        text: 'New passwords do not match.',
      });
      return;
    }

    setIsSavingPassword(true);
    try {
      await apiChangePassword({ currentPassword, newPassword });
      setCurrentPassword('');
      setNewPassword('');
      setConfirmPassword('');
      setPasswordMessage({
        type: 'success',
        text: 'Password updated. Use your new password next time you sign in.',
      });
    } catch (err) {
      setPasswordMessage({
        type: 'error',
        text: err instanceof Error ? err.message : 'Unable to change password.',
      });
    } finally {
      setIsSavingPassword(false);
    }
  };

  const handleExport = async () => {
    const [lists, tasks] = await Promise.all([apiGetLists(), apiGetTasks()]);
    exportUserDataAsJSON(user, lists, tasks);
  };

  const handleLogout = () => {
    logout();
    onNavigate('/');
  };

  return (
    <div className="min-h-screen bg-canvas text-ink flex flex-col">
      {/* Top Bar */}
      <header className="sticky top-0 z-30 bg-canvas border-b border-outline">
        <div className="max-w-[1040px] mx-auto px-4 sm:px-6 lg:px-10 h-16 flex items-center justify-between gap-4">
          <div className="flex items-center gap-4 min-w-0">
            <button
              type="button"
              onClick={() => onNavigate('/dashboard')}
              className="inline-flex items-center gap-1.5 text-[14px] text-ink-muted hover:text-ink cursor-pointer whitespace-nowrap"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>Dashboard</span>
            </button>
            <span aria-hidden="true" className="text-outline">
              /
            </span>
            <button
              type="button"
              onClick={() => onNavigate('/')}
              className="flex items-center gap-2 cursor-pointer whitespace-nowrap shrink-0"
            >
              <BrandMark className="w-4 h-4" />
              <span
                className="text-[18px] font-medium tracking-[-0.01em]"
                style={{ fontFamily: 'var(--font-display)' }}
              >
                Cadence
              </span>
            </button>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={onToggleTheme}
              aria-label={`Switch to ${theme === 'light' ? 'night' : 'day'} mode`}
              className="inline-flex items-center justify-center gap-2 h-10 px-3 rounded-[6px] border border-outline bg-surface-panel text-[13px] text-ink hover:border-ink-subtle cursor-pointer whitespace-nowrap surface-transition"
            >
              {theme === 'light' ? (
                <Moon className="w-4 h-4 text-ink-muted" />
              ) : (
                <Sun className="w-4 h-4 text-accent-tangerine" />
              )}
              <span className="hidden sm:inline">
                {theme === 'light' ? 'Night' : 'Day'}
              </span>
            </button>
            <button
              type="button"
              onClick={handleLogout}
              className="inline-flex items-center gap-1.5 h-10 px-3 rounded-[6px] border border-outline text-[13px] text-ink hover:border-brand hover:text-brand-text cursor-pointer whitespace-nowrap surface-transition"
            >
              <LogOut className="w-4 h-4" />
              <span>Sign out</span>
            </button>
          </div>
        </div>
      </header>

      <main className="flex-1 w-full max-w-[1040px] mx-auto px-4 sm:px-6 lg:px-10 py-8 lg:py-12 space-y-8">
        {/* Account header */}
        <section className="flex flex-col sm:flex-row sm:items-center justify-between gap-6 pb-8 border-b border-outline">
          <div className="flex items-center gap-4 min-w-0">
            <div className="w-14 h-14 rounded-[6px] bg-inverse text-on-inverse flex items-center justify-center text-[20px] font-medium shrink-0">
              {getUserInitials(user.name)}
            </div>
            <div className="min-w-0 space-y-1">
              <h1 className="type-headline-lg text-ink truncate">{user.name}</h1>
              <div className="flex flex-wrap items-center gap-x-2 text-[14px] text-ink-muted">
                <span>{user.email}</span>
                <span aria-hidden="true">·</span>
                <span className="tabular-nums">
                  Member since{' '}
                  {new Date(user.createdAt).toLocaleDateString('en-US', {
                    month: 'short',
                    year: 'numeric',
                  })}
                </span>
              </div>
            </div>
          </div>

          <button
            type="button"
            onClick={handleExport}
            className="inline-flex items-center justify-center gap-2 h-11 px-4 border border-outline bg-surface-panel text-[14px] text-ink hover:border-ink-subtle cursor-pointer shrink-0 whitespace-nowrap surface-transition"
          >
            <Download className="w-4 h-4" />
            <span>Export my tasks</span>
          </button>
        </section>

        {/* Account task summary strip */}
        <section className="grid grid-cols-2 sm:grid-cols-4 gap-4">
          {[
            { label: 'Total tasks', value: taskSummary.total },
            { label: 'Pending', value: taskSummary.pending },
            { label: 'Completed', value: taskSummary.completed },
            { label: 'Overdue', value: taskSummary.overdue, highlight: taskSummary.overdue > 0 },
          ].map((stat) => (
            <div
              key={stat.label}
              className="rounded-[6px] bg-surface-low border border-outline p-4 space-y-1"
            >
              <p className="text-[13px] text-ink-subtle">{stat.label}</p>
              <p
                className={`text-[28px] font-medium tabular-nums ${
                  stat.highlight ? 'text-brand-text' : 'text-ink'
                }`}
                style={{ fontFamily: 'var(--font-display)' }}
              >
                {stat.value}
              </p>
            </div>
          ))}
        </section>

        {/* Two forms side-by-side on desktop */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-start">
          {/* Form 1: Profile Details */}
          <form
            onSubmit={handleSaveProfile}
            className="rounded-[6px] bg-surface-panel border border-outline p-6 space-y-5"
          >
            <div className="space-y-1 border-b border-outline pb-4">
              <h2 className="type-headline-sm text-ink">Profile details</h2>
              <p className="text-[14px] text-ink-muted">
                Update your display name and basic account information.
              </p>
            </div>

            {profileMessage && (
              <div
                role="status"
                className={`rounded-[4px] border px-3 py-2 text-[14px] ${
                  profileMessage.type === 'success'
                    ? 'border-ink bg-canvas text-ink'
                    : 'border-brand bg-brand/10 text-brand-text'
                }`}
              >
                {profileMessage.text}
              </div>
            )}

            <div className="space-y-1.5">
              <label htmlFor="profile-name" className="block type-label-sm text-ink">
                Full name
              </label>
              <input
                id="profile-name"
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full h-11 px-3 rounded-[4px] bg-canvas border border-outline text-[15px] text-ink focus:outline-none focus:border-ink"
              />
            </div>

            <div className="space-y-1.5">
              <label htmlFor="profile-email" className="block type-label-sm text-ink">
                Email address
              </label>
              <input
                id="profile-email"
                type="email"
                value={user.email}
                disabled
                className="w-full h-11 px-3 rounded-[4px] bg-surface-low border border-outline text-[15px] text-ink-subtle cursor-not-allowed"
              />
              <p className="text-[12px] text-ink-subtle">
                Email is used as your unique account identifier.
              </p>
            </div>

            <div className="space-y-1.5">
              <label htmlFor="profile-phone" className="block type-label-sm text-ink">
                Phone (optional)
              </label>
              <input
                id="profile-phone"
                type="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="+1 555 010 2026"
                className="w-full h-11 px-3 rounded-[4px] bg-canvas border border-outline text-[15px] text-ink placeholder:text-ink-subtle focus:outline-none focus:border-ink"
              />
            </div>

            <div className="space-y-1.5">
              <label htmlFor="profile-bio" className="block type-label-sm text-ink">
                Bio (optional)
              </label>
              <textarea
                id="profile-bio"
                rows={3}
                value={bio}
                onChange={(e) => setBio(e.target.value)}
                placeholder="A short note about your role or focus…"
                className="w-full resize-none px-3 py-2 rounded-[4px] bg-canvas border border-outline text-[15px] text-ink placeholder:text-ink-subtle focus:outline-none focus:border-ink"
              />
            </div>

            <button
              type="submit"
              disabled={isSavingProfile}
              className="btn-primary w-full"
            >
              {isSavingProfile ? 'Saving changes…' : 'Save profile'}
            </button>
          </form>

          {/* Form 2: Change Password */}
          <form
            onSubmit={handleChangePassword}
            className="rounded-[6px] bg-surface-panel border border-outline p-6 space-y-5"
          >
            <div className="space-y-1 border-b border-outline pb-4">
              <h2 className="type-headline-sm text-ink">Change password</h2>
              <p className="text-[14px] text-ink-muted">
                Verify your current password before setting a new one.
              </p>
            </div>

            {passwordMessage && (
              <div
                role="status"
                className={`rounded-[4px] border px-3 py-2 text-[14px] ${
                  passwordMessage.type === 'success'
                    ? 'border-ink bg-canvas text-ink'
                    : 'border-brand bg-brand/10 text-brand-text'
                }`}
              >
                {passwordMessage.text}
              </div>
            )}

            <div className="space-y-1.5">
              <label htmlFor="current-password" className="block type-label-sm text-ink">
                Current password
              </label>
              <input
                id="current-password"
                type="password"
                autoComplete="current-password"
                required
                value={currentPassword}
                onChange={(e) => setCurrentPassword(e.target.value)}
                placeholder="Enter current password"
                className="w-full h-11 px-3 rounded-[4px] bg-canvas border border-outline text-[15px] text-ink placeholder:text-ink-subtle focus:outline-none focus:border-ink"
              />
            </div>

            <div className="space-y-1.5">
              <label htmlFor="new-password" className="block type-label-sm text-ink">
                New password
              </label>
              <input
                id="new-password"
                type="password"
                autoComplete="new-password"
                required
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                placeholder="Minimum 8 characters"
                className="w-full h-11 px-3 rounded-[4px] bg-canvas border border-outline text-[15px] text-ink placeholder:text-ink-subtle focus:outline-none focus:border-ink"
              />
            </div>

            <div className="space-y-1.5">
              <label htmlFor="confirm-new-password" className="block type-label-sm text-ink">
                Confirm new password
              </label>
              <input
                id="confirm-new-password"
                type="password"
                autoComplete="new-password"
                required
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                placeholder="Re-enter new password"
                className="w-full h-11 px-3 rounded-[4px] bg-canvas border border-outline text-[15px] text-ink placeholder:text-ink-subtle focus:outline-none focus:border-ink"
              />
            </div>

            <button
              type="submit"
              disabled={isSavingPassword}
              className="btn-primary w-full"
            >
              {isSavingPassword ? 'Updating password…' : 'Update password'}
            </button>

            <div className="flex items-start gap-2.5 pt-4 border-t border-outline text-[13px] text-ink-muted">
              <Lock className="w-4 h-4 text-brand-text shrink-0 mt-0.5" />
              <p>
                Your tasks and lists are strictly isolated to{' '}
                <span className="text-ink font-medium">{user.email}</span>. Passwords are
                stored as salted SHA-256 hashes in your browser.
              </p>
            </div>
          </form>
        </div>
      </main>
    </div>
  );
}
