import { useCallback, useEffect, useState } from 'react';
import { AppRoute, ThemeMode } from './types/todo';
import { AuthProvider, useAuth } from './context/AuthContext';
import { THEME_KEY } from './services/mockBackend';
import { LandingPage } from './pages/LandingPage';
import { LoginPage } from './pages/LoginPage';
import { RegisterPage } from './pages/RegisterPage';
import { DashboardPage } from './pages/DashboardPage';
import { ProfilePage } from './pages/ProfilePage';

function parseRouteFromHash(): AppRoute {
  const raw = window.location.hash.replace(/^#/, '');
  if (raw === '/login' || raw === '/register' || raw === '/dashboard' || raw === '/profile') {
    return raw;
  }
  return '/';
}

function getInitialTheme(): ThemeMode {
  if (typeof document !== 'undefined') {
    return document.documentElement.classList.contains('dark') ? 'dark' : 'light';
  }
  return 'light';
}

function AppRouter() {
  const { user, isLoading } = useAuth();
  const [route, setRoute] = useState<AppRoute>(() => parseRouteFromHash());
  const [theme, setTheme] = useState<ThemeMode>(getInitialTheme);

  const navigate = useCallback((next: AppRoute) => {
    setRoute(next);
    window.location.hash = next === '/' ? '' : `#${next}`;
    window.scrollTo({ top: 0 });
  }, []);

  useEffect(() => {
    const onHashChange = () => setRoute(parseRouteFromHash());
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  useEffect(() => {
    const root = document.documentElement;
    if (theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    try {
      localStorage.setItem(THEME_KEY, theme);
    } catch {
      // Ignore storage errors
    }
  }, [theme]);

  const toggleTheme = useCallback(() => {
    setTheme((prev) => (prev === 'light' ? 'dark' : 'light'));
  }, []);

  // Redirect guards for protected routes
  useEffect(() => {
    if (isLoading) return;
    if (!user && (route === '/dashboard' || route === '/profile')) {
      navigate('/login');
    }
  }, [isLoading, user, route, navigate]);

  if (isLoading) {
    return (
      <div className="min-h-screen bg-canvas text-ink flex items-center justify-center">
        <p className="text-[14px] text-ink-muted">Loading workspace…</p>
      </div>
    );
  }

  if (route === '/login') {
    return (
      <LoginPage
        theme={theme}
        onToggleTheme={toggleTheme}
        onNavigate={navigate}
      />
    );
  }

  if (route === '/register') {
    return (
      <RegisterPage
        theme={theme}
        onToggleTheme={toggleTheme}
        onNavigate={navigate}
      />
    );
  }

  if (route === '/dashboard' && user) {
    return (
      <DashboardPage
        theme={theme}
        onToggleTheme={toggleTheme}
        onNavigate={navigate}
      />
    );
  }

  if (route === '/profile' && user) {
    return (
      <ProfilePage
        theme={theme}
        onToggleTheme={toggleTheme}
        onNavigate={navigate}
      />
    );
  }

  return (
    <LandingPage
      isAuthenticated={Boolean(user)}
      theme={theme}
      onToggleTheme={toggleTheme}
      onNavigate={navigate}
    />
  );
}

export default function App() {
  return (
    <AuthProvider>
      <AppRouter />
    </AuthProvider>
  );
}
