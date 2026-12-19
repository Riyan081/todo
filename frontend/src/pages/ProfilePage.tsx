import { type FormEvent, useEffect, useState } from "react";
import { ArrowLeft, Lock, LogOut } from "lucide-react";
import { Link, useNavigate } from "react-router-dom";
import { BrandLogo } from "../components/BrandMark";
import { ThemeToggle } from "../components/ThemeToggle";
import { useAuth } from "../context/useAuth";
import { changePassword, getTaskStats } from "../services/api";
import type { TaskStats } from "../types/todo";
import { getUserInitials } from "../utils/date";

export function ProfilePage() {
  const navigate = useNavigate();
  const { user, updateProfile, logout } = useAuth();

  const [name, setName] = useState(user?.name ?? "");
  const [phone, setPhone] = useState(user?.phone ?? "");
  const [bio, setBio] = useState(user?.bio ?? "");
  const [avatarurl, setAvatarurl] = useState(user?.avatarurl ?? "");
  const [profileMsg, setProfileMsg] = useState<{ type: "ok" | "err"; text: string } | null>(null);
  const [isSavingProfile, setIsSavingProfile] = useState(false);

  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [passwordMsg, setPasswordMsg] = useState<{ type: "ok" | "err"; text: string } | null>(null);
  const [isSavingPassword, setIsSavingPassword] = useState(false);

  const [stats, setStats] = useState<TaskStats>({
    pending: 0,
    completed: 0,
    overdue: 0,
    upcoming: 0,
  });

  useEffect(() => {
    let active = true;
    getTaskStats()
      .then((s) => {
        if (active) setStats(s);
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, []);

  if (!user) return null;

  const total = stats.pending + stats.completed;

  async function handleSaveProfile(e: FormEvent) {
    e.preventDefault();
    if (!name.trim()) {
      setProfileMsg({ type: "err", text: "Name cannot be empty." });
      return;
    }

    setProfileMsg(null);
    setIsSavingProfile(true);
    try {
      await updateProfile({
        name: name.trim(),
        phone: phone.trim(),
        bio: bio.trim(),
        avatarurl: avatarurl.trim(),
      });
      setProfileMsg({ type: "ok", text: "Profile updated." });
    } catch (err) {
      setProfileMsg({
        type: "err",
        text: err instanceof Error ? err.message : "Unable to update profile.",
      });
    } finally {
      setIsSavingProfile(false);
    }
  }

  async function handleChangePassword(e: FormEvent) {
    e.preventDefault();
    setPasswordMsg(null);

    if (newPassword.length < 8) {
      setPasswordMsg({ type: "err", text: "New password must be at least 8 characters." });
      return;
    }
    if (newPassword !== confirmPassword) {
      setPasswordMsg({ type: "err", text: "New passwords do not match." });
      return;
    }

    setIsSavingPassword(true);
    try {
      await changePassword({ currentPassword, newPassword });
      setCurrentPassword("");
      setNewPassword("");
      setConfirmPassword("");
      setPasswordMsg({ type: "ok", text: "Password changed successfully." });
    } catch (err) {
      setPasswordMsg({
        type: "err",
        text: err instanceof Error ? err.message : "Unable to change password.",
      });
    } finally {
      setIsSavingPassword(false);
    }
  }

  async function handleLogout() {
    await logout();
    navigate("/");
  }

  return (
    <div className="min-h-screen bg-canvas text-ink flex flex-col">
      <header className="sticky top-0 z-30 bg-canvas/95 backdrop-blur-sm border-b border-outline">
        <div className="max-w-[960px] mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <Link to="/dashboard" className="inline-flex items-center gap-1.5 text-[14px] text-ink-muted hover:text-ink">
              <ArrowLeft className="w-4 h-4" />
              Dashboard
            </Link>
            <span className="text-outline">/</span>
            <BrandLogo />
          </div>

          <div className="flex items-center gap-2">
            <ThemeToggle />
            <button
              type="button"
              onClick={handleLogout}
              className="btn-ghost text-[14px] border border-outline !py-2 !px-3"
            >
              <LogOut className="w-4 h-4" />
              Logout
            </button>
          </div>
        </div>
      </header>

      <main className="flex-1 max-w-[960px] w-full mx-auto px-4 sm:px-6 py-8 space-y-6">
        <section className="rounded-[6px] bg-surface-panel border border-outline p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-6">
          <div className="flex items-center gap-4 min-w-0">
            {user.avatarurl ? (
              <img
                src={user.avatarurl}
                alt={user.name}
                className="w-14 h-14 rounded-[6px] object-cover border border-outline shrink-0"
              />
            ) : (
              <div className="w-14 h-14 rounded-[6px] bg-canvas border border-outline flex items-center justify-center text-[18px] font-medium shrink-0">
                {getUserInitials(user.name)}
              </div>
            )}
            <div className="min-w-0">
              <h1 className="text-[22px] font-medium text-ink truncate" style={{ fontFamily: "var(--font-display)" }}>
                {user.name}
              </h1>
              <p className="text-[14px] text-ink-muted truncate">{user.email}</p>
            </div>
          </div>

          <div className="grid grid-cols-4 gap-3 text-center">
            <div className="rounded-[4px] bg-canvas border border-outline px-3 py-2">
              <p className="text-[18px] font-medium tabular-nums">{total}</p>
              <p className="text-[11px] text-ink-subtle">Total</p>
            </div>
            <div className="rounded-[4px] bg-canvas border border-outline px-3 py-2">
              <p className="text-[18px] font-medium tabular-nums">{stats.pending}</p>
              <p className="text-[11px] text-ink-subtle">Pending</p>
            </div>
            <div className="rounded-[4px] bg-canvas border border-outline px-3 py-2">
              <p className="text-[18px] font-medium tabular-nums">{stats.completed}</p>
              <p className="text-[11px] text-ink-subtle">Done</p>
            </div>
            <div className="rounded-[4px] bg-canvas border border-outline px-3 py-2">
              <p className={`text-[18px] font-medium tabular-nums ${stats.overdue > 0 ? "text-brand-text" : ""}`}>
                {stats.overdue}
              </p>
              <p className="text-[11px] text-ink-subtle">Overdue</p>
            </div>
          </div>
        </section>

        <div className="grid md:grid-cols-2 gap-6">
          <form
            onSubmit={handleSaveProfile}
            className="rounded-[6px] bg-surface-panel border border-outline p-6 space-y-4"
          >
            <h2 className="text-[17px] font-medium text-ink">Profile details</h2>

            {profileMsg && (
              <div
                role="alert"
                className={`rounded-[4px] border px-3 py-2 text-[13px] ${
                  profileMsg.type === "ok"
                    ? "border-outline bg-canvas text-ink"
                    : "border-brand bg-brand/10 text-brand-text"
                }`}
              >
                {profileMsg.text}
              </div>
            )}

            <div className="space-y-1.5">
              <label htmlFor="profile-name" className="block text-[13px] font-medium text-ink">
                Full name
              </label>
              <input
                id="profile-name"
                type="text"
                maxLength={40}
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full h-10 px-3 rounded-[4px] bg-canvas border border-outline text-[14px] text-ink focus:outline-none focus:border-ink"
              />
            </div>

            <div className="space-y-1.5">
              <label htmlFor="profile-phone" className="block text-[13px] font-medium text-ink">
                Phone
              </label>
              <input
                id="profile-phone"
                type="text"
                maxLength={20}
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="Optional"
                className="w-full h-10 px-3 rounded-[4px] bg-canvas border border-outline text-[14px] text-ink placeholder:text-ink-subtle focus:outline-none focus:border-ink"
              />
            </div>

            <div className="space-y-1.5">
              <label htmlFor="profile-avatar" className="block text-[13px] font-medium text-ink">
                Avatar URL
              </label>
              <input
                id="profile-avatar"
                type="url"
                maxLength={500}
                value={avatarurl}
                onChange={(e) => setAvatarurl(e.target.value)}
                placeholder="https://…"
                className="w-full h-10 px-3 rounded-[4px] bg-canvas border border-outline text-[14px] text-ink placeholder:text-ink-subtle focus:outline-none focus:border-ink"
              />
            </div>

            <div className="space-y-1.5">
              <label htmlFor="profile-bio" className="block text-[13px] font-medium text-ink">
                Bio
              </label>
              <textarea
                id="profile-bio"
                rows={3}
                maxLength={300}
                value={bio}
                onChange={(e) => setBio(e.target.value)}
                placeholder="A short note about you…"
                className="w-full resize-none p-3 rounded-[4px] bg-canvas border border-outline text-[14px] text-ink placeholder:text-ink-subtle focus:outline-none focus:border-ink"
              />
            </div>

            <button type="submit" disabled={isSavingProfile} className="btn-primary w-full">
              {isSavingProfile ? "Saving…" : "Save profile"}
            </button>
          </form>

          <form
            onSubmit={handleChangePassword}
            className="rounded-[6px] bg-surface-panel border border-outline p-6 space-y-4 h-fit"
          >
            <div className="flex items-center gap-2">
              <Lock className="w-4 h-4 text-brand-text" />
              <h2 className="text-[17px] font-medium text-ink">Change password</h2>
            </div>

            {passwordMsg && (
              <div
                role="alert"
                className={`rounded-[4px] border px-3 py-2 text-[13px] ${
                  passwordMsg.type === "ok"
                    ? "border-outline bg-canvas text-ink"
                    : "border-brand bg-brand/10 text-brand-text"
                }`}
              >
                {passwordMsg.text}
              </div>
            )}

            <div className="space-y-1.5">
              <label htmlFor="cp-current" className="block text-[13px] font-medium text-ink">
                Current password
              </label>
              <input
                id="cp-current"
                type="password"
                required
                value={currentPassword}
                onChange={(e) => setCurrentPassword(e.target.value)}
                className="w-full h-10 px-3 rounded-[4px] bg-canvas border border-outline text-[14px] text-ink focus:outline-none focus:border-ink"
              />
            </div>

            <div className="space-y-1.5">
              <label htmlFor="cp-new" className="block text-[13px] font-medium text-ink">
                New password
              </label>
              <input
                id="cp-new"
                type="password"
                required
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                placeholder="Min 8 chars, upper, lower, number, symbol"
                className="w-full h-10 px-3 rounded-[4px] bg-canvas border border-outline text-[14px] text-ink placeholder:text-ink-subtle focus:outline-none focus:border-ink"
              />
            </div>

            <div className="space-y-1.5">
              <label htmlFor="cp-confirm" className="block text-[13px] font-medium text-ink">
                Confirm new password
              </label>
              <input
                id="cp-confirm"
                type="password"
                required
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                className="w-full h-10 px-3 rounded-[4px] bg-canvas border border-outline text-[14px] text-ink focus:outline-none focus:border-ink"
              />
            </div>

            <button type="submit" disabled={isSavingPassword} className="btn-primary w-full">
              {isSavingPassword ? "Updating…" : "Update password"}
            </button>
          </form>
        </div>
      </main>
    </div>
  );
}
