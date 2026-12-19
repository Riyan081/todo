import { useCallback, useEffect, useState } from "react";
import { AuthProvider } from "./context/AuthContext";
import { useAuth } from "./context/useAuth";
import { LandingPage } from "./pages/LandingPage";
import { LoginPage } from "./pages/LoginPage";
import { RegisterPage } from "./pages/RegisterPage";
import type { AppRoute, ThemeMode } from "./types/todo";

const THEME_KEY = "kairo-theme";

function getInitialTheme(): ThemeMode {
  const saved = localStorage.getItem(THEME_KEY);
  if (saved === "dark" || saved === "light") return saved;
  return window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
}

function parseRouteFromHash(): AppRoute {
  const raw = window.location.hash.replace(/^#/, "");
  if (raw === "/login" || raw === "/register" || raw === "/dashboard" || raw === "/profile") {
    return raw;
  }
  return "/";
}

function AppRouter() {
  const { user, isLoading, logout } = useAuth();
  const [route, setRoute] = useState<AppRoute>(parseRouteFromHash);
  const [theme, setTheme] = useState<ThemeMode>(getInitialTheme);

  const navigate = useCallback((next: AppRoute) => {
    setRoute(next);
    window.location.hash = next === "/" ? "" : `#${next}`;
    window.scrollTo({ top: 0 });
  }, []);

  useEffect(() => {
    const onHashChange = () => setRoute(parseRouteFromHash());
    window.addEventListener("hashchange", onHashChange);
    return () => window.removeEventListener("hashchange", onHashChange);
  }, []);

  useEffect(() => {
    document.documentElement.classList.toggle("dark", theme === "dark");
    localStorage.setItem(THEME_KEY, theme);
  }, [theme]);

  const isProtected = route === "/dashboard" || route === "/profile";
  const activeRoute: AppRoute = !isLoading && !user && isProtected ? "/login" : route;

  useEffect(() => {
    if (!isLoading && !user && isProtected && window.location.hash !== "#/login") {
      window.location.hash = "#/login";
    }
  }, [isLoading, user, isProtected]);

  function toggleTheme() {
    setTheme((prev) => (prev === "light" ? "dark" : "light"));
  }

  if (isLoading) {
    return (
      <div className="min-h-screen bg-canvas text-ink flex items-center justify-center">
        <p className="text-[14px] text-ink-muted">Loading workspace…</p>
      </div>
    );
  }

  if (activeRoute === "/login") {
    return <LoginPage theme={theme} onToggleTheme={toggleTheme} onNavigate={navigate} />;
  }

  if (activeRoute === "/register") {
    return <RegisterPage theme={theme} onToggleTheme={toggleTheme} onNavigate={navigate} />;
  }

  if ((activeRoute === "/dashboard" || activeRoute === "/profile") && user) {
    return (
      <div className="min-h-screen bg-canvas text-ink flex flex-col items-center justify-center gap-4 p-6">
        <p className="text-[16px]">Signed in as {user.name} ({activeRoute})</p>
        <button
          type="button"
          onClick={() => logout().then(() => navigate("/"))}
          className="btn-primary"
        >
          Log out
        </button>
      </div>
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
