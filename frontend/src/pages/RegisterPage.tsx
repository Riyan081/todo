import { type FormEvent, useState } from "react";
import { Eye, EyeOff } from "lucide-react";
import { BrandMark } from "../components/BrandMark";
import { ThemeToggle } from "../components/ThemeToggle";
import { useAuth } from "../context/useAuth";
import type { AppRoute, ThemeMode } from "../types/todo";

interface RegisterPageProps {
  theme: ThemeMode;
  onToggleTheme: () => void;
  onNavigate: (route: AppRoute) => void;
}

export function RegisterPage({ theme, onToggleTheme, onNavigate }: RegisterPageProps) {
  const { register } = useAuth();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);

    if (!name.trim()) return setError("Name is required.");
    if (!email.trim()) return setError("Email is required.");
    if (password.length < 8) return setError("Password must be at least 8 characters.");
    if (password !== confirmPassword) return setError("Passwords do not match.");

    setIsSubmitting(true);
    try {
      await register(name.trim(), email.trim(), password);
      onNavigate("/dashboard");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to create account.");
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <div className="min-h-screen bg-canvas text-ink flex flex-col">
      <header className="border-b border-outline">
        <div className="max-w-[1120px] mx-auto px-4 sm:px-6 lg:px-10 h-16 flex items-center justify-between">
          <button type="button" onClick={() => onNavigate("/")} className="flex items-center gap-2 cursor-pointer">
            <BrandMark />
            <span className="text-[20px] font-medium tracking-[-0.01em]" style={{ fontFamily: "var(--font-display)" }}>
              Kairo
            </span>
          </button>

          <div className="flex items-center gap-2">
            <ThemeToggle theme={theme} onToggle={onToggleTheme} />
            <button type="button" onClick={() => onNavigate("/login")} className="btn-ghost text-[14px]">
              Sign in
            </button>
          </div>
        </div>
      </header>

      <main className="flex-1 flex items-center justify-center px-4 py-12">
        <div className="w-full max-w-[420px] space-y-6">
          <div className="space-y-2">
            <button
              type="button"
              onClick={() => onNavigate("/")}
              className="text-[13px] text-ink-subtle hover:text-ink cursor-pointer"
            >
              ← Back to home
            </button>
            <h1 className="type-headline-lg text-ink">Create account</h1>
            <p className="text-[15px] text-ink-muted">Start organizing your tasks with Kairo.</p>
          </div>

          <form
            onSubmit={handleSubmit}
            className="rounded-[6px] bg-surface-panel border border-outline p-6 space-y-4"
            noValidate
          >
            {error && (
              <div role="alert" className="rounded-[4px] border border-brand bg-brand/10 px-3 py-2 text-[14px] text-brand-text">
                {error}
              </div>
            )}

            <div className="space-y-1.5">
              <label htmlFor="register-name" className="block text-[14px] font-medium text-ink">
                Full name
              </label>
              <input
                id="register-name"
                type="text"
                autoComplete="name"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Jordan Taylor"
                className="w-full h-11 px-3 rounded-[4px] bg-canvas border border-outline text-[15px] text-ink placeholder:text-ink-subtle focus:outline-none focus:border-ink"
              />
            </div>

            <div className="space-y-1.5">
              <label htmlFor="register-email" className="block text-[14px] font-medium text-ink">
                Email address
              </label>
              <input
                id="register-email"
                type="email"
                autoComplete="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                className="w-full h-11 px-3 rounded-[4px] bg-canvas border border-outline text-[15px] text-ink placeholder:text-ink-subtle focus:outline-none focus:border-ink"
              />
            </div>

            <div className="space-y-1.5">
              <label htmlFor="register-password" className="block text-[14px] font-medium text-ink">
                Password
              </label>
              <div className="relative">
                <input
                  id="register-password"
                  type={showPassword ? "text" : "password"}
                  autoComplete="new-password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Min 8 chars, upper, lower, number, symbol"
                  className="w-full h-11 pl-3 pr-10 rounded-[4px] bg-canvas border border-outline text-[15px] text-ink placeholder:text-ink-subtle focus:outline-none focus:border-ink"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label={showPassword ? "Hide password" : "Show password"}
                  className="absolute right-2 top-1/2 -translate-y-1/2 p-1.5 text-ink-subtle hover:text-ink cursor-pointer"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
              <p className="text-[12px] text-ink-subtle">
                Must include uppercase, lowercase, number, and symbol.
              </p>
            </div>

            <div className="space-y-1.5">
              <label htmlFor="register-confirm" className="block text-[14px] font-medium text-ink">
                Confirm password
              </label>
              <input
                id="register-confirm"
                type={showPassword ? "text" : "password"}
                autoComplete="new-password"
                required
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                placeholder="Re-enter your password"
                className="w-full h-11 px-3 rounded-[4px] bg-canvas border border-outline text-[15px] text-ink placeholder:text-ink-subtle focus:outline-none focus:border-ink"
              />
            </div>

            <button type="submit" disabled={isSubmitting} className="btn-primary w-full">
              {isSubmitting ? "Creating account…" : "Create account"}
            </button>
          </form>

          <p className="text-center text-[14px] text-ink-muted">
            Already have an account?{" "}
            <button
              type="button"
              onClick={() => onNavigate("/login")}
              className="text-ink font-medium underline underline-offset-4 hover:text-brand-text cursor-pointer"
            >
              Sign in
            </button>
          </p>
        </div>
      </main>
    </div>
  );
}
