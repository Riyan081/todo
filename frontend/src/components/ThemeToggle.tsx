import { Moon, Sun } from "lucide-react";
import { useTheme } from "../context/useTheme";

interface ThemeToggleProps {
  showLabel?: boolean;
  className?: string;
}

export function ThemeToggle({ showLabel = false, className = "" }: ThemeToggleProps) {
  const { theme, toggleTheme } = useTheme();

  return (
    <button
      type="button"
      onClick={toggleTheme}
      aria-label={`Switch to ${theme === "light" ? "night" : "day"} mode`}
      className={`inline-flex items-center justify-center gap-1.5 rounded-[6px] border border-outline bg-surface-panel text-ink hover:border-ink-subtle cursor-pointer surface-transition ${
        showLabel ? "h-9 px-3 text-[13px] text-ink-muted hover:text-ink" : "w-10 h-10"
      } ${className}`}
    >
      {theme === "light" ? (
        <>
          <Moon className="w-4 h-4 text-ink-muted" />
          {showLabel && <span>Night</span>}
        </>
      ) : (
        <>
          <Sun className="w-4 h-4 text-accent-tangerine" />
          {showLabel && <span>Day</span>}
        </>
      )}
    </button>
  );
}
