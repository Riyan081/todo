import { FormEvent, useState } from 'react';
import { Eye, EyeOff, Moon, Sun } from 'lucide-react';
import { AppRoute, ThemeMode } from '../types/todo';
import { useAuth } from '../context/AuthContext';
import { DEMO_EMAIL, DEMO_PASSWORD } from '../services/mockBackend';
import { BrandMark } from '../components/BrandMark';

interface LoginPageProps {
  theme: ThemeMode;
  onToggleTheme: () => void;
  onNavigate: (route: AppRoute) => void;
}

export function LoginPage({ theme, onToggleTheme, onNavigate }: LoginPageProps) {
  const { login } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    setIsSubmitting(true);
    try {
      await login(email, password);
      onNavigate('/dashboard');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to sign in.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleFillDemo = () => {
    setEmail(DEMO_EMAIL);
    setPassword(DEMO_PASSWORD);
    setError(null);
  };

  return (
    <div className="min-h-screen bg-canvas text-ink flex flex-col">
      {/* Minimal Top Bar */}
      <header className="border-b border-outline">
        <div className="max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-10 h-16 flex items-center justify-between">
          <button
            type="button"
            onClick={() => onNavigate('/')}
            className="flex items-center gap-2 cursor-pointer whitespace-nowrap"
          >
            <BrandMark />
            <span
              className="text-[20px] font-medium tracking-[-0.01em] text-ink"
              style={{ fontFamily: 'var(--font-display)' }}
            >
              Cadence
            </span>
          </button>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onToggleTheme}
              aria-label={`Switch to ${theme === 'light' ? 'night' : 'day'} mode`}
              className="inline-flex items-center justify-center w-10 h-10 rounded-[6px] border border-outline bg-surface-panel text-ink hover:border-ink-subtle cursor-pointer surface-transition"
            >
              {theme === 'light' ? (
                <Moon className="w-4 h-4 text-ink-muted" />
              ) : (
                <Sun className="w-4 h-4 text-accent-tangerine" />
              )}
            </button>
            <button
              type="button"
              onClick={() => onNavigate('/register')}
              className="btn-ghost text-[14px] !py-2 !px-3"
            >
              Create account
            </button>
          </div>
        </div>
      </header>

      <main className="flex-1 flex items-center justify-center px-4 py-12">
        <div className="w-full max-w-[440px] space-y-6">
          <div className="space-y-2">
            <button
              type="button"
              onClick={() => onNavigate('/')}
              className="text-[13px] text-ink-subtle hover:text-ink cursor-pointer"
            >
              ← Back to home
            </button>
            <h1 className="type-headline-lg text-ink">Sign in</h1>
            <p className="text-[15px] text-ink-muted">
              Access your private task workspace.
            </p>
          </div>

          <form
            onSubmit={handleSubmit}
            className="rounded-[6px] bg-surface-panel border border-outline p-6 space-y-4"
            noValidate
          >
            {error && (
              <div
                role="alert"
                className="rounded-[4px] border border-brand bg-brand/10 px-3 py-2 text-[14px] text-brand-text"
              >
                {error}
              </div>
            )}

            <div className="space-y-1.5">
              <label htmlFor="login-email" className="block type-label-sm text-ink">
                Email address
              </label>
              <input
                id="login-email"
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
              <label htmlFor="login-password" className="block type-label-sm text-ink">
                Password
              </label>
              <div className="relative">
                <input
                  id="login-password"
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="current-password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter your password"
                  className="w-full h-11 pl-3 pr-10 rounded-[4px] bg-canvas border border-outline text-[15px] text-ink placeholder:text-ink-subtle focus:outline-none focus:border-ink"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                  className="absolute right-2 top-1/2 -translate-y-1/2 p-1.5 text-ink-subtle hover:text-ink cursor-pointer"
                >
                  {showPassword ? (
                    <EyeOff className="w-4 h-4" />
                  ) : (
                    <Eye className="w-4 h-4" />
                  )}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={isSubmitting}
              className="btn-primary w-full mt-2"
            >
              {isSubmitting ? 'Signing in…' : 'Sign in'}
            </button>

            <div className="pt-4 border-t border-outline flex items-center justify-between gap-2 text-[13px]">
              <span className="text-ink-muted">Want to explore first?</span>
              <button
                type="button"
                onClick={handleFillDemo}
                className="text-brand-text font-medium hover:underline cursor-pointer"
              >
                Fill demo account
              </button>
            </div>
          </form>

          <p className="text-center text-[14px] text-ink-muted">
            Don’t have an account?{' '}
            <button
              type="button"
              onClick={() => onNavigate('/register')}
              className="text-ink font-medium underline underline-offset-4 hover:text-brand-text cursor-pointer"
            >
              Create one
            </button>
          </p>
        </div>
      </main>
    </div>
  );
}
